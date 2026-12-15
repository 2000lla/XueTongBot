import uuid

from django.contrib import admin
from django.db.models import Count
from django.http import FileResponse

from .models import ApiToken, Attachment, Bank, Media, Question
from .services import export_bundle

admin.site.site_header = "过了喵 · 云端题库管理"
admin.site.site_title = "云端题库"
admin.site.index_title = "独立题库服务"


class OwnerAdmin(admin.ModelAdmin):
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs if request.user.is_superuser else qs.filter(owner=request.user)

    def save_model(self, request, obj, form, change):
        if not request.user.is_superuser or not obj.owner_id:
            obj.owner = request.user
        super().save_model(request, obj, form, change)


@admin.register(Bank)
class BankAdmin(OwnerAdmin):
    list_display = ["name", "owner", "question_count", "source", "updated_at"]
    search_fields = ["name", "description"]
    readonly_fields = ["id", "created_at", "updated_at"]
    list_filter = ["source"]
    actions = ["download_bundle"]

    @admin.action(description="下载所选题库（JSON + 全部配图）")
    def download_bundle(self, request, queryset):
        if queryset.count() != 1:
            self.message_user(request, "每次请选择一个题库导出", level="error")
            return None
        bank = queryset.get()
        try:
            return FileResponse(export_bundle(bank), as_attachment=True, filename=f"{bank.name}.zip", content_type="application/zip")
        except ValueError as exc:
            self.message_user(request, str(exc), level="error")

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(question_total=Count("questions"))

    @admin.display(description="题数", ordering="question_total")
    def question_count(self, obj):
        return obj.question_total

    def get_changeform_initial_data(self, request):
        return {"owner": request.user.pk, "external_id": str(uuid.uuid4())}

    def get_readonly_fields(self, request, obj=None):
        return self.readonly_fields + (["owner"] if obj is not None or not request.user.is_superuser else [])


class AttachmentInline(admin.TabularInline):
    model = Attachment
    extra = 0

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "media" and not request.user.is_superuser:
            kwargs["queryset"] = Media.objects.filter(owner=request.user)
        return super().formfield_for_foreignkey(db_field, request, **kwargs)


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ["question_id", "short_stem", "bank", "chapter", "type", "answer_status"]
    list_filter = [("bank", admin.RelatedOnlyFieldListFilter), "type", "chapter", "answer_status", "difficulty"]
    search_fields = ["stem", "answer", "analysis", "question_id"]
    readonly_fields = ["updated_at"]
    inlines = [AttachmentInline]
    list_per_page = 50

    @admin.display(description="题干")
    def short_stem(self, obj):
        return obj.stem[:90]

    def get_queryset(self, request):
        qs = super().get_queryset(request).select_related("bank")
        return qs if request.user.is_superuser else qs.filter(bank__owner=request.user)

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "bank" and not request.user.is_superuser:
            kwargs["queryset"] = Bank.objects.filter(owner=request.user)
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

    def get_changeform_initial_data(self, request):
        return {"question_id": str(uuid.uuid4())}

    def save_related(self, request, form, formsets, change):
        super().save_related(request, form, formsets, change)
        bank = form.instance.bank
        bank.save(update_fields=["updated_at"])

    def delete_model(self, request, obj):
        bank = obj.bank
        super().delete_model(request, obj)
        bank.save(update_fields=["updated_at"])

    def delete_queryset(self, request, queryset):
        bank_ids = set(queryset.values_list("bank_id", flat=True))
        super().delete_queryset(request, queryset)
        for bank in Bank.objects.filter(pk__in=bank_ids):
            bank.save(update_fields=["updated_at"])


@admin.register(Media)
class MediaAdmin(OwnerAdmin):
    list_display = ["digest", "owner", "width", "height", "mime", "created_at"]
    readonly_fields = ["owner", "digest", "file", "mime", "width", "height", "created_at"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(ApiToken)
class ApiTokenAdmin(OwnerAdmin):
    list_display = ["name", "owner", "prefix", "can_write", "active", "created_at"]
    readonly_fields = ["owner", "name", "prefix", "can_write", "created_at"]
    exclude = ["digest"]

    def has_add_permission(self, request):
        return False
