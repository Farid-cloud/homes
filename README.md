# Eyvan rental homes

A catalog site for rental homes with WhatsApp enquiries. React, TypeScript and Vite. No prices are stored or shown anywhere.

## Run it

    npm install
    npm run dev            # local development
    npm run build          # live site in dist/, one HTML file per page, sitemap.xml
    npm run build:preview  # copy that runs from any folder, in dist-preview/

Set your address in `.env.production` before building. Upload `dist/` to any static host.

## Deploy on Coolify

1. New resource, from a Git repository, build pack **Dockerfile**, port **80**.
2. Set the domain, and add the same address as the build variable `VITE_SITE_URL`.
3. Deploy. After that, every push to the repository can deploy itself.

## Change the business details

`src/config/site.ts` holds the name, WhatsApp number, phone, email, hours, Instagram and TikTok.
The brand name also appears in `index.html` and `scripts/prerender.mjs`. Colours, type and spacing are in `src/styles/tokens.css`.

## Add, edit or remove a home

1. Prepare photos: `python scripts/photos.py originals/*.jpg`
2. Edit `src/data/properties.json`. Copy an existing entry and give it a new `id` and `slug`. The fields are described in `src/types/property.ts`.
3. Build again. Filters, categories, the map, similar homes and the sitemap update themselves.

- Availability: `"availability": { "status": "available" | "reserved" | "rented", "from": "2027-02-01" }`
- Featured on the home page: `"featured": true` (the first six are shown)

## Connect a backend and an admin panel later

Pages never read the JSON file directly. They use `PropertyRepository` in `src/data/propertyRepository.ts`.

1. Write an API client that implements `list()` and export it there in place of `jsonRepository`.
2. Build the admin panel against `AdminPropertyRepository`, which already names what it needs: `save`, `remove`, `setAvailability`, `setFeatured`. Put it behind a sign-in, and check permissions on the server.
3. Point `src/lib/images.ts` at your image storage.
4. Make `scripts/prerender.mjs` read from the API, or move to a server-rendered framework if listings change many times a day.

## Structure

    src/config      business details
    src/data        listings, repository, coastline
    src/types       the property model
    src/lib         routing, filters, WhatsApp messages, SEO
    src/components  cards, gallery, filters, enquiry panel, map
    src/pages       one file per page
    src/styles      tokens.css (design system) and app.css

## Credits

Coastline: Natural Earth (public domain). Brand icons: Simple Icons (CC0). Fonts: Ysabeau and Hanken Grotesk (SIL Open Font License). The pictures are computer-rendered samples made for this project; replace them with photos of the real homes.
The live build embeds OpenStreetMap. Set `VITE_MAP=coastline` to use the built-in map instead.
