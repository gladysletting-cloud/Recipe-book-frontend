# Recipe Book Frontend

A React web application for the **Recipe Book System**. It lets anyone browse recipes, scale servings, find recipes by ingredients they already have, save favorites, and (when enabled) tip a creator via M-Pesa.

The browser talks to the **FastAPI backend** (`Recipe-book-backend`) for accounts, recipes, favorites, and payments. The frontend never talks to MongoDB directly.

## How the pieces fit together

1. **Frontend (this repo, React/Vite)** — the website users open.
2. **Backend API (FastAPI)** — handles auth, recipes, favorites, payments.
3. **MongoDB** — stores the data (configured in the backend with `MONGODB_URL`).

> Important: GitHub Pages/Vercel can host this frontend, but they **cannot** run the FastAPI backend. Deploy the backend separately (e.g. Render/Railway/Fly) and point the frontend to it.

## Local development

```bash
npm install
cp .env.example .env
# edit .env so VITE_API_URL points to your backend, e.g. http://127.0.0.1:8000
npm run dev
```

The frontend reads the backend URL from `VITE_API_URL` (see `src/config.js`). If it's not set, it defaults to `http://127.0.0.1:8000` for local dev.

## Build

```bash
npm run build
npm run preview
```

## Deploy (recommended: Vercel for frontend)

### Option A — Vercel (simplest)
1. Import this repo in Vercel.
2. Add an Environment Variable: `VITE_API_URL` = `https://<your-backend>.onrender.com` (your deployed backend URL, no trailing slash).
3. Deploy. Vite bakes `VITE_API_URL` at build time, so redeploy after changing it.
4. In the backend, set `FRONTEND_URLS` to include your Vercel URL (e.g. `https://your-app.vercel.app`) so CORS allows it.

### Option B — GitHub Pages
1. In repo settings enable GitHub Pages (GitHub Actions).
2. The workflow `.github/workflows/deploy-pages.yml` builds with:
   - `VITE_API_URL` (set as a repo Actions variable/secret to your backend URL)
   - `VITE_BASE=/<repo-name>/` (needed because Pages serves from a subpath)
3. Add your Pages URL (`https://<user>.github.io/<repo>/`) to the backend `FRONTEND_URLS`.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `VITE_API_URL` | frontend (build-time) | Base URL of the FastAPI backend |
| `VITE_BASE` | frontend (build-time) | Vite base path (`/Recipe-book-frontend/` for GitHub Pages, `/` otherwise) |

Backend (set on the backend host, not in this repo):
- `MONGODB_URL` — MongoDB connection string (e.g. MongoDB Atlas `mongodb+srv://...`)
- `MONGODB_DB_NAME` — database name (default `recipe_book`)
- `FRONTEND_URLS` — comma-separated allowed frontend origins for CORS
- `SECRET_KEY` — JWT secret

## Project structure

```text
src/
├── components/
├── context/        # AuthContext (uses API_URL)
├── pages/
├── config.js       # single source for API_URL
├── App.jsx
└── main.jsx
```
