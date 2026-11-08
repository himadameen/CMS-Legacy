# Marketing CMS (Admin)

Marketing copy and global site assets are **per brand**. Create **one published entry per brand** for each content type below.

## Content types (Content-Type Builder)

Already defined in code (restart Strapi after pull):

| Content type | API output |
|--------------|------------|
| **Site Settings** (`site-setting`) | `POST /api/site` → `site` |
| **Home Marketing** (`home-marketing`) | `POST /api/home` → `marketing` |

Both require a **Brand** relation (e.g. Oviron / `oviron`).

### Site Settings

- SEO description, OG title/description  
- Media: logo full, logo icon, favicon, default share image (set **alt** fields)  
- Contact: WhatsApp, business email, LinkedIn  
- Announcement bar: enabled + sortable labels  

### Home Marketing

- Intro splash, hero (slides + CTAs + highlights), campaign banner (video optional; poster/fallback image)  
- Gallery (≤24 items in API), approach, private label (bullets support optional **text** per row; optional **CTA link** on content blocks)  
- FAQ, testimonials, buyer process steps, quality grades  
- Footer blurb  

Repeatable components live under **marketing.** (hero slide, gallery item, link, etc.).

## Publishing

Draft entries are **not** returned. **Publish** after edits; `marketing.version` / `site.version` use the entry `updatedAt` (ISO).

## Media

Upload images/video in Strapi. Optional responsive variants come from Strapi **formats** (`urlSm` / `urlLg` in JSON). Set `PUBLIC_URL` (HTTPS) in production so all URLs are absolute.

## API (storefront)

| Method | Path | Body |
|--------|------|------|
| POST | `/api/home` | `{ "brand": "oviron", "page": 1, "pageSize": 8 }` |
| POST | `/api/site` | `{ "brand": "oviron" }` |

Product images stay on home/catalog/product responses only.

## Seed Oviron copy (images empty)

Copy from your API spec lives in `data/seeds/oviron-marketing-content.json`. On Strapi start:

| Env | Behaviour |
|-----|-----------|
| *(default on boot)* | Create **Site Settings** + **Home Marketing** for `oviron` if missing; updates brand tagline fields. |
| `SEED_OVIRON_MARKETING=force` | **Overwrites copy** on existing entries; **keeps** uploaded media. |
| `SEED_OVIRON_MARKETING=off` | Skip seeding. |

Edit copy in `data/seeds/oviron-marketing-content.json`, then restart with `force` to push text into Admin again.

Then in Content Manager only **upload images** (hero slides, gallery, approach, private label, campaign poster/fallback, site logos). Alt text is pre-filled.

## Checklist for Oviron

1. Run seed (`SEED_OVIRON_MARKETING=true`) once  
2. Upload images on **Site Settings** and **Home Marketing** → **Publish** if you edit  
3. Call `POST /api/home` and confirm `marketing` + existing `products` unchanged  
