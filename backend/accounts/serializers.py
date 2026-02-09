from __future__ import annotations

from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    """
    Serializer responsible only for user registration concerns.
    """

    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)
    name = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("id", "name", "email", "password", "confirm_password")
        read_only_fields = ("id",)

    def validate(self, attrs: dict) -> dict:
        password = attrs.get("password")
        confirm = attrs.pop("confirm_password", None)
        if password != confirm:
            raise serializers.ValidationError("Passwords do not match.")
        return attrs

    def create(self, validated_data: dict) -> User:
        """
        Create a new user instance using Django's `create_user` helper
        to ensure the password is hashed properly.
        """
        name = validated_data.pop("name")
        first_name, *rest = name.split(" ", 1)
        last_name = rest[0] if rest else ""
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            username=validated_data["email"],  # keep username aligned with email
            first_name=first_name,
            last_name=last_name,
        )
        return user

