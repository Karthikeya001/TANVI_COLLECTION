# Tanvi Collections

Tanvi Collections is a mobile-first saree boutique storefront and live QR catalog built with Next.js 15, React 19, Prisma (PostgreSQL), and Tailwind CSS 4. Shoppers inspect multi-angle saree photography, verify exact measurements, curate a bag, and enquire for pricing & ordering in 1 click on WhatsApp.

## Features

- Multi-angle saree gallery with fullscreen lightbox (pinch-zoom & swipe), drape measurements, and optional video
- Shortlist Saree Bag & saved sarees with server-side stock validation
- Zero-form 1-click WhatsApp enquiry composer with guided customer question chips
- Private `/admin` owner portal for catalog CRUD, availability, storefront policies, QR hang-tag generation, and analytics
- Printable/downloadable Branded QR Poster at `/qr`

## Tech Stack

- Next.js 15 (App Router) & React 19
- TypeScript & Tailwind CSS 4
- Prisma ORM with PostgreSQL
- Vercel Blob for uploaded saree photography/video

## Requirements

- Node.js 22.6 or newer
- PostgreSQL 15+ database (e.g. Prisma Postgres / Neon)

## Getting Started

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create a `.env` (or `.env.local`) file from `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Populate `DATABASE_URL` (PostgreSQL), a 32+ char `ADMIN_SECRET`, `ADMIN_BOOTSTRAP_PASSWORD`, and optionally `BLOB_READ_WRITE_TOKEN` and `NEXT_PUBLIC_SITE_URL`.

3. Push the PostgreSQL schema and seed sample sarees:

   ```bash
   npm run db:push
   npm run db:seed
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Vercel Deployment Notes

- Link your Vercel project with Prisma Postgres (`DATABASE_URL`) and Vercel Blob (`BLOB_READ_WRITE_TOKEN`).
- Set `ADMIN_SECRET` (>= 32 random chars), `ADMIN_BOOTSTRAP_PASSWORD`, and `NEXT_PUBLIC_SITE_URL` in Vercel Project Settings -> Environment Variables.
- On build (`npm run build`), `scripts/vercel-build.mjs` runs `prisma generate`, applies `prisma db push` when `DATABASE_URL` starts with `postgres`, and builds Next.js.
