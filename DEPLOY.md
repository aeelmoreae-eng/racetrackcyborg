# RaceTrackCyborg — Deployment Guide

Private operator/controller site for **racetrackcyborg.com** (RC car driver console, operator dashboard,
servo bench, Cyborg Flag Girl control, ESP32 device API). Every page requires an OPERATOR login.
The public racer site (raceonlinerccars.com) is separate and not included.

© 2026 Andrew Lee Elmore Jr. All rights reserved.

## Requirements
- Node.js 20+ (or Docker)
- A PostgreSQL database (Neon, Supabase, Railway, Render, your own server, …)
- A **single long-running server** (VPS, Railway, Render, Fly.io, DigitalOcean…).
  Do NOT use serverless hosting (e.g. Vercel functions): live car and flag state is kept in server memory
  and must be shared by all requests.

## 1. Configure environment
```bash
cp .env.example .env
openssl rand -base64 32   # paste the output into AUTH_SECRET and NEXTAUTH_SECRET
```
Set `DATABASE_URL` to your database connection string and `NEXTAUTH_URL` to your public URL.

## 2. Create the database
Option 1 — fresh database with the default operator account and 4 cars:
```bash
npm install
npx prisma db push
npm run db:seed
```
Option 2 — restore the exported tables and data exactly:
```bash
psql "$DATABASE_URL" -f database/schema.sql
psql "$DATABASE_URL" -f database/data.sql
```
(data.sql includes 4 old test driver accounts you may delete.)

## 3a. Run with Docker (recommended)
```bash
docker build -t racetrackcyborg .
docker run -d --name racetrackcyborg -p 3000:3000 --env-file .env --restart unless-stopped racetrackcyborg
```

## 3b. Run with plain Node
```bash
npm install
npm run build
npm run start            # serves on port 3000 (set PORT to change)
```
Or use the standalone bundle:
```bash
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
HOSTNAME=0.0.0.0 npm run start:standalone
```
Use a process manager such as `pm2` or systemd to keep it running.

## 4. Domain and HTTPS
Point the DNS **A record** of racetrackcyborg.com (and www) to your server IP, then put a reverse proxy
with TLS in front of port 3000. Example Caddyfile:
```
racetrackcyborg.com, www.racetrackcyborg.com {
    reverse_proxy localhost:3000
}
```
Managed hosts (Railway, Render, Fly.io) provide HTTPS automatically — just add the custom domain there.

## 5. Log in
Operator: `operator@racetrackcyborg.com` / `RaceOp2024!` — change this password after first login
(edit scripts/seed.ts before seeding, or update the user in the database).

## 6. ESP32 cars
Firmware: `public/firmware/racetrackcyborg_esp32.ino`. Set your Wi-Fi, the car's device token
(shown on the operator dashboard) and the server URL `https://racetrackcyborg.com`, then flash with the Arduino IDE.
Devices poll `/api/device/<token>/command` and post to `/api/device/<token>/telemetry`.

## Contents
- `app/`, `components/`, `lib/`, `hooks/`, `public/`, `prisma/`, `scripts/` — full source code
- `database/schema.sql`, `database/data.sql` — database structure and exported data
- `Dockerfile`, `.env.example` — deployment files (no secrets included)
