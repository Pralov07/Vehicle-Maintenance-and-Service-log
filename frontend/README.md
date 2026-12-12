# AutoLog frontend

React + Vite + Tailwind CSS + React Router.

## Run

1. Start the backend first (`backend/`, port 8000, PostgreSQL running).
2. In this folder:

```bash
npm install
npm run dev
```

Open http://localhost:5173

Vite proxies `/api` to `http://localhost:8000` (see `vite.config.js`), so the
login cookie is same-origin. To point at another server, create `.env` with
`VITE_API_URL=https://your-api.example.com/api`.

## Demo accounts (created by the backend on first start)

| Role   | Email           | Password    |
| ------ | --------------- | ----------- |
| Owner  | owner@demo.com  | Owner@1234  |
| Garage | garage@demo.com | Garage@1234 |
| Admin  | admin@demo.com  | Admin@1234  |
