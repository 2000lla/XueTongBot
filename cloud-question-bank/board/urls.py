from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="board-home"),
    path("state/", views.web_state),
    path("messages/", views.publish),
    path("messages/<int:message_id>/delete/", views.delete_message),
    path("pair-code/", views.pair_code),
    path("devices/<uuid:device_id>/revoke/", views.revoke),
]

api_patterns = [
    path("pair", views.pair),
    path("events", views.events),
    path("ack", views.acknowledge),
    path("disconnect", views.disconnect),
]
