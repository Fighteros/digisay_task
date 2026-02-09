"""
Accounts app models.

Currently, this app exposes only API endpoints (register/login) and uses
Django's built-in `auth.User` model via `get_user_model()`. We deliberately
avoid declaring a custom user model here to keep migrations simple and
compatible with the default auth stack.
"""


