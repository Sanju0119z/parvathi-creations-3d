# Parvathi Creations — 3D Boutique Experience

A separate public website project for Parvathi Creations. The original website and its database remain in the original repository.

## Features
- Interactive Three.js embroidery-inspired 3D ornament with pointer response and reduced-motion support.
- Existing Parvathi Creations gallery connected to the existing Supabase project using its public publishable key and existing RLS policies.
- English, Telugu and Hindi language selector.
- Mobile-first layout, accessible navigation, WhatsApp enquiry, location map and social links.
- Existing boutique photos remain hosted by the original site; no stock imagery is introduced.

## Run locally
Open `index.html` through a local static server (ES modules require HTTP/HTTPS), e.g. `python -m http.server 8000`.

## Publish
GitHub Pages is configured to publish the `main` branch. See repository Settings → Pages if the Actions deployment needs its first-time authorization.

## Notes
The gallery uses the current Supabase project and its public browser key. Never place a Supabase service-role key in frontend code. Protect all write operations with RLS and admin authentication.
