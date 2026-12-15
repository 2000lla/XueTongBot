from django.urls import path
from . import views

urlpatterns = [
    path("banks", views.banks),
    path("banks/import", views.bank_import),
    path("banks/<uuid:bank_id>", views.bank_detail),
    path("banks/<uuid:bank_id>/questions", views.questions),
    path("banks/<uuid:bank_id>/export", views.bank_export),
    path("media", views.media_upload),
    path("media/<str:digest>", views.media_get),
]
