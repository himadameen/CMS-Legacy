import type { Schema, Struct } from '@strapi/strapi';

export interface CatalogCatalog extends Struct.ComponentSchema {
  collectionName: 'components_catalog_catalogs';
  info: {
    displayName: 'Catalog';
  };
  attributes: {};
}

export interface CatalogSizeMatrix extends Struct.ComponentSchema {
  collectionName: 'components_catalog_size_matrices';
  info: {
    displayName: 'Size Matrix';
  };
  attributes: {
    eu: Schema.Attribute.String;
    uk: Schema.Attribute.String;
    us: Schema.Attribute.String;
  };
}

export interface MarketingCampaignBanner extends Struct.ComponentSchema {
  collectionName: 'components_marketing_campaign_banners';
  info: {
    displayName: 'Campaign Banner';
  };
  attributes: {
    ariaLabel: Schema.Attribute.String;
    enabled: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    eyebrow: Schema.Attribute.String;
    fallbackImage: Schema.Attribute.Media<'images'>;
    fallbackImageAlt: Schema.Attribute.String;
    hint: Schema.Attribute.String;
    title: Schema.Attribute.String;
    video: Schema.Attribute.Media<'videos' | 'files'>;
    videoPoster: Schema.Attribute.Media<'images'>;
    videoPosterAlt: Schema.Attribute.String;
  };
}

export interface MarketingContentBlock extends Struct.ComponentSchema {
  collectionName: 'components_marketing_content_blocks';
  info: {
    displayName: 'Content Block';
  };
  attributes: {
    body: Schema.Attribute.Text;
    bullets: Schema.Attribute.Component<'marketing.labeled-sort', true>;
    ctaPrimary: Schema.Attribute.Component<'marketing.link', false>;
    eyebrow: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    lead: Schema.Attribute.Text;
    steps: Schema.Attribute.Component<'marketing.numbered-step', true>;
    title: Schema.Attribute.String;
  };
}

export interface MarketingFaqItem extends Struct.ComponentSchema {
  collectionName: 'components_marketing_faq_items';
  info: {
    displayName: 'FAQ Item';
  };
  attributes: {
    answer: Schema.Attribute.Text;
    key: Schema.Attribute.String;
    question: Schema.Attribute.String;
    sortOrder: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
  };
}

export interface MarketingGalleryItem extends Struct.ComponentSchema {
  collectionName: 'components_marketing_gallery_items';
  info: {
    displayName: 'Gallery Item';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String & Schema.Attribute.Required;
    key: Schema.Attribute.String;
    sortOrder: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
    span: Schema.Attribute.Enumeration<['normal', 'wide', 'tall', 'feature']> &
      Schema.Attribute.DefaultTo<'normal'>;
    title: Schema.Attribute.String;
  };
}

export interface MarketingGallerySection extends Struct.ComponentSchema {
  collectionName: 'components_marketing_gallery_sections';
  info: {
    displayName: 'Gallery Section';
  };
  attributes: {
    items: Schema.Attribute.Component<'marketing.gallery-item', true>;
    sectionSubtitle: Schema.Attribute.String;
    sectionTitle: Schema.Attribute.String;
  };
}

export interface MarketingHero extends Struct.ComponentSchema {
  collectionName: 'components_marketing_heroes';
  info: {
    displayName: 'Hero';
  };
  attributes: {
    copy: Schema.Attribute.Text;
    ctaPrimary: Schema.Attribute.Component<'marketing.link', false>;
    ctaSecondary: Schema.Attribute.Component<'marketing.link', false>;
    eyebrow: Schema.Attribute.String;
    highlights: Schema.Attribute.Component<'marketing.labeled-sort', true>;
    slideIntervalMs: Schema.Attribute.Integer &
      Schema.Attribute.DefaultTo<5000>;
    slides: Schema.Attribute.Component<'marketing.hero-slide', true>;
    title: Schema.Attribute.String;
    titleAccent: Schema.Attribute.String;
  };
}

export interface MarketingHeroSlide extends Struct.ComponentSchema {
  collectionName: 'components_marketing_hero_slides';
  info: {
    displayName: 'Hero Slide';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String & Schema.Attribute.Required;
    sortOrder: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
  };
}

export interface MarketingIntroSplash extends Struct.ComponentSchema {
  collectionName: 'components_marketing_intro_splashes';
  info: {
    displayName: 'Intro Splash';
  };
  attributes: {
    durationMs: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<2800>;
    enabled: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    pre: Schema.Attribute.String;
    tagline: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface MarketingLabeledSort extends Struct.ComponentSchema {
  collectionName: 'components_marketing_labeled_sorts';
  info: {
    displayName: 'Labeled Sort Item';
  };
  attributes: {
    label: Schema.Attribute.String;
    sortOrder: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
    text: Schema.Attribute.String;
  };
}

export interface MarketingLink extends Struct.ComponentSchema {
  collectionName: 'components_marketing_links';
  info: {
    displayName: 'Marketing Link';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
  };
}

export interface MarketingNumberedStep extends Struct.ComponentSchema {
  collectionName: 'components_marketing_numbered_steps';
  info: {
    displayName: 'Numbered Step';
  };
  attributes: {
    copy: Schema.Attribute.Text;
    sortOrder: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
    stepKey: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface MarketingProcessStep extends Struct.ComponentSchema {
  collectionName: 'components_marketing_process_steps';
  info: {
    displayName: 'Buyer Process Step';
  };
  attributes: {
    copy: Schema.Attribute.Text;
    key: Schema.Attribute.String;
    sortOrder: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
    title: Schema.Attribute.String;
  };
}

export interface MarketingQualityGrade extends Struct.ComponentSchema {
  collectionName: 'components_marketing_quality_grades';
  info: {
    displayName: 'Quality Grade';
  };
  attributes: {
    copy: Schema.Attribute.Text;
    key: Schema.Attribute.String;
    label: Schema.Attribute.String;
    sortOrder: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
  };
}

export interface MarketingSectionIntro extends Struct.ComponentSchema {
  collectionName: 'components_marketing_section_intros';
  info: {
    displayName: 'Section Intro';
  };
  attributes: {
    disclaimer: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    lead: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface MarketingTestimonialItem extends Struct.ComponentSchema {
  collectionName: 'components_marketing_testimonial_items';
  info: {
    displayName: 'Testimonial';
  };
  attributes: {
    attribution: Schema.Attribute.String;
    audience: Schema.Attribute.Enumeration<['client', 'partner', 'buyer']> &
      Schema.Attribute.DefaultTo<'client'>;
    key: Schema.Attribute.String;
    quote: Schema.Attribute.Text;
    rating: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 5;
          min: 0;
        },
        number
      >;
    sortOrder: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
    tags: Schema.Attribute.Text;
    verified: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
  };
}

export interface ProductspecsProductSpecs extends Struct.ComponentSchema {
  collectionName: 'components_productspecs_product_specs';
  info: {
    displayName: 'Product Specs';
  };
  attributes: {
    colorRuns: Schema.Attribute.String;
    construction: Schema.Attribute.String;
    gradeOptions: Schema.Attribute.String;
    lining: Schema.Attribute.String;
    packaging: Schema.Attribute.String;
    privateLabel: Schema.Attribute.String;
    Sizes: Schema.Attribute.Component<'catalog.size-matrix', false>;
    soleType: Schema.Attribute.String;
    typicalUse: Schema.Attribute.String;
    upperMaterial: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'catalog.catalog': CatalogCatalog;
      'catalog.size-matrix': CatalogSizeMatrix;
      'marketing.campaign-banner': MarketingCampaignBanner;
      'marketing.content-block': MarketingContentBlock;
      'marketing.faq-item': MarketingFaqItem;
      'marketing.gallery-item': MarketingGalleryItem;
      'marketing.gallery-section': MarketingGallerySection;
      'marketing.hero': MarketingHero;
      'marketing.hero-slide': MarketingHeroSlide;
      'marketing.intro-splash': MarketingIntroSplash;
      'marketing.labeled-sort': MarketingLabeledSort;
      'marketing.link': MarketingLink;
      'marketing.numbered-step': MarketingNumberedStep;
      'marketing.process-step': MarketingProcessStep;
      'marketing.quality-grade': MarketingQualityGrade;
      'marketing.section-intro': MarketingSectionIntro;
      'marketing.testimonial-item': MarketingTestimonialItem;
      'productspecs.product-specs': ProductspecsProductSpecs;
    }
  }
}
