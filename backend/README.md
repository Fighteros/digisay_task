# Backend – Django API

This is a Django backend providing authentication and task management APIs for the Digisay task.

## Tech Stack

- Django & Django REST Framework
- Apps:
  - `accounts` – authentication and user management
  - `tasks` – task CRUD, assignment, and related logic

## Local Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
# or: source .venv/bin/activate  # macOS/Linux
pip install -r ..\requirements.txt

python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

The API will be available at `http://localhost:8000/`.

## Docker

The backend is wired into `docker-compose.yml`.

```bash
# From project root
docker-compose up --build
```

The backend service is exposed on port `8000` by default.

## Creating a Super Admin

See `../CREATE_SUPER_ADMIN.md`, or run:

```bash
# From project root, with Docker
docker-compose exec backend python manage.py createsuperuser

# Or from backend venv (no Docker)
python manage.py createsuperuser
```

## Migrations

```bash
cd backend
python manage.py makemigrations
python manage.py migrate
```

## Code Organization

- `config/settings.py` – core Django settings, environment configuration.
- `accounts/` – serializers, views, urls, models for user auth.
- `tasks/` – serializers, views, urls, models for task management.

When adding new features:
- Keep views thin and delegate business logic to services/helpers.
- Keep serializers focused on validation/representation.
- Respect single responsibility and SOLID principles.
