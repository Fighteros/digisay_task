"""
Root URL configuration for the Task Manager backend.

The API is intentionally kept under the `/api/` prefix to keep a clear
separation between frontend routing and backend endpoints.
"""

from django.contrib import admin
from django.urls import include, path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    # Auth endpoints
    path("api/auth/", include("accounts.urls")),
    # JWT token pair & refresh (login is also exposed via /api/auth/login/)
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    # Task management
    path("api/", include("tasks.urls")),
]

