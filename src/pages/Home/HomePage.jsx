import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  FiArrowRight,
  FiLayers,
  FiEdit3,
  FiPackage,
  FiPrinter,
} from 'react-icons/fi';
import { FaInstagram } from 'react-icons/fa';
import SEO from '../../components/common/SEO.jsx';
import ProductCard from '../../components/product/ProductCard.jsx';
import QuickViewModal from '../../components/product/QuickViewModal.jsx';
import { useSiteContent } from '../../context/ContentContext.jsx';
import { api } from '../../services/api.js';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const { content } = useSiteContent();
  const [drops, setDrops] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const pageRef = useRef(null);

  useEffect(() => {
    api
      .get('/products?featured=true')
      .then((res) => {
        const list = res.products || [];
        if (list.length >= 4) {
          setDrops(list.slice(0, 4));
        } else {
          api.get('/products').then((all) => setDrops((all.products || []).slice(0, 4)));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 30,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.from('.hero-media', {
        scale: 1.06,
        opacity: 0,
        duration: 1.1,
        ease: 'power2.out',
      });

      gsap.to('.hero-watermark', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.utils.toArray('.reveal-section').forEach((section) => {
        gsap.from(section, {
          y: 36,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 84%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const hero = content.hero || {};
  const promo = content.promo || {};
  const story = content.story || {};
  const services = content.services || [];
  const gallery = content.gallery || [];

  return (
    <div ref={pageRef}>
      <SEO title={content.seo?.siteTitle} description={content.seo?.metaDescription} />

      {/* HERO SECTION */}
      <section className="hero-section relative overflow-hidden bg-[#0B0B0B] border-b border-[rgba(233,216,189,0.14)]">
        <img
          src={hero.heroImage || '/assets/hero/aura-fit-hero.webp'}
          alt="AURA FIT Streetwear Campaign"
          className="hero-media absolute inset-0 w-full h-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/85 to-transparent" />
        <div className="hero-watermark pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.07]">
          <img
            src="/assets/branding/aura-fit-logo-dark.webp"
            alt=""
            aria-hidden="true"
            className="w-[360px] sm:w-[480px] object-contain"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-xl space-y-6">
            <h1 className="hero-stagger font-display text-6xl sm:text-7xl lg:text-8xl font-extrabold uppercase leading-[0.9] tracking-tight text-[#E9D8BD]">
              <span className="block">{hero.headingLine1 || 'WEAR YOUR'}</span>
              <span className="block italic text-[#F5F0E8]">{hero.headingLine2 || 'AURA.'}</span>
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-[#A7A19A] max-w-md">
              {hero.description || 'Custom graphic tees. Your idea, our print.'}
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="px-7 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors inline-flex items-center gap-2.5"
              >
                {hero.primaryCtaText || 'SHOP THE DROPS'} <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/customize"
                className="px-7 py-3.5 border border-[rgba(233,216,189,0.4)] text-[#E9D8BD] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#1C1B19] hover:border-[#E9D8BD] transition-colors inline-flex items-center gap-2.5"
              >
                {hero.secondaryCtaText || 'CREATE YOUR TEE'} <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICE HIGHLIGHTS STRIP */}
      <section className="bg-[#151515] border-b border-[rgba(233,216,189,0.14)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[rgba(233,216,189,0.14)]">
          {[
            { Icon: FiPrinter, label: 'DTF PRINTING' },
            { Icon: FiLayers, label: 'SCREEN PRINTING' },
            { Icon: FiEdit3, label: 'CUSTOM DESIGNS' },
            { Icon: FiPackage, label: 'ORDER DISPATCH' },
          ].map(({ Icon, label }) => (
            <div key={label} className="py-5 px-4 flex items-center justify-center gap-3 text-xs uppercase tracking-[0.2em] text-[#E9D8BD]">
              <Icon className="w-4 h-4 text-[#C5A16D] shrink-0" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* THE LATEST DROP */}
      <section className="reveal-section py-16 sm:py-24 bg-[#0B0B0B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-10">
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline-block w-10 h-px bg-[#C5A16D]" />
              <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-[0.08em] text-[#F5F0E8]">
                THE LATEST DROP
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] hover:text-[#C5A16D] transition-colors inline-flex items-center gap-2"
            >
              VIEW ALL <FiArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {drops.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* MAKE IT YOURS — CUSTOMIZATION PROMO */}
      <section className="reveal-section bg-[#151515] border-y border-[rgba(233,216,189,0.14)]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[420px] overflow-hidden bg-[#1C1B19]">
            <img
              src={promo.image || '/assets/printing/custom-printing.webp'}
              alt="AURA FIT custom apparel printing workspace"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 p-8 sm:p-14 lg:p-16 flex flex-col justify-center relative overflow-hidden">
            <div className="pointer-events-none absolute -right-10 -bottom-10 opacity-[0.06]">
              <img src="/assets/branding/aura-fit-logo-dark.webp" alt="" aria-hidden="true" className="w-64 object-contain" />
            </div>
            <div className="relative space-y-5 max-w-md">
              <h2 className="font-display text-4xl sm:text-5xl uppercase tracking-wide text-[#E9D8BD]">
                {promo.heading || 'MAKE IT YOURS'}
              </h2>
              <p className="text-sm sm:text-base text-[#A7A19A] leading-relaxed">
                {promo.description || 'Turn your ideas into wearable art. Custom prints, made just for you.'}
              </p>
              <div className="pt-2">
                <Link
                  to="/customize"
                  className="px-7 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors inline-flex items-center gap-2.5"
                >
                  {promo.ctaText || 'START CUSTOMIZING'} <FiArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BRAND STORY SECTION */}
      <section className="reveal-section py-16 sm:py-24 bg-[#0B0B0B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">
              {story.eyebrow || 'OUR STORY'}
            </span>
            <h2 className="font-display text-4xl sm:text-5xl uppercase tracking-wide text-[#F5F0E8]">
              {story.heading || 'CRAFTED FOR SELF-EXPRESSION'}
            </h2>
            <p className="text-sm sm:text-base text-[#A7A19A] leading-relaxed">
              {story.body}
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#E9D8BD] hover:text-[#C5A16D] transition-colors pt-2"
            >
              Read Our Story <FiArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[5/4] overflow-hidden border border-[rgba(233,216,189,0.18)] bg-[#1C1B19]">
              <img
                src={story.image || '/assets/lifestyle/duo-campaign.webp'}
                alt="AURA FIT streetwear editorial"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PRINTING SERVICES SECTION */}
      <section className="reveal-section py-16 sm:py-24 bg-[#151515] border-y border-[rgba(233,216,189,0.14)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">STUDIO CAPABILITIES</span>
              <h2 className="font-display text-4xl sm:text-5xl uppercase tracking-wide text-[#F5F0E8] mt-2">
                PRINTING SERVICES
              </h2>
            </div>
            <Link
              to="/printing"
              className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] hover:text-[#C5A16D] transition-colors inline-flex items-center gap-2"
            >
              EXPLORE PRINTING <FiArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((srv) => (
              <div
                key={srv.id || srv.title}
                className="bg-[#1C1B19] border border-[rgba(233,216,189,0.14)] overflow-hidden flex flex-col"
              >
                <div className="aspect-[3/2] overflow-hidden bg-[#0B0B0B]">
                  <img
                    src={srv.image}
                    alt={srv.title}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-2">
                  <h3 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">{srv.title}</h3>
                  <p className="text-sm text-[#A7A19A] leading-relaxed">{srv.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM GALLERY */}
      <section className="reveal-section py-16 sm:py-24 bg-[#0B0B0B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">@AURAFIT.IN</span>
              <h2 className="font-display text-4xl uppercase tracking-wide text-[#F5F0E8] mt-1">
                STUDIO &amp; STREET GALLERY
              </h2>
            </div>
            <a
              href={content.contact?.instagramUrl || 'https://www.instagram.com/aurafit.in/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-[rgba(233,216,189,0.3)] text-xs uppercase tracking-[0.2em] text-[#E9D8BD] hover:bg-[#1C1B19] transition-colors"
            >
              <FaInstagram className="w-4 h-4" /> Follow @aurafit.in
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {gallery.map((item, idx) => (
              <a
                key={idx}
                href={content.contact?.instagramUrl || 'https://www.instagram.com/aurafit.in/'}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-[4/5] overflow-hidden bg-[#151515] border border-[rgba(233,216,189,0.12)]"
              >
                <img
                  src={item.image}
                  alt={item.caption || 'AURA FIT gallery'}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <FaInstagram className="w-6 h-6 text-[#E9D8BD]" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
