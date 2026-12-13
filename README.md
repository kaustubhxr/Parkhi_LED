# Parkhi LED — Official Website

Corporate website, dynamic LED product catalogue, enquiry workflow, and protected admin dashboard for **Parkhi LED**.

## Technology Stack

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Next.js Route Handlers, MongoDB Atlas, Mongoose, Zod
- **Media & Notifications**: Cloudinary signed uploads, Resend / Nodemailer email notifications, WhatsApp Business links
- **Auth & Security**: HTTP-only HS256 JWT sessions (`jose`), `bcryptjs` password hashing, Next.js `proxy.ts` boundary protection, sliding-window rate limiting
- **Deployment**: Vercel

## Getting Started

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment variables**

Copy `.env.example` to `.env.local` and supply your live credentials:

```bash
cp .env.example .env.local
```

Key variables:
- `MONGODB_URI` & `MONGODB_DB_NAME`
- `ADMIN_JWT_SECRET` (minimum 16+ characters, 32+ recommended)
- `ADMIN_SEED_EMAIL` & `ADMIN_SEED_PASSWORD`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `RESEND_API_KEY` (or `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`)
- `ENQUIRY_NOTIFICATION_EMAIL` & `EMAIL_FROM`
- `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_COMPANY_PHONE`, `NEXT_PUBLIC_COMPANY_EMAIL`, `NEXT_PUBLIC_COMPANY_ADDRESS`

3. **Seed initial categories, sample products, and admin account**

```bash
npm run seed
```

4. **Run locally**

```bash
npm run dev
```

Visit `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the administrator dashboard.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint checks
- `npm run seed` — Seed MongoDB categories, starter products, and initial superadmin user
- `npm test` — Run automated validation, rate-limiting, and security unit tests

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Add all production environment variables from `.env.example` in Vercel Project Settings.
3. Run `npm run seed` once against your production `MONGODB_URI` (or manage products via `/admin`).
4. Deploy with the default Next.js preset.
