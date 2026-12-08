import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import SEO from '../../components/common/SEO.jsx';
import { useSiteContent } from '../../context/ContentContext.jsx';

export default function AboutPage() {
  const { content } = useSiteContent();
  const story = content.story || {};

  return (
    <div className="py-12 sm:py-16">
      <SEO
        title="Our Story | AURA FIT"
        description="Learn about AURA FIT — contemporary graphic apparel and custom T-shirt printing from Tiruppur, India."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Editorial Intro */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">ABOUT AURA FIT</span>
            <h1 className="font-display text-5xl sm:text-7xl uppercase leading-[0.95] text-[#E9D8BD]">
              WEARABLE ART. PERSONAL EXPRESSION.
            </h1>
            <p className="text-base text-[#A7A19A] leading-relaxed">
              {story.body ||
                'Born in Tiruppur, AURA FIT brings together contemporary streetwear silhouettes, expressive graphic artistry, and precision apparel printing.'}
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/shop"
                className="px-7 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors inline-flex items-center gap-2"
              >
                Explore Drops <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/customize"
                className="px-7 py-3.5 border border-[rgba(233,216,189,0.3)] text-xs uppercase tracking-[0.2em] text-[#E9D8BD] hover:bg-[#151515] transition-colors"
              >
                Create Your Tee
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[4/5] bg-[#151515] border border-[rgba(233,216,189,0.14)] overflow-hidden">
              <img src="/assets/lifestyle/male-model.webp" alt="AURA FIT oversized black graphic tee editorial" className="w-full h-full object-cover" />
            </div>
            <div className="aspect-[4/5] bg-[#151515] border border-[rgba(233,216,189,0.14)] overflow-hidden mt-8">
              <img src="/assets/lifestyle/female-model.webp" alt="AURA FIT oversized cream graphic tee editorial" className="w-full h-full object-cover" />
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[rgba(233,216,189,0.14)] pt-14">
          {[
            {
              title: 'Original Graphics',
              text: 'From bold typography to contemporary illustrations, every drop is curated with an editorial eye.',
              img: '/assets/lifestyle/print-closeup.webp',
            },
            {
              title: 'Custom Expression',
              text: 'Your idea, our print. Upload your own artwork and bring personalized designs to life.',
              img: '/assets/customization/fabric-detail.webp',
            },
            {
              title: 'Tiruppur Craft',
              text: 'Rooted in Tiruppur, Tamil Nadu — pairing streetwear silhouettes with attentive print execution.',
              img: '/assets/printing/packaging.webp',
            },
          ].map((pillar) => (
            <div key={pillar.title} className="bg-[#151515] border border-[rgba(233,216,189,0.14)] overflow-hidden">
              <div className="aspect-[5/4] bg-[#1C1B19] overflow-hidden">
                <img src={pillar.img} alt={pillar.title} loading="lazy" className="w-full h-full object-cover" />
              </div>
              <div className="p-6 space-y-2">
                <h2 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">{pillar.title}</h2>
                <p className="text-sm text-[#A7A19A] leading-relaxed">{pillar.text}</p>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
