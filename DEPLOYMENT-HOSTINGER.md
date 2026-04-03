# Deploying Taxio on Hostinger

This guide covers hosting your full stack (frontend + backend + database) on **Hostinger**.

---

## Important: PostgreSQL is not on Business/Cloud plans

Hostinger **Business** and **Cloud** plans use **MariaDB**, not PostgreSQL. Your app uses **PostgreSQL** (Prisma).

You have two paths:

| Path | Best for | Database | Where app runs |
|------|----------|----------|----------------|
| **A. Business/Cloud + external DB** | Easiest, one Node.js app | [Neon](https://neon.tech) or [Supabase](https://supabase.com) (free Postgres) | Hostinger Node.js Web App |
| **B. VPS** | Full control, DB on same server | PostgreSQL installed on your VPS | Hostinger VPS (Node + PM2 + Nginx) |

---

## Path A: Hostinger Business/Cloud (Node.js Web App + external Postgres)

**Requirements:** Business Web Hosting, or Cloud Startup/Professional/Enterprise.

### 1. Create a PostgreSQL database (external)

1. Sign up at **[Neon](https://neon.tech)** (or Supabase).
2. Create a project and copy the **connection string** (e.g. `postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`).
3. Save it as `DATABASE_URL` for the next step.

### 2. Deploy as one Node.js app on Hostinger

Your repo is set up so that in **production** the Express server serves both the API and the built Vite frontend from the same app. So you deploy **one** Node.js app.

1. **Push your code to GitHub** (if not already).

2. In **Hostinger hPanel**:  
   **Websites** → **Add Website** → **Node.js Apps**.

3. **Import Git Repository** → connect GitHub → select the `taxio` repo.

4. **Build settings** (edit the suggested ones):
   - **Build command:**
     ```bash
     npm install && npx prisma generate && npm run build
     ```
   - **Start command:**
     ```bash
     npx prisma db push && npm start
     ```
     (Use `npx prisma migrate deploy` instead of `db push` if you use Prisma migrations.)

5. **Environment variables** (in the Node.js app settings in hPanel):

   | Variable | Value |
   |----------|--------|
   | `DATABASE_URL` | Your Neon (or Supabase) Postgres connection string |
   | `JWT_SECRET` | Long random string (e.g. from `openssl rand -base64 32`) |
   | `NODE_ENV` | `production` |
   | `VITE_API_URL` | `/api` |

   `VITE_API_URL=/api` makes the frontend call the API on the same domain (e.g. `https://yoursite.com/api`). It is used at **build time**, so it must be set before the build runs.

6. **Deploy.** Hostinger will run the build, then start the app. Your site will be at the given temporary subdomain (you can attach a custom domain later).

### 3. Optional: seed the database

If you use a seed script, run it once with production `DATABASE_URL` (e.g. locally or via Hostinger’s run command/SSH if available):

```bash
npx prisma db seed
```

---

## Path B: Hostinger VPS (Node + PostgreSQL on same server)

**Requirements:** Hostinger VPS plan. You install Node.js, PostgreSQL, and run the app yourself (e.g. with PM2 and Nginx).

### 1. Create and access the VPS

1. Order a **VPS** plan and note the IP and SSH access.
2. SSH in: `ssh root@your-vps-ip`

### 2. Install Node.js (e.g. via nvm)

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
```

### 3. Install PostgreSQL

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y postgresql postgresql-contrib

sudo -u postgres psql -c "CREATE USER taxio WITH PASSWORD 'your_secure_password';"
sudo -u postgres psql -c "CREATE DATABASE taxio OWNER taxio;"
```

Your `DATABASE_URL` will look like:

`postgresql://taxio:your_secure_password@localhost:5432/taxio`

### 4. Install PM2 and clone the app

```bash
npm install -g pm2

cd /var/www  # or your preferred directory
git clone https://github.com/YOUR_USERNAME/taxio.git
cd taxio
```

### 5. Configure environment

```bash
nano .env
```

Set at least:

- `DATABASE_URL=postgresql://taxio:your_secure_password@localhost:5432/taxio`
- `JWT_SECRET=<long random string>`
- `NODE_ENV=production`
- `VITE_API_URL=/api`

### 6. Build and run

```bash
npm install
npx prisma generate
npx prisma db push   # or: npx prisma migrate deploy
npm run build

pm2 start npm --name "taxio" -- start
pm2 save
pm2 startup
```

### 7. Nginx as reverse proxy (and optional static)

Example Nginx config (e.g. `/etc/nginx/sites-available/taxio`):

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable and reload:

```bash
sudo ln -s /etc/nginx/sites-available/taxio /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Then add SSL with Let’s Encrypt (e.g. `certbot --nginx`).

---

## Summary

| Step | Path A (Business/Cloud) | Path B (VPS) |
|------|--------------------------|--------------|
| Database | Neon/Supabase (external) | PostgreSQL on VPS |
| Build | In hPanel: `npm install && npx prisma generate && npm run build` | On server: same commands |
| Start | In hPanel: `npx prisma db push && npm start` | PM2: `npm start` |
| Env vars | `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV`, `VITE_API_URL=/api` | Same + in `.env` on server |
| Domain | Attach in hPanel after deploy | Nginx + Certbot |

Path A is simpler if you already have (or can get) a Business or Cloud plan; use Path B if you prefer everything on one VPS and are comfortable with SSH and server setup.
