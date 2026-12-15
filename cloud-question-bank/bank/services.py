import hashlib
import io
import json
import tempfile
import warnings
import zipfile

from django.core.files.base import ContentFile
from django.db import transaction
from django.db.models import Max
from PIL import Image, UnidentifiedImageError

from .models import Attachment, Bank, Media, Question
from .validation import validate_bank

MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_EXPORT_BYTES = 128 * 1024 * 1024


class ImportConflict(ValueError):
    pass


def store_image(owner, content):
    if not content or len(content) > MAX_IMAGE_BYTES:
        raise ValueError("图片为空或超过 10 MiB")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(content)) as image:
                if image.format not in ("PNG", "JPEG"):
                    raise ValueError("仅支持当前系统使用的 PNG / JPEG 配图")
                width, height = image.size
                if width * height > 20_000_000:
                    raise ValueError("图片不能超过 2000 万像素")
                mime = "image/png" if image.format == "PNG" else "image/jpeg"
                image.verify()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombWarning, Image.DecompressionBombError) as exc:
        raise ValueError("图片损坏或格式不受支持") from exc
    digest = hashlib.sha256(content).hexdigest()
    with transaction.atomic():
        existing = Media.objects.filter(owner=owner, digest=digest).first()
        if existing:
            return existing
        media = Media(owner=owner, digest=digest, mime=mime, width=width, height=height)
        extension = ".png" if mime == "image/png" else ".jpg"
        media.file.save(f"{owner.pk}/{digest}{extension}", ContentFile(content), save=False)
        media.save()
        return media


def import_bank(owner, data, *, replace=False, expected_updated_at=None):
    fields, rows = validate_bank(data)
    media_ids = {item["id"] for _, refs in rows for item in refs}
    with transaction.atomic():
        media = {m.digest: m for m in Media.objects.filter(owner=owner, digest__in=media_ids)}
        missing = media_ids - media.keys()
        if missing:
            raise ValueError("必须先上传引用的配图：" + ", ".join(sorted(missing)[:3]))
        bank = Bank.objects.filter(owner=owner, external_id=fields["external_id"]).first()
        if expected_updated_at is not None:
            if bank is None or bank.updated_at.isoformat() != expected_updated_at:
                raise ImportConflict("题库已被修改，请重新读取后再提交")
        created = bank is None
        if created:
            bank = Bank.objects.create(owner=owner, **fields)
        old = {q.question_id: q for q in bank.questions.prefetch_related("attachments__media")}
        if not replace and len(set(old) | {q["question_id"] for q, _ in rows}) > 10000:
            raise ValueError("单个题库最多 10000 道题")
        next_position = (bank.questions.aggregate(p=Max("position"))["p"] or 0) + 1
        added, updated = 0, 0
        for index, (values, refs) in enumerate(rows):
            question = old.get(values["question_id"])
            position = index if replace else (question.position if question else next_position)
            if question is None:
                question = Question.objects.create(bank=bank, position=position, **values)
                added += 1
                next_position += 1
                changed = True
            else:
                old_refs = sorted((a.media.digest, a.target, a.option_index) for a in question.attachments.all())
                new_refs = sorted((r["id"], r["target"], r["optionIndex"]) for r in refs)
                changed = question.position != position or old_refs != new_refs or any(getattr(question, k) != v for k, v in values.items())
                if changed:
                    for key, value in values.items():
                        setattr(question, key, value)
                    question.position = position
                    question.save()
                    updated += 1
            if changed:
                question.attachments.all().delete()
                Attachment.objects.bulk_create([
                    Attachment(question=question, media=media[r["id"]], target=r["target"], option_index=r["optionIndex"])
                    for r in refs
                ])
        deleted = 0
        if replace:
            absent = bank.questions.exclude(question_id__in=[q["question_id"] for q, _ in rows])
            deleted = absent.count()
            absent.delete()
        metadata_changed = any(getattr(bank, k) != v for k, v in fields.items())
        if created or added or updated or deleted or metadata_changed:
            for key, value in fields.items():
                setattr(bank, key, value)
            bank.save()
        return bank, {"added": added, "updated": updated, "deleted": deleted, "total": bank.questions.count()}


def question_payload(question):
    result = {
        "id": question.question_id, "type": question.type, "stem": question.stem,
        "options": question.options, "answer": question.answer, "analysis": question.analysis,
    }
    for field, wire in [
        ("ai_analysis", "aiAnalysis"), ("subject", "subject"), ("chapter", "chapter"),
        ("difficulty", "difficulty"), ("category", "category"), ("answer_status", "answerStatus"),
    ]:
        if getattr(question, field):
            result[wire] = getattr(question, field)
    if question.score is not None:
        result["score"] = question.score
    media = []
    for a in question.attachments.all():
        ref = {"id": a.media.digest, "target": a.target}
        if a.target == "option":
            ref["optionIndex"] = a.option_index
        media.append(ref)
    if media:
        result["media"] = media
    return result


def bank_summary(bank):
    return {
        "id": str(bank.pk), "externalId": bank.external_id, "name": bank.name,
        "description": bank.description, "source": bank.source,
        "questionCount": bank.questions.count(),
        "createdAt": int(bank.created_at.timestamp() * 1000), "updatedAt": bank.updated_at.isoformat(),
    }


def export_json(bank):
    """Spool large exports to disk rather than allocating the entire bank in RAM."""
    output = tempfile.SpooledTemporaryFile(max_size=2 * 1024 * 1024)
    prefix = {
        "id": bank.external_id, "name": bank.name, "source": bank.source,
        "createdAt": int(bank.created_at.timestamp() * 1000), "description": bank.description,
    }
    try:
        output.write((json.dumps(prefix, ensure_ascii=False)[:-1] + ', "questions":[').encode())
        for index, question in enumerate(bank.questions.prefetch_related("attachments__media").iterator(chunk_size=100)):
            if index:
                output.write(b",")
            output.write(json.dumps(question_payload(question), ensure_ascii=False, allow_nan=False).encode())
            if output.tell() > 32 * 1024 * 1024:
                raise ValueError("JSON 导出超过 32 MiB，请拆分题库")
        output.write(b"]}")
        output.seek(0)
        return output
    except Exception:
        output.close()
        raise


def export_bundle(bank):
    output = tempfile.SpooledTemporaryFile(max_size=2 * 1024 * 1024)
    images = Media.objects.filter(attachment__question__bank=bank).distinct()
    if sum(image.file.size for image in images) > MAX_EXPORT_BYTES:
        output.close()
        raise ValueError("配图总量超过 128 MiB，请拆分题库")
    try:
        with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as bundle:
            with export_json(bank) as manifest, bundle.open("bank.json", "w") as target:
                while chunk := manifest.read(1024 * 1024):
                    target.write(chunk)
            for image in images:
                extension = ".png" if image.mime == "image/png" else ".jpg"
                bundle.write(image.file.path, f"media/{image.digest}{extension}")
        output.seek(0)
        return output
    except Exception:
        output.close()
        raise
