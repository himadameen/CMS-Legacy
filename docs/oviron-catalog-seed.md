# Oviron catalogue seed (website contract)

Master data lives in `data/seeds/oviron-catalog.json` (5 mains, 18 subs, 20 SKUs, merged specs).

## Bootstrap

On Strapi start (unless `SEED_OVIRON_CATALOG=off`):

- Creates/updates brand **oviron**
- Creates categories, subcategories, products with **exact** `id` / `sku` / copy from the contract
- Merges **category defaults** into each product `specs` (plus per-SKU overrides)
- Uses a tiny **placeholder** primary image until you upload 1200×1200 product photos

| Env | Behaviour |
|-----|-----------|
| *(default)* | Seed when brand has fewer than 20 published active products |
| `SEED_OVIRON_CATALOG=force` | Refresh all catalogue fields from JSON (keeps existing primary/gallery uploads per SKU) |
| `SEED_OVIRON_CATALOG=off` | Skip |

## Subcategory ids (`formal`, `casual`, …)

Strapi `slug` must be unique, so Admin stores e.g. `shoes-formal`. The API field **`subCategoryId`** uses **`catalogId`** (`formal`, `casual`, …) — see `catalogId` on Sub Category.

## API alignment

- `POST /api/home` → `products[].mainCategoryId`, `subCategoryId`, `subCategoryLabel`, `specs`, enum **`tags`**
- `POST /api/stats` → `totals.activeProducts` should be **20** when all products are published and active

## After seed

1. Content Manager → **Product** → replace placeholder with **1:1** 1200×1200 images (add **gallery** for second angle where possible).
2. Publish any draft changes.
3. Set `PUBLIC_URL` to HTTPS for absolute `imageUrl`s.
