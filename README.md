# Digisay Task

This project consists of a **Django REST backend** and a **React (Vite) frontend** for a task management/analytics system.

## Project Structure

- `backend/` – Django project (`config`) with `accounts` and `tasks` apps
- `frontend/` – React + Vite + Tailwind frontend
- `requirements.txt` – Python backend dependencies
- `Dockerfile.backend`, `Dockerfile.frontend`, `docker-compose.yml` – Docker setup
- `CREATE_SUPER_ADMIN.md` – Instructions to create a Django superuser

## Prerequisites

- Python 3.10+
- Node.js 18+
- Docker & Docker Compose (optional but recommended)

## Running with Docker (Recommended)

```bash
# From project root
docker-compose up --build
```

Then:
- Backend API: `http://localhost:8000/`
- Frontend app: `http://localhost:5173/`

To create a super admin (for Django admin & login testing), see `CREATE_SUPER_ADMIN.md` or run:

```bash
docker-compose exec backend python manage.py createsuperuser
```

## Running Backend Locally (Without Docker)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
# or: source .venv/bin/activate  # macOS/Linux
pip install -r ..\requirements.txt

# Apply migrations
python manage.py migrate

# Run dev server
python manage.py runserver 0.0.0.0:8000
```

By default, the API will be available at `http://localhost:8000/`.

## Running Frontend Locally (Without Docker)

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```

The app will be available at `http://localhost:5173/`.

## Environment Configuration

- **Backend**: configure Django settings via environment variables or `.env` consumed in `backend/config/settings.py` (e.g. `SECRET_KEY`, `DEBUG`, database configuration).
- **Frontend**: Vite environment variables can be provided via `.env` files in `frontend/` (e.g. `VITE_API_BASE_URL`).

## Useful Commands

- **Backend migrations**:
  ```bash
  cd backend
  python manage.py makemigrations
  python manage.py migrate
  ```
- **Create superuser**:
  ```bash
  docker-compose exec backend python manage.py createsuperuser
  ```
- **Run frontend tests/lint (if configured)**:
  ```bash
  cd frontend
  npm test
  # or
  npm run lint
  ```

