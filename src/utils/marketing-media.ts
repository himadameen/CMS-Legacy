import type { Core } from '@strapi/strapi';

import { absoluteMediaUrl } from './storefront';

export type StrapiMediaRef = {
  url: string;
  width?: number;
  height?: number;
  mime?: string;
  alt: string;
  urlSm?: string;
  urlLg?: string;
};

export type StrapiVideoRef = {
  url?: string;
  mime?: string;
  poster?: StrapiMediaRef;
};

type StrapiFormat = { url?: string; width?: number; height?: number };
type StrapiUploadFile = {
  url?: string;
  width?: number;
  height?: number;
  mime?: string;
  formats?: {
    thumbnail?: StrapiFormat;
    small?: StrapiFormat;
    medium?: StrapiFormat;
    large?: StrapiFormat;
  };
};

function pickFormatUrl(
  strapi: Core.Strapi,
  file: StrapiUploadFile | null | undefined,
  key: 'small' | 'large'
): string | undefined {
  const formats = file?.formats;
  if (!formats) {
    return undefined;
  }
  if (key === 'small') {
    const sm = formats.small ?? formats.thumbnail;
    return sm?.url ? absoluteMediaUrl(strapi, sm) : undefined;
  }
  const lg = formats.large ?? formats.medium;
  return lg?.url ? absoluteMediaUrl(strapi, lg) : undefined;
}

export function mapMediaRef(
  strapi: Core.Strapi,
  file: StrapiUploadFile | { url?: string; width?: number; height?: number; mime?: string } | null | undefined,
  alt: string
): StrapiMediaRef | undefined {
  const upload = file as StrapiUploadFile | null | undefined;
  if (!upload?.url) {
    return undefined;
  }
  const url = absoluteMediaUrl(strapi, upload);
  if (!url) {
    return undefined;
  }
  const urlSm = pickFormatUrl(strapi, upload, 'small');
  const urlLg = pickFormatUrl(strapi, upload, 'large');
  const ref: StrapiMediaRef = {
    url,
    alt: alt || '',
    ...(upload.width != null ? { width: upload.width } : {}),
    ...(upload.height != null ? { height: upload.height } : {}),
    ...(upload.mime ? { mime: upload.mime } : {}),
    ...(urlSm ? { urlSm } : {}),
    ...(urlLg ? { urlLg } : {}),
  };
  return ref;
}

export function mapVideoRef(
  strapi: Core.Strapi,
  video: StrapiUploadFile | { url?: string; mime?: string } | null | undefined,
  poster: StrapiUploadFile | { url?: string } | null | undefined,
  posterAlt: string
): StrapiVideoRef | undefined {
  const posterRef = mapMediaRef(strapi, poster, posterAlt);
  const videoFile = video as StrapiUploadFile | null | undefined;
  const videoUrl = videoFile?.url ? absoluteMediaUrl(strapi, videoFile) : '';

  if (!videoUrl && !posterRef) {
    return undefined;
  }

  const ref: StrapiVideoRef = {
    ...(videoUrl ? { url: videoUrl } : {}),
    ...(videoFile?.mime ? { mime: videoFile.mime } : {}),
    ...(posterRef ? { poster: posterRef } : {}),
  };
  return ref;
}

export function sortBySortOrder<T extends { sortOrder?: number | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export const GALLERY_ITEM_CAP = 24;
