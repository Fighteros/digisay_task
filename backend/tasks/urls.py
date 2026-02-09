from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    TaskAnalyticsSummaryViewSet,
    TaskExportViewSet,
    TaskViewSet,
)

router = DefaultRouter()
# Register more specific prefixes before the generic "tasks" prefix
router.register("tasks/export", TaskExportViewSet, basename="task-export")
router.register(
    "tasks/analytics", TaskAnalyticsSummaryViewSet, basename="task-analytics"
)
router.register("tasks", TaskViewSet, basename="task")

urlpatterns = [
    path("", include(router.urls)),
]

