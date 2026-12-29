# Parvathi Creations — Immersive 3D Boutique

A fresh, independent, mobile-first boutique website. The original website, Supabase database, existing designs and owner accounts are left untouched.

## Customer experience
- Three.js storefront exterior with an animated entrance and an explorable boutique interior.
- Four interior display areas for the design gallery, embroidery, stitching studio and bridal/occasionwear.
- Procedural 3D mannequins with shaped garments, layered fabric, borders, threadwork, pearl details and jewellery.
- 3D perspective styling for the gallery, service panels, craft feature and contact sections.
- Drag-to-look interaction, reduced-motion support and a CSS fallback when WebGL is unavailable.
- Real uploaded design photos remain authentic and are shown in interactive 3D-framed cards with details, prices, design codes, favourites and WhatsApp enquiries.
- English-only customer experience and clear English signage throughout the 3D store.
- Google Maps is loaded only after a visitor asks to open it, keeping initial mobile loading lighter.
- Local copies of the boutique logo and hero image; no stock photos.

## Architecture
- `store-world.js`: Three.js scene, storefront, interior and 3D garments.
- `store-world-ui.js`: accessible entrance controls, fallback and deferred map loading.
- `boutique-3d.css`: new visual system and 3D page styling.
- `script.js`, `categories.js`, `language.js`: gallery, category and English-only language configuration.
- `admin.html`: owner dashboard and existing authentication flow.

The gallery continues to use the existing Supabase project through its public publishable key and current RLS policies. No service-role key is used in the browser, and this project does not change the database schema or records.

## Run locally
Serve the repository over HTTP/HTTPS because the Three.js scene uses ES modules. For example:

```sh
python -m http.server 8000
```

## Publish
GitHub Pages deploys the `main` branch through the repository's Actions workflow.

## Security
Keep all database write restrictions in Supabase RLS and owner authentication. Never add a service-role key to frontend code.
