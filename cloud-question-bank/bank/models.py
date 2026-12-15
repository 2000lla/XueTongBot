import hashlib
import secrets
import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

QUESTION_TYPES = [
    ("single_choice", "单选题"), ("multi_choice", "多选题"),
    ("true_false", "判断题"), ("fill_blank", "填空题"), ("short_answer", "简答题"),
]
SOURCES = [("ai-generated", "AI 生成"), ("csv-import", "CSV 导入"), ("xlsx-import", "Excel 导入")]
DIFFICULTIES = [("easy", "简单"), ("medium", "中等"), ("hard", "困难")]


class Bank(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, verbose_name="所属用户")
    external_id = models.CharField("原系统题库 ID", max_length=128)
    name = models.CharField("题库名称", max_length=200)
    description = models.TextField("说明", blank=True)
    source = models.CharField("来源", max_length=20, choices=SOURCES, default="xlsx-import")
    created_at = models.DateTimeField("创建时间", auto_now_add=True)
    updated_at = models.DateTimeField("修改时间", auto_now=True)

    class Meta:
        verbose_name = "题库"
        verbose_name_plural = "题库"
        constraints = [models.UniqueConstraint(fields=["owner", "external_id"], name="bank_owner_external_unique")]
        ordering = ["name", "id"]

    def __str__(self):
        return self.name


class Question(models.Model):
    bank = models.ForeignKey(Bank, related_name="questions", on_delete=models.CASCADE, verbose_name="题库")
    question_id = models.CharField("原系统题目 ID", max_length=128)
    position = models.PositiveIntegerField("排序", default=0)
    type = models.CharField("题型", choices=QUESTION_TYPES, max_length=20)
    stem = models.TextField("题干", blank=True, help_text="纯图片题可通过接口导入；文字与配图不能同时为空")
    options = models.JSONField("选项", default=list, blank=True, help_text='JSON 数组，例如 ["选项一", "选项二"]')
    answer = models.TextField("答案", blank=True)
    analysis = models.TextField("解析", blank=True)
    ai_analysis = models.TextField("AI 解析", blank=True)
    subject = models.CharField("科目", max_length=200, blank=True)
    chapter = models.CharField("章节", max_length=200, blank=True, db_index=True)
    difficulty = models.CharField("难度", max_length=10, choices=DIFFICULTIES, blank=True)
    score = models.FloatField("分值", null=True, blank=True, validators=[MinValueValidator(0), MaxValueValidator(10000)])
    category = models.CharField("题目分类", max_length=100, blank=True)
    answer_status = models.CharField("答案来源状态", max_length=100, blank=True)
    updated_at = models.DateTimeField("修改时间", auto_now=True)

    class Meta:
        verbose_name = "题目"
        verbose_name_plural = "题目"
        ordering = ["position", "id"]
        constraints = [models.UniqueConstraint(fields=["bank", "question_id"], name="question_bank_external_unique")]
        indexes = [models.Index(fields=["bank", "type"])]

    def clean(self):
        from .validation import validate_question

        media = []
        if self.pk:
            for attachment in self.attachments.select_related("media"):
                item = {"id": attachment.media.digest, "target": attachment.target}
                if attachment.target == "option":
                    item["optionIndex"] = attachment.option_index
                media.append(item)
        try:
            validate_question({
                "id": self.question_id, "type": self.type, "stem": self.stem,
                "options": self.options, "answer": self.answer, "analysis": self.analysis,
                "difficulty": self.difficulty, "score": self.score,
                "media": media,
            })
        except ValueError as exc:
            raise ValidationError(str(exc)) from exc

    def __str__(self):
        return self.stem[:100]


class Media(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, verbose_name="所属用户")
    digest = models.CharField("图片 SHA256", max_length=64)
    file = models.FileField("图片文件", upload_to="images/")
    mime = models.CharField("格式", max_length=32)
    width = models.PositiveIntegerField("宽度")
    height = models.PositiveIntegerField("高度")
    created_at = models.DateTimeField("创建时间", auto_now_add=True)

    class Meta:
        verbose_name = "题目配图"
        verbose_name_plural = "题目配图"
        constraints = [models.UniqueConstraint(fields=["owner", "digest"], name="media_owner_digest_unique")]

    def __str__(self):
        return self.digest


class Attachment(models.Model):
    question = models.ForeignKey(Question, related_name="attachments", on_delete=models.CASCADE)
    media = models.ForeignKey(Media, on_delete=models.PROTECT, verbose_name="配图")
    target = models.CharField("位置", max_length=6, choices=[("stem", "题干"), ("option", "选项")])
    option_index = models.PositiveSmallIntegerField("选项序号（从 0 开始）", null=True, blank=True)

    class Meta:
        verbose_name = "配图引用"
        verbose_name_plural = "配图引用"

    def clean(self):
        if self.media_id and self.question.bank_id and self.media.owner_id != self.question.bank.owner_id:
            raise ValidationError("配图和题目必须属于同一用户")
        if self.target == "option":
            if self.option_index is None or not 0 <= self.option_index < len(self.question.options):
                raise ValidationError("选项配图的序号超出选项范围")
        elif self.option_index is not None:
            raise ValidationError("题干配图不能指定选项序号")


class ApiToken(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, verbose_name="所属用户")
    name = models.CharField("用途", max_length=100)
    digest = models.CharField(max_length=64, unique=True, editable=False)
    prefix = models.CharField("识别前缀", max_length=12, editable=False)
    can_write = models.BooleanField("允许写入", default=False)
    active = models.BooleanField("启用", default=True)
    created_at = models.DateTimeField("创建时间", auto_now_add=True)

    class Meta:
        verbose_name = "接口令牌"
        verbose_name_plural = "接口令牌"

    @classmethod
    def issue(cls, owner, name, can_write=False):
        raw = "qb_" + secrets.token_urlsafe(36)
        token = cls.objects.create(owner=owner, name=name, can_write=can_write,
                                   digest=hashlib.sha256(raw.encode()).hexdigest(), prefix=raw[:12])
        return token, raw

    def __str__(self):
        return f"{self.name} ({self.prefix}…)"
