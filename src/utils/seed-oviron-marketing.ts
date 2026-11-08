import fs from 'node:fs';
import path from 'node:path';

import type { Core } from '@strapi/strapi';

import { ensureMarketingSeedMedia } from './seed-marketing-media';

type SeedFile = {
  brandSlug: string;
  brandFields: Record<string, unknown>;
  siteSetting: Record<string, unknown>;
  homeMarketing: Record<string, unknown>;
};

type MediaLike = { id?: number; documentId?: string };

function loadSeedFile(): SeedFile {
  const filePath = path.join(process.cwd(), 'data', 'seeds', 'oviron-marketing-content.json');
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as SeedFile;
}

function mediaId(media: MediaLike | null | undefined): number | undefined {
  return media?.id;
}

function mergeSlideImages(
  seedSlides: Array<{ sortOrder?: number; imageAlt?: string }>,
  existingSlides: Array<{ sortOrder?: number; image?: MediaLike; imageAlt?: string }> | undefined,
  seedHeroIds: Record<number, number>
) {
  return seedSlides.map((seed) => {
    const existing = existingSlides?.find((s) => (s.sortOrder ?? 0) === (seed.sortOrder ?? 0));
    const order = seed.sortOrder ?? 0;
    const imageId = mediaId(existing?.image) ?? seedHeroIds[order];
    return {
      ...seed,
      ...(imageId != null ? { image: imageId } : {}),
    };
  });
}

function mergeGalleryImages(
  seedItems: Array<Record<string, unknown>>,
  existingItems: Array<{ key?: string; sortOrder?: number; image?: MediaLike }> | undefined
) {
  return seedItems.map((seed) => {
    const sortOrder = seed.sortOrder as number | undefined;
    const key = seed.key as string | undefined;
    const existing =
      existingItems?.find((i) => (key && i.key === key) || (sortOrder != null && i.sortOrder === sortOrder)) ??
      undefined;
    const imageId = mediaId(existing?.image);
    return {
      ...seed,
      ...(imageId != null ? { image: imageId } : {}),
    };
  });
}

function mergeBlockImage(
  seed: Record<string, unknown>,
  existing: { image?: MediaLike } | null | undefined,
  seedImageId?: number | null
) {
  const imageId = mediaId(existing?.image) ?? seedImageId ?? undefined;
  return {
    ...seed,
    ...(imageId != null ? { image: imageId } : {}),
  };
}

function mergeCampaignMedia(
  seed: Record<string, unknown>,
  existing: {
    video?: MediaLike;
    videoPoster?: MediaLike;
    fallbackImage?: MediaLike;
  } | null | undefined,
  posterId: number | null
) {
  const poster = mediaId(existing?.videoPoster) ?? posterId ?? undefined;
  const fallback = mediaId(existing?.fallbackImage) ?? posterId ?? undefined;
  return {
    ...seed,
    ...(mediaId(existing?.video) != null ? { video: mediaId(existing?.video) } : {}),
    ...(poster != null ? { videoPoster: poster } : {}),
    ...(fallback != null ? { fallbackImage: fallback } : {}),
  };
}

function mergeSiteMedia(
  seed: Record<string, unknown>,
  existing: Record<string, unknown> | null,
  seedIds: { logoFull: number | null; logoIcon: number | null; favicon: number | null }
) {
  const keys = ['logoFull', 'logoIcon', 'favicon', 'defaultShareImage'] as const;
  const seedByKey: Record<string, number | null | undefined> = {
    logoFull: seedIds.logoFull,
    logoIcon: seedIds.logoIcon,
    favicon: seedIds.favicon,
  };
  const merged = { ...seed };
  for (const key of keys) {
    const imageId =
      mediaId(existing?.[key] as MediaLike | undefined) ?? seedByKey[key] ?? undefined;
    if (imageId != null) {
      merged[key] = imageId;
    }
  }
  return merged;
}

async function findBrandDocumentId(strapi: Core.Strapi, slug: string): Promise<string | null> {
  const rows = await strapi.documents('api::brand.brand').findMany({
    filters: { slug: { $eq: slug } },
    status: 'published',
    limit: 1,
  });
  const row = rows[0] as { documentId?: string } | undefined;
  return row?.documentId ?? null;
}

type ExistingHome = {
  documentId: string;
  hero?: { slides?: Array<{ sortOrder?: number; image?: MediaLike }> };
  gallery?: { items?: Array<{ key?: string; sortOrder?: number; image?: MediaLike }> };
  approach?: { image?: MediaLike };
  privateLabel?: { image?: MediaLike };
  campaignBanner?: {
    video?: MediaLike;
    videoPoster?: MediaLike;
    fallbackImage?: MediaLike;
  };
};

type ExistingSite = Record<string, unknown> & { documentId: string };

export async function seedOvironMarketingContent(
  strapi: Core.Strapi,
  options: { force?: boolean } = {}
): Promise<void> {
  const seed = loadSeedFile();
  const brandDocumentId = await findBrandDocumentId(strapi, seed.brandSlug);

  if (!brandDocumentId) {
    strapi.log.warn(
      `[seed] Brand slug "${seed.brandSlug}" not found or not published — skip marketing seed. Create the brand in Admin first.`
    );
    return;
  }

  const [existingHomeRows, existingSiteRows] = await Promise.all([
    strapi.documents('api::home-marketing.home-marketing').findMany({
      filters: { brand: { documentId: { $eq: brandDocumentId } } },
      limit: 1,
      populate: {
        hero: { populate: { slides: { populate: { image: true } } } },
        gallery: { populate: { items: { populate: { image: true } } } },
        approach: { populate: { image: true } },
        privateLabel: { populate: { image: true } },
        campaignBanner: {
          populate: { video: true, videoPoster: true, fallbackImage: true },
        },
      },
    }),
    strapi.documents('api::site-setting.site-setting').findMany({
      filters: { brand: { documentId: { $eq: brandDocumentId } } },
      limit: 1,
      populate: {
        logoFull: true,
        logoIcon: true,
        favicon: true,
        defaultShareImage: true,
      },
    }),
  ]);

  const existingHome = (existingHomeRows[0] as ExistingHome | undefined) ?? null;
  const existingSite = (existingSiteRows[0] as ExistingSite | undefined) ?? null;

  const seedMedia = await ensureMarketingSeedMedia(strapi);

  await strapi.documents('api::brand.brand').update({
    documentId: brandDocumentId,
    data: seed.brandFields,
  });

  const homeMarketing = seed.homeMarketing as {
    hero?: { slides?: Array<{ sortOrder?: number; imageAlt?: string }> };
    gallery?: { items?: Array<Record<string, unknown>> };
    approach?: Record<string, unknown>;
    privateLabel?: Record<string, unknown>;
    campaignBanner?: Record<string, unknown>;
    [key: string]: unknown;
  };

  const homeData = {
    brand: brandDocumentId,
    footerBlurb: homeMarketing.footerBlurb,
    introSplash: homeMarketing.introSplash,
    hero: homeMarketing.hero
      ? {
          ...homeMarketing.hero,
          slides: mergeSlideImages(
            homeMarketing.hero.slides ?? [],
            existingHome?.hero?.slides,
            seedMedia.heroSlides
          ),
        }
      : undefined,
    campaignBanner: homeMarketing.campaignBanner
      ? mergeCampaignMedia(
          homeMarketing.campaignBanner,
          existingHome?.campaignBanner,
          seedMedia.campaignPoster
        )
      : undefined,
    gallery: homeMarketing.gallery
      ? {
          ...homeMarketing.gallery,
          items: mergeGalleryImages(
            homeMarketing.gallery.items ?? [],
            existingHome?.gallery?.items
          ),
        }
      : undefined,
    approach: homeMarketing.approach
      ? mergeBlockImage(homeMarketing.approach, existingHome?.approach, seedMedia.approachImage)
      : undefined,
    privateLabel: homeMarketing.privateLabel
      ? mergeBlockImage(
          homeMarketing.privateLabel,
          existingHome?.privateLabel,
          seedMedia.privateLabelImage
        )
      : undefined,
    faqItems: homeMarketing.faqItems,
    testimonialItems: homeMarketing.testimonialItems,
    buyerProcessIntro: homeMarketing.buyerProcessIntro,
    buyerProcessSteps: homeMarketing.buyerProcessSteps,
    qualityGradesIntro: homeMarketing.qualityGradesIntro,
    qualityGrades: homeMarketing.qualityGrades,
  };

  const siteData = {
    brand: brandDocumentId,
    ...mergeSiteMedia(seed.siteSetting, existingSite, {
      logoFull: seedMedia.logoFull,
      logoIcon: seedMedia.logoIcon,
      favicon: seedMedia.favicon,
    }),
  };

  // Strapi Input types are stricter than runtime accepts for nested component payloads.
  const homePayload = homeData as never;

  if (existingHome) {
    await strapi.documents('api::home-marketing.home-marketing').update({
      documentId: existingHome.documentId,
      data: homePayload,
      status: 'published',
    });
    strapi.log.info('[seed] Updated Home Marketing (Oviron) from JSON (media preserved).');
  } else {
    const created = await strapi.documents('api::home-marketing.home-marketing').create({
      data: homePayload,
      status: 'published',
    });
    strapi.log.info(`[seed] Created Home Marketing (Oviron) document ${(created as { documentId?: string }).documentId ?? ''}.`);
  }

  const sitePayload = siteData as never;

  if (existingSite) {
    await strapi.documents('api::site-setting.site-setting').update({
      documentId: existingSite.documentId,
      data: sitePayload,
      status: 'published',
    });
    strapi.log.info('[seed] Updated Site Settings (Oviron) from JSON (media preserved).');
  } else {
    const created = await strapi.documents('api::site-setting.site-setting').create({
      data: sitePayload,
      status: 'published',
    });
    strapi.log.info(`[seed] Created Site Settings (Oviron) document ${(created as { documentId?: string }).documentId ?? ''}.`);
  }
}
