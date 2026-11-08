# Oviron website — Strapi storefront API (master prompt for Next.js)

Paste this into the **frontend** repo so App Router + RTK Query can match the live CMS contract.

---

## Client rules

| Rule | Value |
|------|--------|
| **Base URL** | `NEXT_PUBLIC_STRAPI_URL` (browser) and `STRAPI_URL` (server) — same origin in prod, e.g. `https://cms.example.com` (no trailing slash) |
| **Brand slug** | Always **`oviron`** in JSON bodies |
| **Method** | Prefer **`POST`** + `Content-Type: application/json` (GET aliases exist) |
| **Response shape** | Plain JSON objects at the root — **not** Strapi `{ data: { attributes } }` |
| **Media** | Every `imageUrl` / poster / logo URL is **absolute HTTPS** (from `PUBLIC_URL` + uploads). Ready for `<img>` / `<video>`. |
| **Caching** | Respect `Cache-Control` on home/site; use `marketing.version` / `site.version` or `ETag` for revalidation |
| **i18n** | English only for v1 |

### RTK Query pattern

```ts
const baseUrl = process.env.NEXT_PUBLIC_STRAPI_URL!;

fetch: async (args) => {
  const res = await fetch(`${baseUrl}/api/home`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brand: 'oviron', page: 1, pageSize: 8 }),
    next: { revalidate: 60 }, // or tags from marketing.version
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return { data: await res.json() };
};
```

---

## Endpoints overview

| Endpoint | Purpose | One round trip for home? |
|----------|---------|---------------------------|
| `POST /api/home` | Brand, main categories, paginated products, **full marketing** | **Yes** (use this on home page) |
| `POST /api/site` | Logos, SEO, contact, announcement (layout chrome) | Load once in root layout |
| `POST /api/catalog` | One main category: nested tree **or** paginated grid |
| `POST /api/product` | Single product by SKU or slug `id` |
| `POST /api/stats` | Counts for badges / trust line |

**GET equivalents:** `/api/home/oviron?page=1&pageSize=8`, `/api/site/oviron`, `/api/catalog/oviron?category=shoes`, `/api/product/oviron/oxford`, `/api/stats/oviron`

**Stats from home (optional):** `POST /api/home` with `{ "brand": "oviron", "statsOnly": true }` or `GET /api/home/oviron?stats=true`

---

## Shared types

```ts
type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
};

type ProductSpecs = {
  typicalUse?: string;
  upperMaterial?: string;
  lining?: string;
  soleType?: string;
  construction?: string;
  colorRuns?: string;
  gradeOptions?: string;
  privateLabel?: string;
  packaging?: string;
  sizes?: { eu?: string; uk?: string; us?: string };
};

type CatalogProduct = {
  id: string;              // slug e.g. "oxford"
  sku: string;             // e.g. "OV-SH-01"
  name: string;
  description: string;
  imageUrl: string;        // absolute HTTPS; may be "" until photo uploaded
  imageUrls?: string[];    // gallery, absolute HTTPS
  imageAlt: string;
  specs?: ProductSpecs;
  mainCategoryId?: string; // e.g. "shoes" — on home & paginated catalog & product detail
  subCategoryId?: string;  // catalog id e.g. "formal" (not internal "shoes-formal")
  subCategoryLabel?: string;
  quantityAvailable: number;
  tags: ProductTagKey[];   // enum keys, see below
  isActive?: boolean;      // default true when active
};

type ProductTagKey =
  | 'recommended'
  | 'fast_moving'
  | 'most_likable'
  | 'most_sale'
  | 'trending'
  | 'hot_sale'
  | 'sold';
```

**UI tip:** Map tag keys to labels in the frontend if needed (`fast_moving` → “Fast moving”).

```ts
type StrapiMediaRef = {
  url: string;
  width?: number;
  height?: number;
  mime?: string;
  alt: string;
  urlSm?: string;
  urlLg?: string;
};

type StrapiLink = { label: string; href: string };

type StrapiVideoRef = {
  url?: string;
  mime?: string;
  poster?: StrapiMediaRef;
};
```

---

## 1. Home — `POST /api/home`

**Request**

```json
{
  "brand": "oviron",
  "page": 1,
  "pageSize": 8
}
```

**Product sort:** `featuredOnHome` desc → `homeSort` asc → publish date desc.

**Response —** `200` root object:

```json
{
  "brand": {
    "name": "Oviron",
    "slug": "oviron",
    "legalName": "Oviron",
    "logoTagline": "Global Trade • Import • Export",
    "tagline": "Crafted for Distinction. Built for the World.",
    "aboutBrand": "Explore leather footwear sourcing...",
    "skuPrefix": "OV"
  },
  "categories": [
    { "id": "shoes", "label": "Shoes", "subtitle": "Footwear sourcing & private label", "sortOrder": 1 },
    { "id": "belts", "label": "Belts", "subtitle": "Leather belt programs", "sortOrder": 2 },
    { "id": "bags", "label": "Bags", "subtitle": "Business & lifestyle carry", "sortOrder": 3 },
    { "id": "wallets", "label": "Wallets", "subtitle": "Small leather goods", "sortOrder": 4 },
    { "id": "others", "label": "Others", "subtitle": "Boxes & display", "sortOrder": 5 }
  ],
  "products": [
    {
      "id": "oxford",
      "sku": "OV-SH-01",
      "name": "Oxford Formal",
      "description": "Classic closed lacing.",
      "imageUrl": "https://cms.example.com/uploads/oxford.webp",
      "imageUrls": ["https://cms.example.com/uploads/oxford-2.webp"],
      "imageAlt": "Formal oxford leather shoes",
      "mainCategoryId": "shoes",
      "subCategoryId": "formal",
      "subCategoryLabel": "Formal",
      "specs": {
        "typicalUse": "Corporate, formal retail, uniform programs",
        "upperMaterial": "Full-grain leather (grade agreed per order)",
        "sizes": { "eu": "39–46", "uk": "6–12", "us": "7–13" }
      },
      "quantityAvailable": 0,
      "tags": ["recommended"],
      "isActive": true
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 8,
    "total": 20,
    "pageCount": 3
  },
  "marketing": {
    "version": "2026-11-08T02:30:00.000Z",
    "introSplash": {
      "enabled": true,
      "pre": "Leather footwear sourcing",
      "title": "Oviron",
      "tagline": "Where the luxury ends.",
      "durationMs": 2800
    },
    "hero": {
      "eyebrow": "Footwear sourcing & supply",
      "title": "Crafted for distinction.",
      "titleAccent": "Built for the world.",
      "copy": "B2B leather footwear sourcing...",
      "highlights": [{ "label": "Wholesale sourcing", "sortOrder": 1 }],
      "ctaPrimary": { "label": "Get a Quote", "href": "#contact" },
      "ctaSecondary": { "label": "View Catalogue", "href": "/catalogue" },
      "slides": [
        {
          "sortOrder": 1,
          "image": {
            "url": "https://cdn.example.com/hero.webp",
            "urlSm": "https://cdn.example.com/hero_480.webp",
            "urlLg": "https://cdn.example.com/hero_1920.webp",
            "width": 1200,
            "height": 1400,
            "mime": "image/webp",
            "alt": "Hero slide 1"
          }
        }
      ],
      "slideIntervalMs": 5000
    },
    "campaignBanner": {
      "enabled": true,
      "video": {
        "url": "https://cdn.example.com/campaign.mp4",
        "mime": "video/mp4",
        "poster": { "url": "...", "alt": "Campaign poster", "mime": "image/webp" }
      },
      "fallbackImage": { "url": "...", "alt": "Campaign still" },
      "ariaLabel": "Campaign banner"
    },
    "gallery": {
      "sectionTitle": "Gallery",
      "sectionSubtitle": "Optional subtitle",
      "items": [
        {
          "id": "g1",
          "title": "Formal studio",
          "sortOrder": 1,
          "span": "normal",
          "image": { "url": "...", "alt": "..." }
        }
      ]
    },
    "approach": { "eyebrow": "...", "title": "...", "lead": "...", "steps": [{ "n": "01", "title": "...", "copy": "...", "sortOrder": 1 }], "image": { "url": "...", "alt": "..." } },
    "privateLabel": {
      "eyebrow": "Private label",
      "title": "Your brand. Your vision.",
      "lead": "...",
      "points": [
        { "label": "Custom design", "text": "Optional one-line support copy", "sortOrder": 1 }
      ],
      "image": { "url": "...", "alt": "...", "urlLg": "..." },
      "ctaPrimary": { "label": "Private label enquiry", "href": "#contact" }
    },
    "faq": { "items": [{ "id": "q1", "question": "...", "answer": "...", "sortOrder": 1 }] },
    "testimonials": { "items": [{ "id": "c1", "audience": "client", "quote": "...", "attribution": "...", "rating": 5, "tags": ["Specs"], "verified": false, "sortOrder": 1 }] },
    "buyerProcess": { "steps": [{ "id": "s1", "title": "...", "copy": "...", "sortOrder": 1 }] },
    "qualityGrades": { "grades": [{ "id": "a-plus", "label": "A+", "copy": "...", "sortOrder": 1 }] },
    "footerBlurb": "Leather footwear sourcing, wholesale & private-label enquiries."
  }
}
```

**`gallery.items[].span`:** `"normal" | "wide" | "tall" | "feature"`

**`marketing.privateLabel`:** `lead` (not `body`). Feature list is `points[]` with `label`, optional `text`, and `sortOrder`. CTA is `ctaPrimary` when set in CMS; otherwise fall back to site contact / `#contact`.

**Campaign banner:** If `video.url` is omitted, use `fallbackImage` and/or `video.poster`.

### Private label section — recommended UI

Replace the generic “editorial placeholder” split with a **product-story panel** driven entirely from `marketing.privateLabel`:

| Issue (current) | Fix |
|-----------------|-----|
| Grey arch + “EDITORIAL PLACEHOLDER” | Render `image` full-bleed (`object-fit: cover`, min-height ~420px / 50vh). Dark gradient overlay (`from #0f1419/80 to transparent`) for depth — no decorative placeholder shape. |
| Crowded icon + bullet list | **2×2 feature grid** on `md+`: each cell = `points[].label` (serif or semibold) + `points[].text` (muted, 2 lines max). Use a subtle left border or numbered index (`01`–`04`) instead of mismatched line icons. |
| Dead whitespace on the right | Center content vertically in the panel (`justify-center`), `max-w-md` for copy, consistent `gap-8` between lead and grid. |
| Hard-coded CTA label | Use `ctaPrimary.label` / `ctaPrimary.href`; style as primary pill + arrow. |

**Layout (desktop):** CSS grid `grid-cols-2`, image column **first** (dark), copy column cream/white with generous padding (`px-10 py-16`). **Mobile:** stack image on top, then copy; full-width CTA.

**Empty image:** Show a neutral leather-tone gradient + `image.alt` as visually hidden text — still **no** “placeholder” watermark in the UI.

**Admin:** Upload a real private-label hero in Strapi (Content Manager → Home Marketing → Private label → image). Seed attaches `private-label.webp` on bootstrap when media seed runs.

**Headers:** `Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=86400`, `ETag: "marketing-<version>"`

**Errors:** `400` missing brand · `404` unknown / unpublished brand

---

## 2. Site — `POST /api/site`

**Request**

```json
{ "brand": "oviron" }
```

**Response**

```json
{
  "site": {
    "version": "2026-11-08T02:30:00.000Z",
    "brand": {
      "slug": "oviron",
      "name": "Oviron",
      "legalName": "Oviron",
      "logoTagline": "Global Trade • Import • Export",
      "tagline": "Crafted for Distinction. Built for the World.",
      "aboutBrand": "...",
      "skuPrefix": "OV",
      "description": "Meta description from Site Settings"
    },
    "assets": {
      "logoFull": { "url": "https://...", "width": 400, "height": 120, "mime": "image/png", "alt": "Oviron wordmark" },
      "logoIcon": { "url": "...", "alt": "Oviron emblem" },
      "favicon": { "url": "...", "alt": "Oviron" },
      "defaultShareImage": { "url": "...", "width": 1200, "height": 630, "alt": "..." }
    },
    "shareDefaults": {
      "ogTitle": "Oviron | B2B Leather Footwear Sourcing...",
      "ogDescription": "Wholesale supply and private-label enquiries..."
    },
    "contact": {
      "whatsappNumber": "+91XXXXXXXXXX",
      "businessEmail": "buyers@example.com",
      "linkedInUrl": "https://www.linkedin.com/company/..."
    },
    "announcement": {
      "enabled": true,
      "items": [
        { "label": "B2B Footwear Sourcing", "sortOrder": 1 },
        { "label": "Wholesale", "sortOrder": 2 }
      ]
    }
  }
}
```

Same cache policy as home marketing.

**Frontend rule:** Home first paint must not depend on `/api/site` if `/api/home.marketing` is enough; load `/api/site` once in root layout with long cache.

---

## 3. Catalog — `POST /api/catalog`

### A) Full nested tree (no `page` / `pageSize`)

**Request**

```json
{ "brand": "oviron", "category": "shoes" }
```

**`category`** = main category **`id`**: `shoes` | `belts` | `bags` | `wallets` | `others`

**Response**

```json
{
  "categories": [
    {
      "id": "shoes",
      "label": "Shoes",
      "subtitle": "Footwear sourcing & private label",
      "sortOrder": 1,
      "subcategories": [
        {
          "id": "formal",
          "label": "Formal",
          "description": "Dress & business profiles",
          "sortOrder": 1,
          "products": [
            {
              "id": "oxford",
              "sku": "OV-SH-01",
              "name": "Oxford Formal",
              "description": "Classic closed lacing.",
              "imageUrl": "https://...",
              "imageAlt": "Formal oxford leather shoes",
              "specs": { "sizes": { "eu": "39–46", "uk": "6–12", "us": "7–13" } },
              "quantityAvailable": 0,
              "tags": [],
              "isActive": true
            }
          ]
        }
      ]
    }
  ]
}
```

Nested `products[]` omit `mainCategoryId` / `subCategoryId` (parent subcategory implies them). Add from parent when needed.

### B) Paginated grid (faster)

**Request**

```json
{
  "brand": "oviron",
  "category": "shoes",
  "subCategory": "formal",
  "page": 1,
  "pageSize": 12
}
```

`subCategory` optional — filter to one sub id (`formal`, `casual`, …).

**Response**

```json
{
  "category": { "id": "shoes", "label": "Shoes", "subtitle": "...", "sortOrder": 1 },
  "subcategories": [
    { "id": "formal", "label": "Formal", "description": "...", "sortOrder": 1 },
    { "id": "casual", "label": "Casual", "sortOrder": 2 }
  ],
  "products": [
    {
      "id": "oxford",
      "sku": "OV-SH-01",
      "name": "Oxford Formal",
      "mainCategoryId": "shoes",
      "subCategoryId": "formal",
      "subCategoryLabel": "Formal",
      "imageUrl": "https://...",
      "imageAlt": "...",
      "specs": {},
      "quantityAvailable": 0,
      "tags": [],
      "isActive": true
    }
  ],
  "pagination": { "page": 1, "pageSize": 12, "total": 7, "pageCount": 1 }
}
```

Send `page` + `pageSize` (or `paginate=true`) to select paginated mode.

---

## 4. Product detail — `POST /api/product`

**Request** (SKU)

```json
{ "brand": "oviron", "sku": "OV-SH-01" }
```

**Or slug** (`id`)

```json
{ "brand": "oviron", "product": "oxford" }
```

**Response** (no top-level `brand`)

```json
{
  "category": { "id": "shoes", "label": "Shoes" },
  "subCategory": { "id": "formal", "label": "Formal" },
  "product": {
    "id": "oxford",
    "sku": "OV-SH-01",
    "name": "Oxford Formal",
    "description": "Classic closed lacing.",
    "imageUrl": "https://...",
    "imageUrls": ["https://..."],
    "imageAlt": "Formal oxford leather shoes",
    "mainCategoryId": "shoes",
    "subCategoryId": "formal",
    "subCategoryLabel": "Formal",
    "specs": {
      "typicalUse": "Corporate, formal retail, uniform programs",
      "upperMaterial": "Full-grain leather (grade agreed per order)",
      "lining": "Leather or textile — confirmed per SKU",
      "soleType": "Leather sole or rubber unit — style dependent",
      "construction": "Cemented / welt options discussed per spec",
      "sizes": { "eu": "39–46", "uk": "6–12", "us": "7–13" },
      "colorRuns": "Black, brown, oxblood — custom swatches available",
      "gradeOptions": "A+ through C — internal supplier labels",
      "privateLabel": "Logo, insole, box — feasibility per MOQ",
      "packaging": "Retail box or export carton — buyer brief"
    },
    "quantityAvailable": 0,
    "tags": [],
    "isActive": true
  }
}
```

**Errors:** `404` if SKU/slug not found, wrong brand, or `isActive: false`

---

## 5. Stats — `POST /api/stats`

**Request**

```json
{ "brand": "oviron" }
```

**Response**

```json
{
  "brand": { "slug": "oviron", "name": "Oviron" },
  "totals": {
    "activeProducts": 20,
    "mainCategories": 5,
    "subCategories": 18
  }
}
```

- **activeProducts** — published + `isActive !== false` for brand  
- Counts match seeded Oviron catalogue when fully published  

---

## Stable taxonomy & SKUs (do not re-map without migration)

### Main categories (`categories[].id` / `mainCategoryId`)

| id | label |
|----|--------|
| shoes | Shoes |
| belts | Belts |
| bags | Bags |
| wallets | Wallets |
| others | Others |

### Subcategories (`subCategoryId`)

| Main | ids |
|------|-----|
| shoes | `formal`, `casual`, `loafers`, `boots` |
| belts | `formal`, `casual`, `design` |
| bags | `laptop`, `handbag`, `premium`, `sling`, `cashier` |
| wallets | `two-fold`, `three-fold`, `card-holder` |
| others | `jewel-box`, `watch-box` |

### All 20 products (`id` + `sku`)

| id | sku |
|----|-----|
| oxford | OV-SH-01 |
| office | OV-SH-02 |
| loafers | OV-SH-03 |
| driving | OV-SH-04 |
| casual | OV-SH-05 |
| boat | OV-SH-06 |
| chelsea-boot | OV-SH-10 |
| belt-formal-classic | OV-BL-01 |
| belt-casual-web | OV-BL-02 |
| belt-design-plaque | OV-BL-03 |
| bag-laptop-slim | OV-BG-01 |
| bag-hand-tote | OV-BG-02 |
| bag-premium-weekend | OV-BG-03 |
| bag-sling-cross | OV-BG-04 |
| bag-cashier-messenger | OV-BG-05 |
| wallet-bifold | OV-WL-01 |
| wallet-trifold | OV-WL-02 |
| wallet-card-slim | OV-WL-03 |
| other-jewel-box | OV-OT-01 |
| other-watch-box | OV-OT-02 |

**Routes (examples):** `/catalogue/shoes/formal/oxford`, product key `OV-SH-01` or slug `oxford`.

---

## What is not in marketing APIs

- Per-product `imageUrl` / catalogue grid imagery (comes from **home** / **catalog** / **product** only).
- Generated PDF catalogue assets.

---

## HTTP errors (typical)

| Status | When |
|--------|------|
| 400 | Missing `brand`, `category`, or `product`/`sku` |
| 404 | Brand not published, unknown category/product |
| 405 | Old Strapi process without `/api/stats` route — restart CMS |

---

## Environment checklist (frontend)

```env
NEXT_PUBLIC_STRAPI_URL=http://localhost:1337
STRAPI_URL=http://localhost:1337
```

Production: point both at the public CMS/CDN origin with HTTPS.

---

## Suggested RTK Query endpoints (names only)

| Hook | POST path | Body |
|------|-----------|------|
| `useHomeQuery` | `/api/home` | `{ brand: 'oviron', page, pageSize }` |
| `useSiteQuery` | `/api/site` | `{ brand: 'oviron' }` |
| `useCatalogQuery` | `/api/catalog` | `{ brand: 'oviron', category, subCategory?, page?, pageSize? }` |
| `useProductQuery` | `/api/product` | `{ brand: 'oviron', sku }` or `{ product: id }` |
| `useStatsQuery` | `/api/stats` | `{ brand: 'oviron' }` |

**Home page:** one `useHomeQuery({ page: 1, pageSize: 8 })` → render `products` + `marketing` + `categories`.

**Root layout:** `useSiteQuery` with `revalidate` / long stale time.

---

*Source of truth: Strapi repo `CMS-Legacy` — `src/api/storefront/`, `docs/storefront-api.md`, seed data `data/seeds/oviron-catalog.json`.*
