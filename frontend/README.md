# Frontend – React (Vite)

This is a React + Vite + Tailwind CSS frontend for the Digisay task management system.

## Tech Stack

- React
- Vite
- Tailwind CSS
- Redux Toolkit & RTK Query

## Project Structure (Key Parts)

- `src/app/store.js` – Redux store configuration.
- `src/features/api/apiSlice.js` – base RTK Query API slice.
- `src/features/api/authApi.js` – authentication endpoints.
- `src/features/api/tasksApi.js` – task endpoints.
- `src/features/auth/authSlice.js` – auth state management.
- `src/modules/*` – page-level components (auth, tasks, dashboard, analytics, etc.).

## Local Setup

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```

The app will be available at `http://localhost:5173/`.

## Environment Variables

Configure API base URL and other settings via Vite env vars in `frontend/.env`:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

Restart `npm run dev` after changing `.env`.

## Building for Production

```bash
cd frontend
npm run build
npm run preview  # Optional: preview built app
```

## Docker

The frontend has a `Dockerfile.frontend` and is wired into `docker-compose.yml`.

```bash
# From project root
docker-compose up --build
```

The frontend service will be exposed on port `5173` (or as defined in the compose file).

## Conventions

- Keep components small and focused on a single responsibility.
- Use RTK Query for all API calls via the central `apiSlice`.
- Co-locate UI logic with modules under `src/modules/` and avoid tight coupling to API details.
