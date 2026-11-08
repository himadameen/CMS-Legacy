import type { Core } from '@strapi/strapi';

import {
  GALLERY_ITEM_CAP,
  mapMediaRef,
  mapVideoRef,
  sortBySortOrder,
  type StrapiMediaRef,
} from './marketing-media';
import { mapBrandPublic, type BrandRow } from './storefront';

type LinkCmp = { label?: string; href?: string };
type LabeledSortCmp = { label?: string; text?: string; sortOrder?: number | null };

type HeroSlideCmp = {
  sortOrder?: number | null;
  image?: { url?: string; width?: number; height?: number; mime?: string; formats?: unknown };
  imageAlt?: string;
};

type HeroCmp = {
  eyebrow?: string;
  title?: string;
  titleAccent?: string;
  copy?: string;
  slideIntervalMs?: number | null;
  highlights?: LabeledSortCmp[];
  ctaPrimary?: LinkCmp;
  ctaSecondary?: LinkCmp;
  slides?: HeroSlideCmp[];
};

type IntroSplashCmp = {
  enabled?: boolean;
  pre?: string;
  title?: string;
  tagline?: string;
  durationMs?: number | null;
};

type CampaignBannerCmp = {
  enabled?: boolean;
  eyebrow?: string;
  title?: string;
  hint?: string;
  ariaLabel?: string;
  video?: { url?: string; mime?: string };
  videoPoster?: { url?: string; width?: number; height?: number; mime?: string; formats?: unknown };
  videoPosterAlt?: string;
  fallbackImage?: { url?: string; width?: number; height?: number; mime?: string; formats?: unknown };
  fallbackImageAlt?: string;
};

type GalleryItemCmp = {
  key?: string;
  title?: string;
  sortOrder?: number | null;
  span?: string;
  image?: { url?: string; width?: number; height?: number; mime?: string; formats?: unknown };
  imageAlt?: string;
};

type GallerySectionCmp = {
  sectionTitle?: string;
  sectionSubtitle?: string;
  items?: GalleryItemCmp[];
};

type NumberedStepCmp = {
  stepKey?: string;
  title?: string;
  copy?: string;
  sortOrder?: number | null;
};

type SectionIntroCmp = {
  eyebrow?: string;
  title?: string;
  lead?: string;
  disclaimer?: string;
};

type ContentBlockCmp = {
  eyebrow?: string;
  title?: string;
  lead?: string;
  body?: string;
  steps?: NumberedStepCmp[];
  bullets?: LabeledSortCmp[];
  image?: { url?: string; width?: number; height?: number; mime?: string; formats?: unknown };
  imageAlt?: string;
  ctaPrimary?: LinkCmp;
};

type FaqItemCmp = {
  key?: string;
  question?: string;
  answer?: string;
  sortOrder?: number | null;
};

type TestimonialCmp = {
  key?: string;
  audience?: string;
  quote?: string;
  attribution?: string;
  rating?: number | null;
  tags?: string;
  verified?: boolean;
  sortOrder?: number | null;
};

type ProcessStepCmp = {
  key?: string;
  title?: string;
  copy?: string;
  sortOrder?: number | null;
};

type QualityGradeCmp = {
  key?: string;
  label?: string;
  copy?: string;
  sortOrder?: number | null;
};

export type HomeMarketingRow = {
  documentId: string;
  updatedAt?: string;
  publishedAt?: string | null;
  footerBlurb?: string;
  introSplash?: IntroSplashCmp;
  hero?: HeroCmp;
  campaignBanner?: CampaignBannerCmp;
  gallery?: GallerySectionCmp;
  approach?: ContentBlockCmp;
  privateLabel?: ContentBlockCmp;
  faqItems?: FaqItemCmp[];
  testimonialItems?: TestimonialCmp[];
  buyerProcessIntro?: SectionIntroCmp;
  buyerProcessSteps?: ProcessStepCmp[];
  qualityGradesIntro?: SectionIntroCmp;
  qualityGrades?: QualityGradeCmp[];
};

export type SiteSettingRow = {
  documentId: string;
  updatedAt?: string;
  publishedAt?: string | null;
  seoDescription?: string;
  publicTagline?: string;
  publicLegalName?: string;
  publicLogoTagline?: string;
  logoFull?: { url?: string; width?: number; height?: number; mime?: string; formats?: unknown };
  logoFullAlt?: string;
  logoIcon?: { url?: string; width?: number; height?: number; mime?: string; formats?: unknown };
  logoIconAlt?: string;
  favicon?: { url?: string; width?: number; height?: number; mime?: string; formats?: unknown };
  faviconAlt?: string;
  defaultShareImage?: { url?: string; width?: number; height?: number; mime?: string; formats?: unknown };
  defaultShareImageAlt?: string;
  ogTitle?: string;
  ogDescription?: string;
  whatsappNumber?: string;
  businessEmail?: string;
  linkedInUrl?: string;
  announcementEnabled?: boolean;
  announcementItems?: LabeledSortCmp[];
};

export const homeMarketingPopulate = {
  introSplash: true,
  hero: {
    populate: {
      highlights: true,
      ctaPrimary: true,
      ctaSecondary: true,
      slides: { populate: { image: true } },
    },
  },
  campaignBanner: {
    populate: {
      video: true,
      videoPoster: true,
      fallbackImage: true,
    },
  },
  gallery: {
    populate: {
      items: { populate: { image: true } },
    },
  },
  approach: { populate: { bullets: true, steps: true, image: true, ctaPrimary: true } },
  privateLabel: { populate: { bullets: true, steps: true, image: true, ctaPrimary: true } },
  buyerProcessIntro: true,
  qualityGradesIntro: true,
  faqItems: true,
  testimonialItems: true,
  buyerProcessSteps: true,
  qualityGrades: true,
} as Record<string, unknown>;

export const siteSettingPopulate = {
  logoFull: true,
  logoIcon: true,
  favicon: true,
  defaultShareImage: true,
  announcementItems: true,
} as Record<string, unknown>;

function mapLink(link?: LinkCmp | null) {
  if (!link?.label && !link?.href) {
    return undefined;
  }
  return {
    label: link.label ?? '',
    href: link.href ?? '',
  };
}

function mapLabeledItems(items: LabeledSortCmp[] | undefined, field: 'label' | 'text') {
  if (!items?.length) {
    return undefined;
  }
  const sorted = sortBySortOrder(items);
  const mapped = sorted
    .map((item) => {
      const label = field === 'label' ? item.label : item.text;
      if (!label) {
        return null;
      }
      return {
        ...(field === 'label' ? { label } : { text: label }),
        sortOrder: item.sortOrder ?? 0,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  return mapped.length > 0 ? mapped : undefined;
}

function mapNumberedSteps(steps: NumberedStepCmp[] | undefined) {
  if (!steps?.length) {
    return undefined;
  }
  const mapped = sortBySortOrder(steps)
    .map((step, index) => {
      if (!step.title && !step.copy) {
        return null;
      }
      const n =
        step.stepKey?.trim() ||
        String(step.sortOrder ?? index + 1).padStart(2, '0');
      return {
        n,
        ...(step.title ? { title: step.title } : {}),
        ...(step.copy ? { copy: step.copy } : {}),
        sortOrder: step.sortOrder ?? index + 1,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  return mapped.length > 0 ? mapped : undefined;
}

function mapLabeledPoints(items: LabeledSortCmp[] | undefined) {
  if (!items?.length) {
    return undefined;
  }
  const mapped = sortBySortOrder(items)
    .map((item) => {
      const label = item.label?.trim();
      if (!label) {
        return null;
      }
      const text = item.text?.trim();
      return {
        label,
        ...(text ? { text } : {}),
        sortOrder: item.sortOrder ?? 0,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  return mapped.length > 0 ? mapped : undefined;
}

function mapApproachBlock(strapi: Core.Strapi, block?: ContentBlockCmp | null) {
  if (!block) {
    return undefined;
  }
  const image = mapMediaRef(strapi, block.image, block.imageAlt ?? '');
  const steps = mapNumberedSteps(block.steps);
  const lead = block.lead?.trim() || block.body?.trim();
  if (!block.eyebrow && !block.title && !lead && !image && !steps) {
    return undefined;
  }
  return {
    ...(block.eyebrow ? { eyebrow: block.eyebrow } : {}),
    ...(block.title ? { title: block.title } : {}),
    ...(lead ? { lead } : {}),
    ...(steps ? { steps } : {}),
    ...(image ? { image } : {}),
  };
}

function mapPrivateLabelBlock(strapi: Core.Strapi, block?: ContentBlockCmp | null) {
  if (!block) {
    return undefined;
  }
  const image = mapMediaRef(strapi, block.image, block.imageAlt ?? '');
  const points = mapLabeledPoints(block.bullets);
  const lead = block.lead?.trim() || block.body?.trim();
  const ctaPrimary = mapLink(block.ctaPrimary);
  if (!block.eyebrow && !block.title && !lead && !image && !points && !ctaPrimary) {
    return undefined;
  }
  return {
    ...(block.eyebrow ? { eyebrow: block.eyebrow } : {}),
    ...(block.title ? { title: block.title } : {}),
    ...(lead ? { lead } : {}),
    ...(points ? { points } : {}),
    ...(image ? { image } : {}),
    ...(ctaPrimary ? { ctaPrimary } : {}),
  };
}

function splitTags(raw?: string | null): string[] | undefined {
  if (!raw?.trim()) {
    return undefined;
  }
  const tags = raw
    .split(/[,;\n]/)
    .map((t) => t.trim())
    .filter(Boolean);
  return tags.length > 0 ? tags : undefined;
}

export function marketingVersion(row: { updatedAt?: string; publishedAt?: string | null } | null): string {
  if (row?.updatedAt) {
    return row.updatedAt;
  }
  if (row?.publishedAt) {
    return row.publishedAt;
  }
  return new Date().toISOString();
}

export function assembleMarketingPayload(strapi: Core.Strapi, row: HomeMarketingRow | null) {
  const version = marketingVersion(row);

  if (!row) {
    return { version };
  }

  const hero = row.hero;
  const heroSlides = sortBySortOrder(hero?.slides ?? [])
    .map((slide) => {
      const image = mapMediaRef(strapi, slide.image, slide.imageAlt ?? '');
      if (!image) {
        return null;
      }
      return {
        sortOrder: slide.sortOrder ?? 0,
        image,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const heroBlock =
    hero &&
    (hero.eyebrow ||
      hero.title ||
      hero.copy ||
      heroSlides.length > 0 ||
      hero.highlights?.length ||
      hero.ctaPrimary ||
      hero.ctaSecondary)
      ? {
          ...(hero.eyebrow ? { eyebrow: hero.eyebrow } : {}),
          ...(hero.title ? { title: hero.title } : {}),
          ...(hero.titleAccent ? { titleAccent: hero.titleAccent } : {}),
          ...(hero.copy ? { copy: hero.copy } : {}),
          ...(mapLabeledItems(hero.highlights, 'label')
            ? { highlights: mapLabeledItems(hero.highlights, 'label') }
            : {}),
          ...(mapLink(hero.ctaPrimary) ? { ctaPrimary: mapLink(hero.ctaPrimary) } : {}),
          ...(mapLink(hero.ctaSecondary) ? { ctaSecondary: mapLink(hero.ctaSecondary) } : {}),
          ...(heroSlides.length > 0 ? { slides: heroSlides } : {}),
          ...(hero.slideIntervalMs != null ? { slideIntervalMs: hero.slideIntervalMs } : {}),
        }
      : undefined;

  const splash = row.introSplash;
  const introSplash =
    splash &&
    (splash.enabled ||
      splash.pre ||
      splash.title ||
      splash.tagline ||
      splash.durationMs != null)
      ? {
          enabled: splash.enabled ?? false,
          ...(splash.pre ? { pre: splash.pre } : {}),
          ...(splash.title ? { title: splash.title } : {}),
          ...(splash.tagline ? { tagline: splash.tagline } : {}),
          ...(splash.durationMs != null ? { durationMs: splash.durationMs } : {}),
        }
      : undefined;

  const banner = row.campaignBanner;
  let campaignBanner: Record<string, unknown> | undefined;
  if (banner?.enabled !== false && banner) {
    const video = mapVideoRef(
      strapi,
      banner.video,
      banner.videoPoster,
      banner.videoPosterAlt ?? ''
    );
    const fallbackImage = mapMediaRef(
      strapi,
      banner.fallbackImage,
      banner.fallbackImageAlt ?? ''
    );
    if (video || fallbackImage || banner.enabled) {
      campaignBanner = {
        enabled: banner.enabled ?? true,
        ...(banner.eyebrow ? { eyebrow: banner.eyebrow } : {}),
        ...(banner.title ? { title: banner.title } : {}),
        ...(banner.hint ? { hint: banner.hint } : {}),
        ...(banner.ariaLabel ? { ariaLabel: banner.ariaLabel } : {}),
        ...(video ? { video } : {}),
        ...(fallbackImage ? { fallbackImage } : {}),
      };
    }
  }

  const gallerySection = row.gallery;
  const galleryItems = sortBySortOrder(gallerySection?.items ?? [])
    .slice(0, GALLERY_ITEM_CAP)
    .map((item, index) => {
      const image = mapMediaRef(strapi, item.image, item.imageAlt ?? '');
      const id = item.key?.trim() || `g${index + 1}`;
      if (!item.title && !image) {
        return null;
      }
      return {
        id,
        ...(item.title ? { title: item.title } : {}),
        sortOrder: item.sortOrder ?? index + 1,
        span: item.span ?? 'normal',
        ...(image ? { image } : {}),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const gallery =
    gallerySection && (gallerySection.sectionTitle || galleryItems.length > 0)
      ? {
          ...(gallerySection.sectionTitle ? { sectionTitle: gallerySection.sectionTitle } : {}),
          ...(gallerySection.sectionSubtitle
            ? { sectionSubtitle: gallerySection.sectionSubtitle }
            : {}),
          ...(galleryItems.length > 0 ? { items: galleryItems } : {}),
        }
      : undefined;

  const faqItems = sortBySortOrder(row.faqItems ?? [])
    .map((item, index) => {
      if (!item.question) {
        return null;
      }
      return {
        id: item.key?.trim() || `q${index + 1}`,
        question: item.question,
        answer: item.answer ?? '',
        sortOrder: item.sortOrder ?? index + 1,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const testimonials = sortBySortOrder(row.testimonialItems ?? [])
    .map((item, index) => {
      if (!item.quote) {
        return null;
      }
      const tags = splitTags(item.tags);
      return {
        id: item.key?.trim() || `c${index + 1}`,
        ...(item.audience ? { audience: item.audience } : {}),
        quote: item.quote,
        ...(item.attribution ? { attribution: item.attribution } : {}),
        ...(item.rating != null ? { rating: item.rating } : {}),
        ...(tags ? { tags } : {}),
        verified: item.verified ?? false,
        sortOrder: item.sortOrder ?? index + 1,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const buyerProcessSteps = sortBySortOrder(row.buyerProcessSteps ?? [])
    .map((step, index) => {
      if (!step.title && !step.copy) {
        return null;
      }
      return {
        id: step.key?.trim() || `s${index + 1}`,
        ...(step.title ? { title: step.title } : {}),
        ...(step.copy ? { copy: step.copy } : {}),
        sortOrder: step.sortOrder ?? index + 1,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const qualityGrades = sortBySortOrder(row.qualityGrades ?? [])
    .map((grade, index) => {
      if (!grade.label) {
        return null;
      }
      return {
        id: grade.key?.trim() || grade.label.toLowerCase().replace(/\s+/g, '-'),
        label: grade.label,
        ...(grade.copy ? { copy: grade.copy } : {}),
        sortOrder: grade.sortOrder ?? index + 1,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const buyerIntro = row.buyerProcessIntro;
  const buyerProcess =
    buyerIntro || buyerProcessSteps.length > 0
      ? {
          ...(buyerIntro?.eyebrow ? { eyebrow: buyerIntro.eyebrow } : {}),
          ...(buyerIntro?.title ? { title: buyerIntro.title } : {}),
          ...(buyerIntro?.lead ? { lead: buyerIntro.lead } : {}),
          ...(buyerProcessSteps.length > 0 ? { steps: buyerProcessSteps } : {}),
        }
      : undefined;

  const gradesIntro = row.qualityGradesIntro;
  const qualityGradesBlock =
    gradesIntro || qualityGrades.length > 0
      ? {
          ...(gradesIntro?.eyebrow ? { eyebrow: gradesIntro.eyebrow } : {}),
          ...(gradesIntro?.title ? { title: gradesIntro.title } : {}),
          ...(gradesIntro?.lead ? { lead: gradesIntro.lead } : {}),
          ...(gradesIntro?.disclaimer ? { disclaimer: gradesIntro.disclaimer } : {}),
          ...(qualityGrades.length > 0 ? { grades: qualityGrades } : {}),
        }
      : undefined;

  const approachBlock = mapApproachBlock(strapi, row.approach);
  const privateLabelBlock = mapPrivateLabelBlock(strapi, row.privateLabel);

  return {
    version,
    ...(introSplash ? { introSplash } : {}),
    ...(heroBlock ? { hero: heroBlock } : {}),
    ...(campaignBanner ? { campaignBanner } : {}),
    ...(gallery ? { gallery } : {}),
    ...(approachBlock ? { approach: approachBlock } : {}),
    ...(privateLabelBlock ? { privateLabel: privateLabelBlock } : {}),
    ...(faqItems.length > 0 ? { faq: { items: faqItems } } : {}),
    ...(testimonials.length > 0 ? { testimonials: { items: testimonials } } : {}),
    ...(buyerProcess ? { buyerProcess } : {}),
    ...(qualityGradesBlock ? { qualityGrades: qualityGradesBlock } : {}),
    ...(row.footerBlurb ? { footerBlurb: row.footerBlurb } : {}),
  };
}

export async function findPublishedHomeMarketing(
  strapi: Core.Strapi,
  brandDocumentId: string
): Promise<HomeMarketingRow | null> {
  const rows = await strapi.documents('api::home-marketing.home-marketing').findMany({
    filters: { brand: { documentId: { $eq: brandDocumentId } } },
    status: 'published',
    limit: 1,
    populate: homeMarketingPopulate,
  });
  return (rows[0] as HomeMarketingRow) ?? null;
}

export async function findPublishedSiteSetting(
  strapi: Core.Strapi,
  brandDocumentId: string
): Promise<SiteSettingRow | null> {
  const rows = await strapi.documents('api::site-setting.site-setting').findMany({
    filters: { brand: { documentId: { $eq: brandDocumentId } } },
    status: 'published',
    limit: 1,
    populate: siteSettingPopulate,
  });
  return (rows[0] as SiteSettingRow) ?? null;
}

function mapAsset(
  strapi: Core.Strapi,
  file: SiteSettingRow['logoFull'],
  alt?: string
): StrapiMediaRef | undefined {
  return mapMediaRef(strapi, file, alt ?? '');
}

export function assembleSitePayload(
  strapi: Core.Strapi,
  brand: BrandRow,
  settings: SiteSettingRow | null
) {
  const brandPublic = mapBrandPublic(brand);

  const assets: Record<string, StrapiMediaRef> = {};
  const logoFull = mapAsset(strapi, settings?.logoFull, settings?.logoFullAlt);
  const logoIcon = mapAsset(strapi, settings?.logoIcon, settings?.logoIconAlt);
  const favicon = mapAsset(strapi, settings?.favicon, settings?.faviconAlt);
  const defaultShareImage = mapAsset(
    strapi,
    settings?.defaultShareImage,
    settings?.defaultShareImageAlt
  );
  if (logoFull) assets.logoFull = logoFull;
  if (logoIcon) assets.logoIcon = logoIcon;
  if (favicon) assets.favicon = favicon;
  if (defaultShareImage) assets.defaultShareImage = defaultShareImage;

  const announcementItems = mapLabeledItems(settings?.announcementItems, 'label');

  return {
    site: {
      version: settings ? marketingVersion(settings) : new Date().toISOString(),
      brand: {
        slug: brandPublic.slug,
        name: brandPublic.name,
        legalName: settings?.publicLegalName?.trim() || brandPublic.legalName || brandPublic.name,
        logoTagline:
          settings?.publicLogoTagline?.trim() || brandPublic.logoTagline || '',
        tagline: settings?.publicTagline?.trim() || brandPublic.tagline || '',
        ...(brandPublic.aboutBrand ? { aboutBrand: brandPublic.aboutBrand } : {}),
        ...(brandPublic.skuPrefix ? { skuPrefix: brandPublic.skuPrefix } : {}),
        description:
          settings?.seoDescription?.trim() ||
          brandPublic.aboutBrand ||
          '',
      },
      ...(Object.keys(assets).length > 0 ? { assets } : {}),
      shareDefaults: {
        ogTitle: settings?.ogTitle?.trim() ?? '',
        ogDescription: settings?.ogDescription?.trim() ?? '',
      },
      contact: {
        whatsappNumber: settings?.whatsappNumber?.trim() ?? '',
        businessEmail: settings?.businessEmail?.trim() ?? '',
        linkedInUrl: settings?.linkedInUrl?.trim() ?? '',
      },
      announcement: {
        enabled: settings?.announcementEnabled ?? false,
        ...(announcementItems ? { items: announcementItems } : {}),
      },
    },
  };
}
