# Reyan Reyaz: portfolio

Next.js 16 site for video editor Reyan Reyaz, with an admin at `/admin` for reels, commercials, clients, posters and 3D work.

## Run locally

```bash
cp .env.example .env.local   # fill it in
npm install
npm run dev                  # http://localhost:3000
```

## Production

```bash
npm ci
npm run build
npm start                    # serves on $PORT (default 3000)
```

Needs Node.js 20.9 or newer. Set every variable from `.env.example` on the host:

- **ADMIN_PASSWORD / ADMIN_SECRET**: use a strong password and a fresh random secret.
- **MONGODB_URI / MONGODB_DB**: in Atlas, allow the host's IP under Network Access.
- **CLOUDINARY_***: used for uploads from the admin and for serving images.
- **NEXT_PUBLIC_***: built into the pages, so rebuild after changing them. Set `NEXT_PUBLIC_SITE_URL` to the live domain.

Content lives in MongoDB. On first run it's seeded from `src/data`, and the site falls back to that data if the database can't be reached. Videos are loaded by link (YouTube, Vimeo, Cloudinary or Google Drive); none are stored in the repo.

## Checks

```bash
npx tsc --noEmit && npm run lint
node --experimental-strip-types --no-warnings scripts/check-parsers.ts
```
