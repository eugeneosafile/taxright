# Deploying Taxio Online

This guide covers deploying the full stack: **PostgreSQL database**, **Express API (backend)**, and **Vite/React app (frontend)**.

---

## 1. Deploy the database (PostgreSQL)

Use a hosted PostgreSQL provider and get a **connection URL** for `DATABASE_URL`.

| Provider | Notes |
|----------|--------|
| **[Neon](https://neon.tech)** | Free tier, serverless Postgres, easy setup |
| **[Supabase](https://supabase.com)** | Free tier, Postgres + optional auth/storage |
| **[Railway](https://railway.app)** | Free tier, can host DB + backend in one project |
| **[Render](https://render.com)** | Free tier for Postgres |

**Steps (example: Neon):**

1. Sign up at [neon.tech](https://neon.tech), create a project.
2. Copy the **connection string** (e.g. `postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`).
3. Save it — you’ll use it as `DATABASE_URL` for the backend.

---

## 2. Deploy the backend (Express API)

Host the Node server somewhere that runs `npm start` and sets `PORT`. The repo has a `start` script: `tsx server/index.ts`.

| Provider | Notes |
|----------|--------|
| **[Railway](https://railway.app)** | Simple, good for DB + API together |
| **[Render](https://render.com)** | Free “Web Service”, auto-deploy from Git |
| **[Fly.io](https://fly.io)** | Global regions, free tier |

**Steps (example: Render):**

1. Push your code to **GitHub** (or GitLab/Bitbucket).
2. In Render: **New → Web Service**, connect the repo.
3. **Build command:** `npm install && npx prisma generate`
4. **Start command:** `npx prisma migrate deploy && npm start`
5. **Environment variables** (in Render dashboard):

   | Variable | Value |
   |----------|--------|
   | `DATABASE_URL` | Your Postgres URL from step 1 |
   | `JWT_SECRET` | Long random string (e.g. from `openssl rand -base64 32`) |
   | `PORT` | Leave empty (Render sets it) |
   | `NODE_ENV` | `production` |

   If you use email (SMTP):

   | Variable | Value |
   |----------|--------|
   | `SMTP_HOST` | e.g. `smtp.gmail.com` |
   | `SMTP_PORT` | e.g. `587` |
   | `SMTP_USER` | Your email |
   | `SMTP_PASS` | App password |
   | `SMTP_FROM` | e.g. `"TaxPadi" <noreply@yourdomain.com>` |

6. Deploy. Note the **backend URL** (e.g. `https://your-app.onrender.com`).

---

## 3. Deploy the frontend (Vite/React)

Build the app with **Vite** and point it at your **live API URL** using `VITE_API_URL`. Deploy the `dist` folder.

| Provider | Notes |
|----------|--------|
| **[Vercel](https://vercel.com)** | Great for Vite, auto-deploy from Git |
| **[Netlify](https://netlify.com)** | Simple, free tier |
| **[Render](https://render.com)** | Static Site, same account as backend |

**Steps (example: Vercel):**

1. **New Project** → import your repo.
2. **Framework Preset:** Vite.
3. **Build command:** `npm run build`
4. **Environment variable** (critical):

   | Variable | Value |
   |----------|--------|
   | `VITE_API_URL` | `https://your-backend-url.onrender.com/api` |

   Use the **exact** backend URL from step 2, with `/api` at the end. This is baked into the build, so redeploy after changing it.

5. Deploy. Your app will be at e.g. `https://your-app.vercel.app`.

---

## 4. Environment variables checklist

### Backend (API)

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes (production) | Secret for signing JWTs; use a long random value |
| `PORT` | No | Set by most hosts (e.g. Render, Railway) |
| `NODE_ENV` | No | Set to `production` on the host |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | No | Only if you use email features |

### Frontend (build-time)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | Yes (production) | Full API base URL, e.g. `https://api.yourdomain.com/api` |

---

## 5. After first deploy

1. **Migrations:** If you didn’t run them in the start command, run once:
   - Locally: set `DATABASE_URL` to the production URL, then `npm run db:migrate` or `npx prisma migrate deploy`.
   - Or use your host’s “run command” / one-off job with `npx prisma migrate deploy`.
2. **Optional seed:** To load initial data: `npx prisma db seed` (with production `DATABASE_URL` set; use with care).
3. **CORS:** The backend uses `cors()` with default (all origins). If you want to restrict, add origin allowlist in `server/index.ts` and set it via env (e.g. your frontend URL).

---

## 6. Quick reference

| What | Command / URL |
|------|----------------|
| Local frontend | `npm run dev` → http://localhost:5173 |
| Local backend | `npm run dev:server` or `npm start` → http://localhost:3001 |
| Local DB migrations | `npm run db:migrate` |
| Production backend start | `npm start` (uses `PORT` and `DATABASE_URL`) |
| Production frontend build | `VITE_API_URL=https://your-api.com/api npm run build` |

---

## 7. Suggested order

1. Create and get **PostgreSQL URL** (Neon/Supabase/Railway/Render).
2. Deploy **backend** with that `DATABASE_URL` and `JWT_SECRET`; run migrations; note API URL.
3. Deploy **frontend** with `VITE_API_URL` set to that API URL (including `/api`).
4. Test login, signup, and main flows on the live URLs.

If you tell me which services you prefer (e.g. “Neon + Render + Vercel”), I can tailor the steps and config for that stack.
