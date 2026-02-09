from __future__ import annotations

from datetime import datetime
from io import BytesIO

from django.db.models import Count, Q
from django.http import HttpResponse
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.request import Request
from rest_framework.response import Response

from .models import Task
from .serializers import TaskSerializer


class IsOwner(permissions.BasePermission):
    """
    Ensure that only the owner of a Task can access/modify it.
    """

    def has_object_permission(self, request, view, obj: Task) -> bool:
        return obj.owner == request.user


class TaskPagination(PageNumberPagination):
    """
    Dedicated pagination configuration for tasks.
    """

    page_size_query_param = "limit"
    max_page_size = 100


class TaskViewSet(viewsets.ModelViewSet):
    """
    ViewSet responsible for CRUD operations on tasks.

    Query parameters:
    - search: case-insensitive search over title and description
    - status: filter by status
    """

    serializer_class = TaskSerializer
    permission_classes = (permissions.IsAuthenticated, IsOwner)
    pagination_class = TaskPagination

    def get_queryset(self):
        user = self.request.user
        queryset = Task.objects.filter(owner=user)

        search = self.request.query_params.get("search")
        status_param = self.request.query_params.get("status")

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )

        if status_param:
            queryset = queryset.filter(status=status_param)

        return queryset

    def perform_create(self, serializer: TaskSerializer) -> None:
        serializer.save(owner=self.request.user)

    @action(detail=False, methods=["get"], url_path="stats")
    def stats(self, request: Request) -> Response:
        """
        Aggregate counts for the dashboard.
        """
        queryset = Task.objects.filter(owner=request.user)
        total = queryset.count()
        completed = queryset.filter(status=Task.STATUS_COMPLETED).count()
        pending = queryset.exclude(status=Task.STATUS_COMPLETED).count()
        return Response(
            {
                "total_tasks": total,
                "completed_tasks": completed,
                "pending_tasks": pending,
            }
        )

    @action(detail=False, methods=["post"], url_path="bulk")
    def bulk_create(self, request: Request) -> Response:
        """
        Bulk creation endpoint to support the dynamic table bulk create mode.

        Expects a payload:
        {
          "tasks": [
             {"title": "...", "description": "...", "status": "..."},
             ...
          ]
        }
        """
        items = request.data.get("tasks") or []
        if not isinstance(items, list):
            return Response(
                {"detail": "Invalid payload. 'tasks' must be a list."},
                status=400,
            )

        created = []
        for item in items:
            serializer = TaskSerializer(data=item)
            serializer.is_valid(raise_exception=True)
            task = serializer.save(owner=request.user)
            created.append(TaskSerializer(task).data)

        return Response(created, status=201)


class TaskExportViewSet(viewsets.ViewSet):
    """
    Export tasks in an Excel file based on date range and status filters.

    Endpoint: GET /api/tasks/export?from=&to=&status=
    """

    permission_classes = (permissions.IsAuthenticated,)

    def list(self, request: Request) -> HttpResponse:
        from_str = request.query_params.get("from")
        to_str = request.query_params.get("to")
        status_param = request.query_params.get("status")

        queryset = Task.objects.filter(owner=request.user)

        def parse_date(value: str | None) -> datetime | None:
            if not value:
                return None
            try:
                # Expect ISO 8601 date (YYYY-MM-DD)
                return datetime.fromisoformat(value)
            except ValueError:
                return None

        from_date = parse_date(from_str)
        to_date = parse_date(to_str)

        if from_date:
            queryset = queryset.filter(created_at__date__gte=from_date.date())
        if to_date:
            queryset = queryset.filter(created_at__date__lte=to_date.date())
        if status_param:
            queryset = queryset.filter(status=status_param)

        # Build Excel workbook in memory
        try:
            from openpyxl import Workbook
        except ImportError:
            # Fallback: return a simple CSV disguised as Excel for environments
            # where openpyxl is unavailable.
            rows = ["Title,Description,Status,Created At,Updated At"]
            for task in queryset:
                rows.append(
                    f'"{task.title}","{task.description}",'
                    f"{task.status},{task.created_at.isoformat()},{task.updated_at.isoformat()}"
                )
            content = "\n".join(rows)
            response = HttpResponse(
                content,
                content_type="text/csv",
            )
            response["Content-Disposition"] = (
                'attachment; filename="tasks_export.csv"'
            )
            return response

        workbook = Workbook()
        sheet = workbook.active
        sheet.title = "Tasks"

        # Header row
        sheet.append(
            ["Title", "Description", "Status", "Created At", "Updated At"]
        )

        for task in queryset:
            sheet.append(
                [
                    task.title,
                    task.description,
                    task.status,
                    task.created_at.isoformat(),
                    task.updated_at.isoformat(),
                ]
            )

        buffer = BytesIO()
        workbook.save(buffer)
        buffer.seek(0)

        response = HttpResponse(
            buffer.read(),
            content_type=(
                "application/vnd.openxmlformats-"
                "officedocument.spreadsheetml.sheet"
            ),
        )
        response["Content-Disposition"] = (
            'attachment; filename="tasks_export.xlsx"'
        )
        return response


class TaskAnalyticsSummaryViewSet(viewsets.ViewSet):
    """
    Lightweight summary endpoint used by the Analytics & Reports page.
    """

    permission_classes = (permissions.IsAuthenticated,)

    def list(self, request: Request) -> Response:
        from_str = request.query_params.get("from")
        to_str = request.query_params.get("to")
        status_param = request.query_params.get("status")

        queryset = Task.objects.filter(owner=request.user)

        def parse_date(value: str | None) -> datetime | None:
            if not value:
                return None
            try:
                return datetime.fromisoformat(value)
            except ValueError:
                return None

        from_date = parse_date(from_str) # 2026-02-09
        to_date = parse_date(to_str) # 2026-02-09

        if from_date:
            queryset = queryset.filter(created_at__date__gte=from_date.date()) # 2026-02-09
        if to_date:
            queryset = queryset.filter(created_at__date__lte=to_date.date()) # 2026-02-09
        if status_param:
            queryset = queryset.filter(status=status_param) # completed

        total = queryset.count()
        completed = queryset.filter(status=Task.STATUS_COMPLETED).count()
        pending = queryset.exclude(status=Task.STATUS_COMPLETED).count()

        return Response(
            {
                "total_tasks": total,
                "completed_tasks": completed,
                "pending_tasks": pending,
            }
        )

