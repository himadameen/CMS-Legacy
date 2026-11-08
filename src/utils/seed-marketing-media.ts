import fs from 'node:fs';
import path from 'node:path';

import type { Core } from '@strapi/strapi';

/** ~1200×800 neutral JPEG-style placeholder (minimal valid JPEG) */
const HERO_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCABkAGQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggKEkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigD//2Q==',
  'base64'
);

const FAVICON_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8s2zNAAAAGElEQVR42mNk+M9QzwAEjBIMDHIIAAD5AAH1Z8LrwgAAAABJRU5ErkJggg==',
  'base64'
);

export type SeedMediaKey =
  | 'HERO_1.webp'
  | 'HERO_2.webp'
  | 'HERO_3.webp'
  | 'campaign-poster.webp'
  | 'approach-section.webp'
  | 'private-label.webp'
  | 'oviron-logo-full.svg'
  | 'oviron-logo-icon.svg'
  | 'favicon.png';

type SeedAsset = {
  key: SeedMediaKey;
  mime: string;
  alternativeText: string;
  buffer?: Buffer;
  fileName?: string;
};

const ASSETS: SeedAsset[] = [
  {
    key: 'HERO_1.webp',
    mime: 'image/jpeg',
    alternativeText: 'Leather footwear sourcing showcase',
    buffer: HERO_JPEG,
  },
  {
    key: 'HERO_2.webp',
    mime: 'image/jpeg',
    alternativeText: 'Leather collection',
    buffer: HERO_JPEG,
  },
  {
    key: 'HERO_3.webp',
    mime: 'image/jpeg',
    alternativeText: 'Editorial footwear',
    buffer: HERO_JPEG,
  },
  {
    key: 'campaign-poster.webp',
    mime: 'image/jpeg',
    alternativeText: 'Campaign poster',
    buffer: HERO_JPEG,
  },
  {
    key: 'approach-section.webp',
    mime: 'image/jpeg',
    alternativeText: 'Formal leather footwear — illustrative',
    buffer: HERO_JPEG,
  },
  {
    key: 'private-label.webp',
    mime: 'image/jpeg',
    alternativeText: 'Private-label footwear',
    buffer: HERO_JPEG,
  },
  {
    key: 'oviron-logo-full.svg',
    mime: 'image/svg+xml',
    alternativeText: 'Oviron — Global Trade, Import, Export',
    fileName: 'oviron-logo-full.svg',
  },
  {
    key: 'oviron-logo-icon.svg',
    mime: 'image/svg+xml',
    alternativeText: 'Oviron emblem',
    fileName: 'oviron-logo-icon.svg',
  },
  {
    key: 'favicon.png',
    mime: 'image/png',
    alternativeText: 'Oviron',
    buffer: FAVICON_PNG,
  },
];

const mediaDir = () => path.join(process.cwd(), 'data', 'seeds', 'media');

const idCache = new Map<SeedMediaKey, number>();

async function findUploadedByName(strapi: Core.Strapi, name: string): Promise<number | null> {
  const rows = (await strapi.db.query('plugin::upload.file').findMany({
    where: { name },
    limit: 1,
  })) as Array<{ id: number }>;
  return rows[0]?.id ?? null;
}

function resolveBuffer(asset: SeedAsset): { filepath: string; size: number } {
  const dir = mediaDir();
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.resolve(dir, asset.key);
  if (asset.buffer) {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, asset.buffer);
    }
  } else if (asset.fileName) {
    const src = path.resolve(dir, asset.fileName);
    if (!fs.existsSync(src) && asset.buffer) {
      fs.writeFileSync(src, asset.buffer);
    }
  }
  if (!fs.existsSync(filePath) && asset.fileName) {
    const src = path.resolve(dir, asset.fileName);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, filePath);
    }
  }
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing seed media file: ${filePath}`);
  }
  const stat = fs.statSync(filePath);
  return { filepath: filePath, size: stat.size };
}

async function uploadAsset(strapi: Core.Strapi, asset: SeedAsset): Promise<number | null> {
  const cached = idCache.get(asset.key);
  if (cached != null) {
    return cached;
  }

  const existing = await findUploadedByName(strapi, asset.key);
  if (existing != null) {
    idCache.set(asset.key, existing);
    return existing;
  }

  try {
    const { filepath, size } = resolveBuffer(asset);
    const uploadService = strapi.plugin('upload').service('upload') as {
      upload: (input: {
        data: Record<string, unknown>;
        files: { filepath: string; originalFilename: string; mimetype: string; size: number };
      }) => Promise<Array<{ id: number }>>;
    };

    const fileDescriptor = {
      filepath,
      originalFilename: asset.key,
      mimetype: asset.mime,
      size,
    };

    const uploaded = await uploadService.upload({
      data: {
        fileInfo: {
          name: asset.key,
          alternativeText: asset.alternativeText,
        },
      },
      files: fileDescriptor,
    });

    const id = uploaded?.[0]?.id;
    if (id != null) {
      idCache.set(asset.key, id);
      return id;
    }
  } catch (err) {
    strapi.log.warn(`[seed] Upload failed for ${asset.key}`, err);
  }

  return null;
}

export type MarketingSeedMediaIds = {
  heroSlides: Record<number, number>;
  campaignPoster: number | null;
  campaignFallback: number | null;
  approachImage: number | null;
  privateLabelImage: number | null;
  logoFull: number | null;
  logoIcon: number | null;
  favicon: number | null;
};

export async function ensureMarketingSeedMedia(strapi: Core.Strapi): Promise<MarketingSeedMediaIds> {
  const ids: MarketingSeedMediaIds = {
    heroSlides: {},
    campaignPoster: null,
    campaignFallback: null,
    approachImage: null,
    privateLabelImage: null,
    logoFull: null,
    logoIcon: null,
    favicon: null,
  };

  const h1 = await uploadAsset(strapi, ASSETS[0]);
  const h2 = await uploadAsset(strapi, ASSETS[1]);
  const h3 = await uploadAsset(strapi, ASSETS[2]);
  if (h1 != null) ids.heroSlides[1] = h1;
  if (h2 != null) ids.heroSlides[2] = h2;
  if (h3 != null) ids.heroSlides[3] = h3;

  const poster = await uploadAsset(strapi, ASSETS[3]);
  ids.campaignPoster = poster;
  ids.campaignFallback = poster;

  ids.approachImage = await uploadAsset(strapi, ASSETS[4]);
  ids.privateLabelImage = await uploadAsset(strapi, ASSETS[5]);
  ids.logoFull = await uploadAsset(strapi, ASSETS[6]);
  ids.logoIcon = await uploadAsset(strapi, ASSETS[7]);
  ids.favicon = await uploadAsset(strapi, ASSETS[8]);

  return ids;
}

export async function getMarketingMediaId(
  strapi: Core.Strapi,
  key: SeedMediaKey
): Promise<number | null> {
  const asset = ASSETS.find((a) => a.key === key);
  if (!asset) {
    return null;
  }
  return uploadAsset(strapi, asset);
}
