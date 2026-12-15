from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView

from bank.views import health
from board.urls import api_patterns as board_api_patterns

urlpatterns = [
    path("", RedirectView.as_view(url="/admin/", permanent=False)),
    path("healthz", health),
    path("admin/", admin.site.urls),
    path("api/v1/", include("bank.urls")),
    path("board/", include("board.urls")),
    path("api/v1/board/", include(board_api_patterns)),
]
