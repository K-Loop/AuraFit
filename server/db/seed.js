import bcrypt from 'bcryptjs';
import db from './database.js';
import { env } from '../config/env.js';

export function seedDatabase() {
  // 1. Bootstrap Admin User from Environment Variables
  if (env.adminEmail && env.adminPassword) {
    const existingAdmin = db.prepare('SELECT id FROM admin_users WHERE email = ?').get(env.adminEmail);
    if (!existingAdmin) {
      const hash = bcrypt.hashSync(env.adminPassword, 12);
      db.prepare('INSERT INTO admin_users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
        .run(env.adminName, env.adminEmail, hash, 'superadmin');
      console.log(`[Seed] Admin user bootstrapped for ${env.adminEmail}`);
    }
  } else {
    console.warn('[Seed] ADMIN_EMAIL or ADMIN_PASSWORD not set. Skipping admin bootstrap.');
  }

  // 2. Seed Categories
  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
  if (categoryCount === 0) {
    const categories = [
      ['Typography Graphic', 'typography-graphic', 'Bold typographic statements and vintage lettering'],
      ['Artistic Collage', 'artistic-collage', 'Editorial portrait collages and botanical illustrations'],
      ['Retro & Poster Art', 'retro-poster-art', 'Retro graphics and cinematic poster compositions'],
      ['Anime & Character Art', 'anime-character-art', 'Original monochrome character and manga-inspired ink art'],
      ['Devotional & Heritage', 'devotional-heritage', 'Traditional Indian devotional and ornate gold graphics'],
      ['Minimal & Abstract', 'minimal-abstract', 'Refined chest prints and geometric abstract artwork'],
      ['Oversized Streetwear', 'oversized-streetwear', 'Contemporary dropped-shoulder streetwear silhouettes'],
    ];
    const insertCat = db.prepare('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)');
    for (const c of categories) {
      insertCat.run(...c);
    }
  }

  // 3. Seed 12 Distinct Sample Products matching the 12 brand-matched photographs
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  if (productCount === 0) {
    const getCatId = (slug) => db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug)?.id || null;

    const sampleProducts = [
      {
        name: 'Dream Bigger Typography Tee (Sample)',
        slug: 'dream-bigger-typography-tee',
        categorySlug: 'typography-graphic',
        price: 699,
        compare_at_price: 899,
        description: 'Sample catalogue item: Oversized black cotton T-shirt featuring original cream and muted-gold typography printed across the chest.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'DTF / Screen Print',
          colorway: 'Obsidian Black',
        }),
        status: 'NEW DROP',
        is_featured: 1,
        images: [
          ['/assets/products/product-01-black-typography.webp', 'Dream Bigger Black Typography Tee'],
          ['/assets/printing/print-detail.webp', 'Printed Cotton Ink Detail'],
          ['/assets/lifestyle/male-model.webp', 'Streetwear Fit Reference'],
        ],
        sizes: [['S', 12], ['M', 18], ['L', 20], ['XL', 15], ['XXL', 8]],
      },
      {
        name: 'Horizon Study Abstract Tee (Sample)',
        slug: 'horizon-study-abstract-tee',
        categorySlug: 'minimal-abstract',
        price: 799,
        compare_at_price: 999,
        description: 'Sample catalogue item: Warm cream oversized T-shirt printed with an original geometric mountain-and-sun abstract graphic.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'High-Definition DTF Print',
          colorway: 'Warm Cream',
        }),
        status: 'FEATURED',
        is_featured: 1,
        images: [
          ['/assets/products/product-11-abstract-art.webp', 'Horizon Study Cream Abstract Tee'],
          ['/assets/customization/fabric-detail.webp', 'Cotton Weave Surface Detail'],
          ['/assets/lifestyle/female-model.webp', 'Relaxed Cream Tee Styling'],
        ],
        sizes: [['S', 10], ['M', 16], ['L', 18], ['XL', 12], ['XXL', 6]],
      },
      {
        name: 'Editorial Wave Archive Tee (Sample)',
        slug: 'editorial-wave-archive-tee',
        categorySlug: 'retro-poster-art',
        price: 849,
        compare_at_price: 1099,
        description: 'Sample catalogue item: Crisp white oversized T-shirt featuring a monochrome wave study accented by a muted-gold editorial bar.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'Precision DTF Transfer',
          colorway: 'Studio White',
        }),
        status: 'NEW DROP',
        is_featured: 1,
        images: [
          ['/assets/products/product-05-vintage-editorial.webp', 'Editorial Wave White Tee'],
          ['/assets/printing/print-detail.webp', 'Fine Line Ink Detail'],
        ],
        sizes: [['S', 9], ['M', 15], ['L', 15], ['XL', 11], ['XXL', 5]],
      },
      {
        name: 'Sacred Rhythm Devotional Tee (Sample)',
        slug: 'sacred-rhythm-devotional-tee',
        categorySlug: 'devotional-heritage',
        price: 899,
        compare_at_price: 1149,
        description: 'Sample catalogue item: Black oversized T-shirt showcasing traditional Indian devotional-inspired artwork in rich gold, saffron, and warm amber tones.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'Full-Tone DTF Print',
          colorway: 'Obsidian Black',
        }),
        status: 'LIMITED',
        is_featured: 1,
        images: [
          ['/assets/products/product-06-devotional-art.webp', 'Sacred Rhythm Devotional Art Tee'],
          ['/assets/customization/fabric-detail.webp', 'Fabric Surface Detail'],
        ],
        sizes: [['S', 8], ['M', 14], ['L', 16], ['XL', 12], ['XXL', 6]],
      },
      {
        name: 'Botanical Portrait Collage Tee (Sample)',
        slug: 'botanical-portrait-collage-tee',
        categorySlug: 'artistic-collage',
        price: 849,
        compare_at_price: 1049,
        description: 'Sample catalogue item: Cream-white flat-lay oversized T-shirt featuring an illustrated portrait and floral collage with editorial framing.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'DTF Graphic Transfer',
          colorway: 'Soft White',
        }),
        status: 'AVAILABLE',
        is_featured: 0,
        images: [
          ['/assets/products/product-02-white-collage.webp', 'Botanical Portrait Collage White Tee'],
          ['/assets/printing/print-detail.webp', 'Print Detail'],
        ],
        sizes: [['S', 10], ['M', 14], ['L', 16], ['XL', 10], ['XXL', 6]],
      },
      {
        name: 'Lucky Cat Retro Poster Tee (Sample)',
        slug: 'lucky-cat-retro-poster-tee',
        categorySlug: 'retro-poster-art',
        price: 799,
        compare_at_price: 999,
        description: 'Sample catalogue item: Cream oversized T-shirt with vibrant retro poster illustration and bold graphic geometry.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'Screen / DTF Print',
          colorway: 'Natural Cream',
        }),
        status: 'AVAILABLE',
        is_featured: 0,
        images: [
          ['/assets/products/product-03-retro-art.webp', 'Retro Illustrated Cream Tee'],
          ['/assets/customization/fabric-detail.webp', 'Cotton Fabric Detail'],
        ],
        sizes: [['S', 11], ['M', 15], ['L', 15], ['XL', 10], ['XXL', 5]],
      },
      {
        name: 'Monochrome Ronin Character Tee (Sample)',
        slug: 'monochrome-ronin-character-tee',
        categorySlug: 'anime-character-art',
        price: 849,
        compare_at_price: 1099,
        description: 'Sample catalogue item: Black oversized T-shirt printed with dramatic high-contrast anime/manga-inspired monochrome character linework.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'High-Contrast Screen / DTF Print',
          colorway: 'Obsidian Black',
        }),
        status: 'NEW DROP',
        is_featured: 0,
        images: [
          ['/assets/products/product-04-anime-inspired.webp', 'Monochrome Character Art Black Tee'],
          ['/assets/lifestyle/print-closeup.webp', 'High-Contrast Ink Reference'],
        ],
        sizes: [['S', 12], ['M', 18], ['L', 18], ['XL', 14], ['XXL', 7]],
      },
      {
        name: 'Studio Minimal Chest Tee (Sample)',
        slug: 'studio-minimal-chest-tee',
        categorySlug: 'minimal-abstract',
        price: 649,
        compare_at_price: 849,
        description: 'Sample catalogue item: Clean white oversized T-shirt featuring a refined minimalist chest typography print.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'Screen Print',
          colorway: 'Crisp White',
        }),
        status: 'AVAILABLE',
        is_featured: 0,
        images: [
          ['/assets/products/product-07-minimal-graphic.webp', 'Minimal Chest Graphic White Tee'],
          ['/assets/printing/print-detail.webp', 'Ink Print Detail'],
        ],
        sizes: [['S', 15], ['M', 20], ['L', 20], ['XL', 15], ['XXL', 10]],
      },
      {
        name: 'Midnight Reel Cinema Poster Tee (Sample)',
        slug: 'midnight-reel-cinema-poster-tee',
        categorySlug: 'retro-poster-art',
        price: 899,
        compare_at_price: 1149,
        description: 'Sample catalogue item: Black oversized T-shirt featuring an original vintage cinema-poster graphic composition in crimson, amber, and cream.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'DTF Poster Transfer',
          colorway: 'Obsidian Black',
        }),
        status: 'LIMITED',
        is_featured: 0,
        images: [
          ['/assets/products/product-08-cinematic-art.webp', 'Midnight Reel Cinematic Poster Tee'],
          ['/assets/customization/fabric-detail.webp', 'Fabric Weave Detail'],
        ],
        sizes: [['S', 8], ['M', 12], ['L', 16], ['XL', 12], ['XXL', 6]],
      },
      {
        name: 'Dual Soul Illustrated Portrait Tee (Sample)',
        slug: 'dual-soul-portrait-tee',
        categorySlug: 'artistic-collage',
        price: 849,
        compare_at_price: 1099,
        description: 'Sample catalogue item: Warm cream oversized T-shirt printed with an original multi-portrait illustrated triptych and bold display lettering.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'DTF Print',
          colorway: 'Warm Cream',
        }),
        status: 'AVAILABLE',
        is_featured: 0,
        images: [
          ['/assets/products/product-09-portrait-art.webp', 'Dual Soul Multi-Portrait Cream Tee'],
          ['/assets/printing/print-detail.webp', 'Print Finish Detail'],
        ],
        sizes: [['S', 10], ['M', 14], ['L', 16], ['XL', 10], ['XXL', 5]],
      },
      {
        name: 'Untamed Geometric Streetwear Tee (Sample)',
        slug: 'untamed-geometric-streetwear-tee',
        categorySlug: 'oversized-streetwear',
        price: 899,
        compare_at_price: 1199,
        description: 'Sample catalogue item: Heavyweight-look black oversized streetwear T-shirt featuring angular cream-and-gold architectural graphics.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'Screen Print',
          colorway: 'Charcoal Black',
        }),
        status: 'NEW DROP',
        is_featured: 0,
        images: [
          ['/assets/products/product-10-streetwear.webp', 'Untamed Streetwear Graphic Tee'],
          ['/assets/lifestyle/male-model.webp', 'Oversized Streetwear Fit'],
        ],
        sizes: [['S', 10], ['M', 16], ['L', 18], ['XL', 14], ['XXL', 8]],
      },
      {
        name: 'Vintage Spirit Crest Tee (Sample)',
        slug: 'vintage-spirit-crest-tee',
        categorySlug: 'typography-graphic',
        price: 799,
        compare_at_price: 999,
        description: 'Sample catalogue item: Black oversized T-shirt with a large heritage typography emblem printed in warm cream and muted gold.',
        specifications: JSON.stringify({
          notice: 'Sample catalogue item — update official details in Admin Dashboard',
          printMethod: 'Screen / DTF Print',
          colorway: 'Obsidian Black',
        }),
        status: 'AVAILABLE',
        is_featured: 0,
        images: [
          ['/assets/products/product-12-vintage-type.webp', 'Vintage Spirit Typography Black Tee'],
          ['/assets/customization/fabric-detail.webp', 'Cotton Texture Detail'],
        ],
        sizes: [['S', 12], ['M', 16], ['L', 16], ['XL', 12], ['XXL', 6]],
      },
    ];

    const insertProd = db.prepare(`
      INSERT INTO products (name, slug, category_id, price, compare_at_price, description, specifications, status, is_published, is_featured, is_sample)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 1)
    `);
    const insertImg = db.prepare('INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)');
    const insertSize = db.prepare('INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)');

    for (const p of sampleProducts) {
      const res = insertProd.run(
        p.name,
        p.slug,
        getCatId(p.categorySlug),
        p.price,
        p.compare_at_price,
        p.description,
        p.specifications,
        p.status,
        p.is_featured
      );
      const pid = res.lastInsertRowid;
      p.images.forEach(([url, alt], idx) => insertImg.run(pid, url, alt, idx));
      p.sizes.forEach(([size, stock]) => insertSize.run(pid, size, stock));
    }
  }

  // 4. Seed Website Content (CMS)
  const contentDefaults = {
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
      metaDescription: 'AURA FIT is a custom apparel and graphic T-shirt brand in Tiruppur, India. Shop limited graphic drops or create your own custom printed tee.',
    },
  };

  const insertContent = db.prepare('INSERT OR IGNORE INTO site_content (section_key, content_json) VALUES (?, ?)');
  for (const [key, val] of Object.entries(contentDefaults)) {
    insertContent.run(key, JSON.stringify(val));
  }
}
