import type { Core } from '@strapi/strapi';

import { seedOvironCatalogContent } from './utils/seed-oviron-catalog';
import { seedOvironMarketingContent } from './utils/seed-oviron-marketing';

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const skipMarketing =
      process.env.SEED_OVIRON_MARKETING === 'off' ||
      process.env.SEED_OVIRON_MARKETING === '0' ||
      process.env.SEED_OVIRON_MARKETING === 'false';
    if (!skipMarketing) {
      try {
        await seedOvironMarketingContent(strapi, { force: true });
      } catch (err) {
        strapi.log.error('[seed] Oviron marketing seed failed', err);
      }
    }

    const skipCatalog =
      process.env.SEED_OVIRON_CATALOG === 'off' ||
      process.env.SEED_OVIRON_CATALOG === '0' ||
      process.env.SEED_OVIRON_CATALOG === 'false';
    if (!skipCatalog) {
      try {
        await seedOvironCatalogContent(strapi, { force: true });
      } catch (err) {
        strapi.log.error('[seed] Oviron catalog seed failed', err);
      }
    }

    strapi.server.routes({
      type: 'content-api',
      routes: [
        {
          method: 'GET',
          path: '/stats/:brandSlug',
          handler: 'api::storefront.storefront.stats',
          config: { auth: false },
          info: {},
        },
        {
          method: 'POST',
          path: '/stats',
          handler: 'api::storefront.storefront.stats',
          config: { auth: false },
          info: {},
        },
      ],
    });
  },
};
