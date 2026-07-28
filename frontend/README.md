# Orders dashboard (frontend)

React UI for the orders dashboard lab. Talks to the FastAPI backend through Vite's `/api` proxy.

## Run

```bash
npm install
npm run dev
```

Requires the backend on `http://localhost:8000` (or set `BACKEND_URL`). See `.env.example`.

## Scripts

- `npm run dev`: Vite dev server
- `npm run build`: typecheck + production build
- `npm run lint`: oxlint
