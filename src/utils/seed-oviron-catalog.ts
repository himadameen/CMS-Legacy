import fs from 'node:fs';
import path from 'node:path';

import type { Core } from '@strapi/strapi';

import { getSeedPlaceholderImageId } from './seed-upload-placeholder';

type SizeMatrix = { eu?: string; uk?: string; us?: string };

type SpecsBlock = {
  typicalUse?: string;
  upperMaterial?: string;
  lining?: string;
  soleType?: string;
  construction?: string;
  colorRuns?: string;
  gradeOptions?: string;
  privateLabel?: string;
  packaging?: string;
  Sizes?: SizeMatrix;
};

type CatalogSeed = {
  brandSlug: string;
  brand: Record<string, unknown>;
  mainCategories: Array<{
    id: string;
    label: string;
    subtitle?: string;
    sortOrder: number;
  }>;
  subCategories: Array<{
    mainId: string;
    id: string;
    label: string;
    description?: string;
    sortOrder: number;
  }>;
  categoryDefaults: Record<string, SpecsBlock>;
  products: Array<{
    id: string;
    sku: string;
    name: string;
    description: string;
    mainCategoryId: string;
    subCategoryId: string;
    subCategoryLabel: string;
    imageAlt: string;
    sortOrder: number;
    homeSort?: number;
    specs?: SpecsBlock;
    productTags?: string[];
  }>;
};

function loadCatalogSeed(): CatalogSeed {
  const filePath = path.join(process.cwd(), 'data', 'seeds', 'oviron-catalog.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as CatalogSeed;
}

function mergeSpecs(defaults: SpecsBlock, overrides?: SpecsBlock): SpecsBlock {
  const merged: SpecsBlock = { ...defaults, ...(overrides ?? {}) };
  if (defaults.Sizes || overrides?.Sizes) {
    merged.Sizes = { ...defaults.Sizes, ...overrides?.Sizes };
  }
  return merged;
}

function subUid(mainId: string, subId: string): string {
  return `${mainId}-${subId}`;
}

async function findBrandBySlug(strapi: Core.Strapi, slug: string) {
  const rows = await strapi.documents('api::brand.brand').findMany({
    filters: { slug: { $eq: slug } },
    limit: 1,
  });
  return rows[0] as { documentId: string } | undefined;
}

export async function seedOvironCatalogContent(
  strapi: Core.Strapi,
  options: { force?: boolean } = {}
): Promise<void> {
  const seed = loadCatalogSeed();
  const force = options.force === true;

  let brand = await findBrandBySlug(strapi, seed.brandSlug);
  if (!brand) {
    const created = await strapi.documents('api::brand.brand').create({
      data: { ...seed.brand, slug: seed.brandSlug } as never,
      status: 'published',
    });
    brand = created as { documentId: string };
    strapi.log.info('[seed] Created brand Oviron.');
  } else {
    await strapi.documents('api::brand.brand').update({
      documentId: brand.documentId,
      data: seed.brand as never,
      status: 'published',
    });
  }

  const brandDocumentId = brand!.documentId;

  const mainIdBySlug = new Map<string, string>();

  for (const main of seed.mainCategories) {
    const existing = await strapi.documents('api::main-category.main-category').findMany({
      filters: {
        brand: { documentId: { $eq: brandDocumentId } },
        slug: { $eq: main.id },
      },
      limit: 1,
    });
    const row = existing[0] as { documentId: string } | undefined;

    const data = {
      label: main.label,
      slug: main.id,
      subtitle: main.subtitle,
      sortOrder: main.sortOrder,
      brand: brandDocumentId,
    };

    if (row) {
      await strapi.documents('api::main-category.main-category').update({
        documentId: row.documentId,
        data: data as never,
        status: 'published',
      });
      mainIdBySlug.set(main.id, row.documentId);
    } else {
      const created = await strapi.documents('api::main-category.main-category').create({
        data: data as never,
        status: 'published',
      });
      mainIdBySlug.set(main.id, (created as { documentId: string }).documentId);
    }
  }

  const subKeyToDocumentId = new Map<string, string>();

  for (const sub of seed.subCategories) {
    const mainDocumentId = mainIdBySlug.get(sub.mainId);
    if (!mainDocumentId) {
      continue;
    }

    const strapiSlug = subUid(sub.mainId, sub.id);
    const existing = await strapi.documents('api::sub-category.sub-category').findMany({
      filters: { slug: { $eq: strapiSlug } },
      limit: 1,
    });
    const row = existing[0] as { documentId: string } | undefined;

    const data = {
      label: sub.label,
      slug: strapiSlug,
      catalogId: sub.id,
      ...(sub.description ? { description: sub.description } : {}),
      sortOrder: sub.sortOrder,
      main_category: mainDocumentId,
    };

    if (row) {
      await strapi.documents('api::sub-category.sub-category').update({
        documentId: row.documentId,
        data: data as never,
        status: 'published',
      });
      subKeyToDocumentId.set(`${sub.mainId}:${sub.id}`, row.documentId);
    } else {
      const created = await strapi.documents('api::sub-category.sub-category').create({
        data: data as never,
        status: 'published',
      });
      subKeyToDocumentId.set(`${sub.mainId}:${sub.id}`, (created as { documentId: string }).documentId);
    }
  }

  const placeholderId = await getSeedPlaceholderImageId(strapi);

  for (const product of seed.products) {
    const subDocumentId = subKeyToDocumentId.get(
      `${product.mainCategoryId}:${product.subCategoryId}`
    );
    if (!subDocumentId) {
      strapi.log.warn(`[seed] Missing subcategory for SKU ${product.sku}`);
      continue;
    }

    const defaults = seed.categoryDefaults[product.mainCategoryId] ?? {};
    const specs = mergeSpecs(defaults, product.specs);

    const existing = await strapi.documents('api::product.product').findMany({
      filters: { sku: { $eq: product.sku } },
      populate: { primaryImage: true, gallery: true },
      limit: 1,
    });
    const row = existing[0] as
      | { documentId: string; primaryImage?: { id?: number }; gallery?: { id?: number }[] }
      | undefined;

    const primaryImage = row?.primaryImage?.id ?? placeholderId ?? undefined;

    const data: Record<string, unknown> = {
      name: product.name,
      sku: product.sku,
      slug: product.id,
      description: product.description,
      imageAlt: product.imageAlt,
      sortOrder: product.sortOrder,
      ...(product.homeSort != null
        ? { featuredOnHome: product.homeSort <= 8, homeSort: product.homeSort }
        : {}),
      isActive: true,
      sub_category: subDocumentId,
      specs,
      ...(product.productTags?.length ? { productTags: product.productTags } : {}),
    };

    if (primaryImage != null) {
      data.primaryImage = primaryImage;
    }

    if (row) {
      const updateData = {
        ...data,
        primaryImage: row.primaryImage?.id ?? primaryImage,
        ...(row.gallery?.length ? { gallery: row.gallery.map((f) => f.id).filter(Boolean) } : {}),
      };
      await strapi.documents('api::product.product').update({
        documentId: row.documentId,
        data: updateData as never,
        status: 'published',
      });
    } else {
      await strapi.documents('api::product.product').create({
        data: data as never,
        status: 'published',
      });
    }
  }

  strapi.log.info(
    '[seed] Oviron catalog seeded (5 mains, 18 subs, 20 SKUs). Replace placeholder product images with 1200×1200 shots in Admin.'
  );
}
