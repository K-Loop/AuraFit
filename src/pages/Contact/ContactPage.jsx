import { useState } from 'react';
import { FiMapPin, FiPhone, FiCheckCircle } from 'react-icons/fi';
import { FaInstagram } from 'react-icons/fa';
import SEO from '../../components/common/SEO.jsx';
import { useSiteContent } from '../../context/ContentContext.jsx';
import { api } from '../../services/api.js';

export default function ContactPage() {
  const { content } = useSiteContent();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await api.post('/enquiries', { ...form, enquiryType: 'GENERAL' });
      setStatus({ type: 'success', text: res.message });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-12 sm:py-16">
      <SEO
        title="Contact AURA FIT | Tiruppur, Tamil Nadu"
        description="Reach AURA FIT in Tiruppur, Tamil Nadu for custom T-shirt printing, drops, and business enquiries."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[rgba(233,216,189,0.14)] pb-8 mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">GET IN TOUCH</span>
          <h1 className="font-display text-5xl sm:text-6xl uppercase tracking-wide text-[#E9D8BD] mt-1">
            CONTACT THE STUDIO
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-7 space-y-6">
              <div className="flex items-start gap-4">
                <FiPhone className="w-5 h-5 text-[#C5A16D] mt-1 shrink-0" />
                <div>
                  <h2 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold">Phone</h2>
                  <a
                    href={`tel:${(content.contact?.phone || '80720 46669').replace(/\s+/g, '')}`}
                    className="text-base text-[#F5F0E8] hover:text-[#C5A16D] transition-colors mt-1 inline-block"
                  >
                    {content.contact?.phone || '80720 46669'}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <FiMapPin className="w-5 h-5 text-[#C5A16D] mt-1 shrink-0" />
                <div>
                  <h2 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold">Location</h2>
                  <p className="text-base text-[#F5F0E8] mt-1">
                    {content.contact?.location || 'Tiruppur, Tamil Nadu, India'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <FaInstagram className="w-5 h-5 text-[#C5A16D] mt-1 shrink-0" />
                <div>
                  <h2 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold">Instagram</h2>
                  <a
                    href={content.contact?.instagramUrl || 'https://www.instagram.com/aurafit.in/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base text-[#F5F0E8] hover:text-[#C5A16D] transition-colors mt-1 inline-block"
                  >
                    {content.contact?.instagramHandle || '@aurafit.in'}
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-7 space-y-3">
              <h3 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">
                BUSINESS &amp; COLLABORATION ENQUIRIES
              </h3>
              <p className="text-sm text-[#A7A19A] leading-relaxed">
                For custom bulk apparel printing, creator merch drops, or brand collaborations, use the enquiry form or call our studio directly.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-[#151515] border border-[rgba(233,216,189,0.16)] p-7 sm:p-10 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-[#A7A19A] mb-2">Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#C5A16D]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-[#A7A19A] mb-2">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#C5A16D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-[#A7A19A] mb-2">Phone</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#C5A16D]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-[#A7A19A] mb-2">Subject *</label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#C5A16D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-[#A7A19A] mb-2">Message *</label>
              <textarea
                rows={5}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#C5A16D]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Send Message'}
              </button>
              {status.text && (
                <p className={`text-xs inline-flex items-center gap-1.5 ${status.type === 'error' ? 'text-red-400' : 'text-[#C5A16D]'}`}>
                  {status.type === 'success' && <FiCheckCircle className="w-4 h-4" />}
                  {status.text}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
