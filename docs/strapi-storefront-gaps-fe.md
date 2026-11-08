# Strapi ↔ Next.js storefront alignment

The CMS seed (`data/seeds/oviron-marketing-content.json`) and assembler (`src/utils/marketing-assembler.ts`) now match the **frontend contract** in your gaps doc.

## On Strapi restart

Bootstrap **always syncs** marketing + site copy from JSON (uploaded media preserved). You should see:

- `[seed] Updated Home Marketing (Oviron) from JSON`
- `[seed] Updated Site Settings (Oviron) from JSON`

## API shapes the UI expects (now emitted)

| Block | Keys |
|-------|------|
| `marketing.campaignBanner` | `eyebrow`, `title`, `hint`, `enabled`, `video`, `fallbackImage`, `ariaLabel` |
| `marketing.approach` | `eyebrow`, `title`, `lead`, `steps[]` with `n`, `title`, `copy`, `sortOrder`, `image` |
| `marketing.privateLabel` | `eyebrow`, `title`, `lead`, `points[]` (`label`, optional `text`, `sortOrder`), `image`, optional `ctaPrimary` (`label`, `href`) |
| `marketing.buyerProcess` | `eyebrow`, `title`, `lead`, `steps[]` |
| `marketing.qualityGrades` | `eyebrow`, `title`, `lead`, `disclaimer`, `grades[]` (6 rows A+–C) |
| `marketing.faq` | 12 items `q1`–`q12` |
| `marketing.gallery` | 8 tiles (title/span/sortOrder; `image` when uploaded in Admin) |
| `site.brand` | `legalName`, `tagline`, `logoTagline`, `description` (site overrides via Site Settings) |
| `site.contact` | Always present (may be empty strings until you replace placeholders) |
| `site.shareDefaults` | Always `ogTitle` + `ogDescription` |
| `site.announcement` | `enabled` + `items` |
| `home.products` / `categories` | From catalogue seed (`oviron-catalog.json`) — 20 SKUs |

## Still requires Admin uploads (image gaps)

Until media is attached in Content Manager, the FE may still flag:

- `hero.slides[].image.url`
- `campaignBanner.video` / `fallbackImage`
- `gallery.items[].image.url`
- `approach.image`, `privateLabel.image`
- `site.assets.logoFull` / `logoIcon` / `favicon` / `defaultShareImage`

Gallery **metadata** (8 items) is returned even without images so layout can bind; heroes need upload for LCP.

## Site Settings fields (new)

- **publicTagline** / **publicLegalName** / **publicLogoTagline** — override `site.brand` without changing home `brand.tagline`

## Disable auto-sync

`SEED_OVIRON_MARKETING=off` and `SEED_OVIRON_CATALOG=off`
