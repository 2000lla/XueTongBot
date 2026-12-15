import hashlib
import secrets
import uuid

from django.conf import settings
from django.db import models


class Message(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    deleted = models.BooleanField(default=False)

    class Meta:
        indexes = [models.Index(fields=["owner", "deleted", "id"], name="board_message_owner_idx")]


class Event(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    message = models.ForeignKey(Message, on_delete=models.CASCADE)
    kind = models.CharField(max_length=8, choices=[("upsert", "发布"), ("delete", "移除")])

    class Meta:
        indexes = [models.Index(fields=["owner", "id"], name="board_event_owner_idx")]


class Device(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    name = models.CharField(max_length=80, default="Apple Watch")
    token_digest = models.CharField(max_length=64, unique=True)
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_seen_at = models.DateTimeField(null=True)
    last_cursor = models.PositiveBigIntegerField(default=0)
    poll_generation = models.PositiveBigIntegerField(default=0)

    @classmethod
    def issue(cls, owner, name="Apple Watch"):
        raw = "wb_" + secrets.token_urlsafe(36)
        return cls.objects.create(owner=owner, name=name, token_digest=hashlib.sha256(raw.encode()).hexdigest()), raw


class PairCode(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    digest = models.CharField(max_length=64, unique=True)
    expires_at = models.DateTimeField()
    consumed = models.BooleanField(default=False)
