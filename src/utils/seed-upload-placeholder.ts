import fs from 'node:fs';
import path from 'node:path';

import type { Core } from '@strapi/strapi';

const PLACEHOLDER_NAME = 'oviron-seed-placeholder.png';

/** 1×1 PNG for required product primaryImage until real 1200×1200 assets are uploaded. */
const PLACEHOLDER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

let cachedFileId: number | null = null;

export async function getSeedPlaceholderImageId(strapi: Core.Strapi): Promise<number | null> {
  if (cachedFileId != null) {
    return cachedFileId;
  }

  try {
    const existing = (await strapi.db.query('plugin::upload.file').findMany({
      where: { name: PLACEHOLDER_NAME },
      limit: 1,
    })) as Array<{ id: number }>;

    if (existing[0]?.id != null) {
      cachedFileId = existing[0].id;
      return cachedFileId;
    }

    const dir = path.join(process.cwd(), 'data', 'seeds');
    fs.mkdirSync(dir, { recursive: true });
    const filePath = path.resolve(dir, PLACEHOLDER_NAME);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, PLACEHOLDER_PNG);
    }

    const stat = fs.statSync(filePath);
    const uploadService = strapi.plugin('upload').service('upload') as {
      upload: (input: {
        data: Record<string, unknown>;
        files: File | { filepath: string; originalFilename: string; mimetype: string; size: number };
      }) => Promise<Array<{ id: number }>>;
    };

    const fileDescriptor = {
      filepath: filePath,
      originalFilename: PLACEHOLDER_NAME,
      mimetype: 'image/png',
      size: stat.size,
    };

    let uploaded: Array<{ id: number }> | undefined;
    try {
      uploaded = await uploadService.upload({
        data: {
          fileInfo: {
            name: PLACEHOLDER_NAME,
            alternativeText: 'Replace with 1200×1200 product photo',
          },
        },
        files: fileDescriptor,
      });
    } catch {
      uploaded = await uploadService.upload({
        data: {},
        files: fileDescriptor,
      });
    }

    const id = uploaded?.[0]?.id;
    if (id != null) {
      cachedFileId = id;
      return id;
    }
  } catch (err) {
    strapi.log.warn('[seed] Could not create placeholder upload', err);
  }

  return null;
}
