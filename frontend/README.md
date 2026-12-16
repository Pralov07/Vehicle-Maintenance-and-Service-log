# AutoLog frontend

React + Vite + Tailwind CSS + React Router. See the main README in the repository
root for the full feature list, RBAC table and folder structure.

```bash
npm install
npm run dev     # http://localhost:5173
```

Vite proxies `/api` to `http://localhost:8000` (see `vite.config.js`), so the login
cookie is same-origin in development. To use another server, create `.env` with
`VITE_API_URL=https://your-api.example.com/api`.
