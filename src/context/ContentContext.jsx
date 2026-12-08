import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const DEFAULT_CONTENT = {
  hero: {
    announcement: 'CUSTOM PRINTS • LIMITED DROPS • MADE TO YOUR AURA',
    headingLine1: 'WEAR YOUR',
    headingLine2: 'AURA.',
    description: 'Custom graphic tees. Your idea, our print.',
    primaryCtaText: 'SHOP THE DROPS',
    secondaryCtaText: 'CREATE YOUR TEE',
    heroImage: '/assets/hero/aura-fit-hero.webp',
    secondaryHeroImage: '/assets/lifestyle/duo-campaign.webp',
  },
  promo: {
    heading: 'MAKE IT YOURS',
    description: 'Turn your ideas into wearable art. Custom prints, made just for you.',
    ctaText: 'START CUSTOMIZING',
    image: '/assets/printing/custom-printing.webp',
  },
  story: {
    eyebrow: 'OUR STORY',
    heading: 'CRAFTED FOR SELF-EXPRESSION',
    body: 'Born in Tiruppur, AURA FIT brings together contemporary streetwear silhouettes, expressive graphic artistry, and precision apparel printing. Every piece is designed to carry your personal visual identity—whether from our curated drops or your own custom artwork.',
    image: '/assets/lifestyle/duo-campaign.webp',
  },
  services: [
    {
      id: 'dtf',
      title: 'DTF Printing',
      description: 'Vibrant, high-detail direct-to-film transfers suited for intricate artwork and multi-color graphics.',
      image: '/assets/printing/dtf-printing.webp',
    },
    {
      id: 'screen',
      title: 'Screen Printing',
      description: 'Rich, durable ink layers ideal for bold graphic statements and consistent batch runs.',
      image: '/assets/printing/screen-printing.webp',
    },
    {
      id: 'custom',
      title: 'Custom Design & Finishing',
      description: 'Hands-on custom print application, print quality inspection, and careful order preparation.',
      image: '/assets/printing/custom-printing.webp',
    },
  ],
  gallery: [
    { image: '/assets/products/product-01-black-typography.webp', caption: 'Black Typography Drop' },
    { image: '/assets/products/product-06-devotional-art.webp', caption: 'Devotional Art Edition' },
    { image: '/assets/products/product-02-white-collage.webp', caption: 'Artistic Collage Tee' },
    { image: '/assets/products/product-04-anime-inspired.webp', caption: 'Monochrome Character Tee' },
    { image: '/assets/products/product-11-abstract-art.webp', caption: 'Abstract Horizon Tee' },
    { image: '/assets/printing/custom-printing.webp', caption: 'Tiruppur Print Studio' },
  ],
  contact: {
    phone: '80720 46669',
    location: 'Tiruppur, Tamil Nadu, India',
    instagramHandle: '@aurafit.in',
    instagramUrl: 'https://www.instagram.com/aurafit.in/',
  },
  footer: {
    copyright: '© 2026 Aura Fit. All rights reserved.',
    tagline: 'Tiruppur, India | Wear Your AURA.',
  },
  seo: {
    siteTitle: 'AURA FIT — Custom Graphic Tees & Streetwear | Tiruppur, India',
    metaDescription: 'AURA FIT is a custom apparel and graphic T-shirt brand in Tiruppur, India.',
  },
};

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [content, setContent] = useState(DEFAULT_CONTENT);

  const refreshContent = useCallback(async () => {
    try {
      const res = await api.get('/content');
      if (res?.content) {
        setContent((prev) => ({ ...prev, ...res.content }));
      }
    } catch {
      // Fallback to default content if API is unreachable
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  return (
    <ContentContext.Provider value={{ content, refreshContent }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(ContentContext);
}
