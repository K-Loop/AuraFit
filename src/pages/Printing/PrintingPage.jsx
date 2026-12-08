import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import SEO from '../../components/common/SEO.jsx';
import { api } from '../../services/api.js';

const PRINTING_PROCESSES = [
  {
    title: 'DTF Printing',
    description: 'Direct-to-Film transfer printing suited for intricate multi-color graphics, gradients, and fine detail on both dark and light cotton garments.',
    image: '/assets/printing/dtf-printing.webp',
  },
  {
    title: 'Screen Printing',
    description: 'Classic ink-through-mesh craftsmanship offering bold opacity and durability for graphic collections and cohesive batch orders.',
    image: '/assets/printing/screen-printing.webp',
  },
  {
    title: 'Custom Print Application',
    description: 'Hands-on technician alignment and platen pressing for accurate graphic placement across oversized silhouettes.',
    image: '/assets/printing/custom-printing.webp',
  },
  {
    title: 'Printed Ink & Detail Quality',
    description: 'Close-up print clarity and crisp ink adhesion engineered to hold fine linework on cotton surfaces.',
    image: '/assets/printing/print-detail.webp',
  },
  {
    title: 'Printable Cotton Selection',
    description: 'Carefully selected breathable cotton weaves prepared for smooth ink bonding and everyday wear.',
    image: '/assets/customization/fabric-detail.webp',
  },
  {
    title: 'Packaging & Order Preparation',
    description: 'Thoughtful folding and protective packaging prepared at our Tiruppur studio.',
    image: '/assets/printing/packaging.webp',
  },
];

export default function PrintingPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'Bulk / Custom Printing Enquiry', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await api.post('/enquiries', { ...form, enquiryType: 'BULK_PRINTING' });
      setStatus({ type: 'success', text: res.message });
      setForm({ name: '', email: '', phone: '', subject: 'Bulk / Custom Printing Enquiry', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-12 sm:py-16">
      <SEO
        title="Printing Services — DTF, Screen & Custom Apparel | AURA FIT"
        description="Explore DTF printing, screen printing, custom graphic design, and bulk apparel printing services from AURA FIT in Tiruppur."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="border-b border-[rgba(233,216,189,0.14)] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">TIRUPPUR STUDIO</span>
            <h1 className="font-display text-5xl sm:text-6xl uppercase tracking-wide text-[#E9D8BD] mt-1">
              PRINTING SERVICES
            </h1>
            <p className="text-sm text-[#A7A19A] mt-3 max-w-2xl leading-relaxed">
              From single-piece custom tees to collaborative batch runs, we combine modern DTF and traditional screen printing with careful finishing.
            </p>
          </div>
          <Link
            to="/customize"
            className="px-7 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors inline-flex items-center gap-2 self-start"
          >
            Try Custom Studio <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Process Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRINTING_PROCESSES.map((item) => (
            <article key={item.title} className="bg-[#151515] border border-[rgba(233,216,189,0.14)] overflow-hidden flex flex-col">
              <div className="aspect-[3/2] bg-[#1C1B19] overflow-hidden">
                <img src={item.image} alt={item.title} loading="lazy" className="w-full h-full object-cover" />
              </div>
              <div className="p-6 space-y-2.5">
                <h2 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">{item.title}</h2>
                <p className="text-sm text-[#A7A19A] leading-relaxed">{item.description}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Bulk Order Enquiry */}
        <section className="bg-[#151515] border border-[rgba(233,216,189,0.18)] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">COLLABORATE WITH US</span>
            <h2 className="font-display text-4xl uppercase tracking-wide text-[#F5F0E8]">
              BULK &amp; CUSTOM ORDER ENQUIRY
            </h2>
            <p className="text-sm text-[#A7A19A] leading-relaxed">
              Looking for custom printed tees for an event, brand drop, college fest, or team? Share your requirements and our Tiruppur team will get back to you with tailored options.
            </p>
            <div className="pt-2 text-xs text-[#E9D8BD] space-y-1">
              <p>Direct Studio Line: 80720 46669</p>
              <p className="text-[#A7A19A]">Tiruppur, Tamil Nadu, India</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Your Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#A7A19A] focus:outline-none focus:border-[#C5A16D]"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#A7A19A] focus:outline-none focus:border-[#C5A16D]"
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#A7A19A] focus:outline-none focus:border-[#C5A16D]"
            />
            <input
              type="text"
              required
              placeholder="Subject *"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#A7A19A] focus:outline-none focus:border-[#C5A16D]"
            />
            <textarea
              rows={4}
              required
              placeholder="Tell us about your garment style, approximate quantity, and artwork idea *"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="sm:col-span-2 bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#A7A19A] focus:outline-none focus:border-[#C5A16D]"
            />
            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors disabled:opacity-50"
              >
                {submitting ? 'Sending...' : 'Send Printing Enquiry'}
              </button>
              {status.text && (
                <p className={`text-xs inline-flex items-center gap-1.5 ${status.type === 'error' ? 'text-red-400' : 'text-[#C5A16D]'}`}>
                  {status.type === 'success' && <FiCheckCircle className="w-4 h-4" />}
                  {status.text}
                </p>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
