from __future__ import annotations

from django.contrib.auth import get_user_model
from rest_framework import permissions, status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import RegisterSerializer

User = get_user_model()


class RegisterView(APIView):
    """
    Handle user registration.

    Responsibilities:
    - Validate incoming payload
    - Create a new user
    - Return a lightweight response (no tokens; login is a separate step)
    """

    permission_classes = (permissions.AllowAny,)

    def post(self, request: Request) -> Response:
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        #  forbid dublicate emails
        if User.objects.filter(email=request.data["email"]).exists():
            return Response(
                {"error": "Email already exists"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        #  forbid dublicate usernames
        if User.objects.filter(username=request.data["username"]).exists():
            return Response(
                {"error": "Username already exists"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = serializer.save()
        return Response(
            {
                "id": user.id,
                "email": user.email,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(TokenObtainPairView):
    """
    Thin wrapper around SimpleJWT's `TokenObtainPairView`.

    Exposed as `/api/auth/login` to match the frontend contract.
    """

    permission_classes = (permissions.AllowAny,)

