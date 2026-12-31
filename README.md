# Eyvan rental homes

A catalog site for rental homes with WhatsApp enquiries. React, TypeScript and Vite. No prices are stored or shown anywhere.

## Run it

    npm install
    npm run dev            # the public site with sample listings
    npm run build && npm run start:local   # everything, at http://localhost:3000
    npm test               # sign-in, permissions, uploads (build first)
    npm run build:preview  # demo copy that runs from any folder, in dist-preview/

## Deploy on Coolify

1. Git repository, build pack **Dockerfile**, port **80**.
2. **Persistent Storage: add a volume mounted at `/data`.** Without it every deploy erases listings, photos and the admin account.
3. Environment variable `SITE_URL`, for example `https://homes.example.com`.
4. Deploy, open the app's **Logs** and copy `ADMIN SETUP CODE`.
5. Open `/admin`, enter the code, choose an email and password, and scan the QR code with an authenticator app.

Lost the phone or password: run `node server/reset-admin.ts` in Coolify's Terminal, then restart. Listings stay.

## Data

Listings, contact details and the admin account are in `/data/homes.db` (SQLite), photos in `/data/photos`.
A database copy is written to `/data/backups` every night at 03:00 Baku time and kept for two weeks. It is on the same disk, so also copy `/data` somewhere else regularly.
`src/data/properties.json` only fills an empty database on the first start.

## Security

scrypt password hash, required one-time code, sessions stored hashed, HttpOnly/Secure/SameSite=Strict cookie, origin check on every change,
lockout after 10 failures in 15 minutes, uploads re-encoded (camera location removed), strict Content-Security-Policy. One admin account.

## Structure

    src/config      business details
    server          pages, admin API, sign-in, database
    src/admin       the admin panel
    src/shared      checks used by both the panel and the server
    src/data        sample listings, repository, coastline
    src/types       the property model
    src/lib         routing, filters, WhatsApp messages, SEO
    src/components  cards, gallery, filters, enquiry panel, map
    src/pages       one file per page
    src/styles      tokens.css (design system) and app.css

## Credits

Coastline: Natural Earth (public domain). Brand icons: Simple Icons (CC0). Fonts: Ysabeau and Hanken Grotesk (SIL Open Font License). The pictures are computer-rendered samples made for this project; replace them with photos of the real homes.
The live build embeds OpenStreetMap. Set `VITE_MAP=coastline` to use the built-in map instead.
