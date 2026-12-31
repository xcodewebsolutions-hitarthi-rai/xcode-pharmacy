# Xcode Pharmacy Store — Demo Prototype

Customer-facing QR store page demo for medical stores in Uttar Pradesh, built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**, ready for immediate **Vercel** deployment and structured to swap cleanly to a **NestJS + Supabase (PostgreSQL)** backend later.

> All data in this repository is synthetic sample data (`SAMPLE` licence and registration numbers, dummy Indian phone/WhatsApp numbers).

## Quick Start

```bash
npm install
npm run generate:data
npm run generate:qr
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the demo directory, or visit directly:

| Store | Short QR Link | Direct Page | With Demo Options |
| --- | --- | --- | --- |
| Shanti Medical Store (Lucknow, 60 meds, Counter) | `/q/SHNT01` | `/s/shanti-medical-store` | `/s/shanti-medical-store?demo=1` |
| Ganga Medical Store (Kanpur, 500 meds, Shelf) | `/q/GNGA02` | `/s/ganga-medical-store` | `/s/ganga-medical-store?demo=1` |
| Sanjeevani Hospital — Counter 1 OPD (Varanasi, 10,000 meds, Register) | `/q/SNJV03` | `/s/sanjeevani-hospital-opd` | `/s/sanjeevani-hospital-opd?demo=1` |
| Sanjeevani Hospital — Counter 2 IPD (Varanasi, 1,000 meds, Register) | `/q/SNJV04` | `/s/sanjeevani-hospital-ipd` | `/s/sanjeevani-hospital-ipd?demo=1` |

## Replacing Dummy Contact Numbers & Regenerating QR Codes

1. Update phone numbers, WhatsApp digits, Google Maps links, and licence details in [`src/data/stores.ts`](src/data/stores.ts).
2. After deploying to Vercel, regenerate print-ready 600×600 px PNG QR codes (≥ 5 cm at 300 DPI with clear white quiet zone):

```bash
node scripts/generate-qr.mjs --base-url https://your-project.vercel.app
```

QR images are written to `public/qr/*.png` and linked directly on `/`.

## Deploying on Vercel

1. Push this folder to a GitHub repository.
2. Import the repo in Vercel (framework auto-detected as **Next.js**).
3. Optional env var: `NEXT_PUBLIC_SITE_URL=https://your-project.vercel.app`.
4. Deploy. `robots.txt` and `X-Robots-Tag: noindex, nofollow, noarchive` are preconfigured so search engines will not index the demo.

## Medicine Data Files

`scripts/generate-data.mjs` produces:
- `data/medicines/*.csv` — matches the brief's CSV schema (`brand,generic,strength,form,pack,manufacturer,mrp,selling_rate,ptr,ptc,quantity,prescription`).
- `public/data/medicines-*.json` — compact tuple format (exact quantity omitted; only `inStock` flag sent to browser) for fast mobile loading and offline caching.
- `src/data/seed-preview.json` — first 20 in-stock-first items per store for instant SSR rendering.

## Future NestJS + Supabase (PostgreSQL) Integration

- Canonical DTO types live in [`src/types/pharmacy.ts`](src/types/pharmacy.ts).
- All store and short-link lookups go through [`src/lib/data/repository.ts`](src/lib/data/repository.ts).
- Sample read-only REST route contract: `GET /api/stores/[slug]`.
- When your NestJS backend is ready, host NestJS separately (e.g., Railway / Render / Fly.io / Docker) connected to Supabase PostgreSQL, set `NEXT_PUBLIC_API_BASE_URL`, and swap `FilePharmacyRepository` for an HTTP repository implementation without changing UI components.

## Known Differences / Notes vs. Brief

- Phone, WhatsApp, and Google Maps links use dummy Indian numbers (`+91 98765 00001–00004`) until real numbers are supplied.
- Hindi wording (including the draft disclaimer and PTR/PTC notes) lives in `src/i18n/hi.ts` and should be reviewed by a native Hindi speaker before sharing externally.
- The disclaimer wording is a draft until legal approval.
- Next.js PWA icons are crisp vector SVGs (no red cross on white) using `Xcode Pharmacy Store` initials (`XP`).
