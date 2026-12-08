import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiMapPin, FiPhone } from 'react-icons/fi';
import { FaInstagram } from 'react-icons/fa';
import BrandLogo from '../common/BrandLogo.jsx';
import { useSiteContent } from '../../context/ContentContext.jsx';
import { api } from '../../services/api.js';

export default function Footer() {
  const { content } = useSiteContent();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await api.post('/newsletter', { email });
      setStatus({ type: 'success', text: res.message });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#0B0B0B] border-t border-[rgba(233,216,189,0.18)] pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[rgba(233,216,189,0.12)]">
          {/* Brand & Location */}
          <div className="md:col-span-4 space-y-4">
            <BrandLogo size="md" />
            <p className="text-sm text-[#A7A19A] max-w-xs leading-relaxed">
              Custom graphic tees and contemporary streetwear crafted in Tiruppur, Tamil Nadu, India.
            </p>
            <div className="space-y-2 text-xs text-[#A7A19A]">
              <p className="flex items-center gap-2">
                <FiPhone className="w-3.5 h-3.5 text-[#C5A16D]" />
                <a href={`tel:${(content.contact?.phone || '80720 46669').replace(/\s+/g, '')}`} className="hover:text-[#E9D8BD] transition-colors">
                  {content.contact?.phone || '80720 46669'}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <FiMapPin className="w-3.5 h-3.5 text-[#C5A16D]" />
                <span>{content.contact?.location || 'Tiruppur, Tamil Nadu, India'}</span>
              </p>
            </div>
          </div>

          {/* Navigation & Shopping Links */}
          <div className="md:col-span-4 grid grid-cols-2 gap-6">
            <div>
              <h4 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold mb-4">Explore</h4>
              <ul className="space-y-2.5 text-sm text-[#A7A19A]">
                <li><Link to="/shop" className="hover:text-[#F5F0E8] transition-colors">Shop</Link></li>
                <li><Link to="/customize" className="hover:text-[#F5F0E8] transition-colors">Customize</Link></li>
                <li><Link to="/about" className="hover:text-[#F5F0E8] transition-colors">Our Story</Link></li>
                <li><Link to="/printing" className="hover:text-[#F5F0E8] transition-colors">Printing</Link></li>
                <li><Link to="/contact" className="hover:text-[#F5F0E8] transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold mb-4">Customer</h4>
              <ul className="space-y-2.5 text-sm text-[#A7A19A]">
                <li><Link to="/cart" className="hover:text-[#F5F0E8] transition-colors">Shopping Cart</Link></li>
                <li><Link to="/checkout" className="hover:text-[#F5F0E8] transition-colors">Checkout</Link></li>
                <li><Link to="/account" className="hover:text-[#F5F0E8] transition-colors">My Account</Link></li>
                <li><Link to="/admin" className="hover:text-[#F5F0E8] transition-colors">Admin Studio</Link></li>
              </ul>
            </div>
          </div>

          {/* Newsletter & Social */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold">Join Our Journey</h4>
            <form onSubmit={handleSubscribe} className="flex items-stretch border border-[rgba(233,216,189,0.22)] bg-[#151515]">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="flex-1 bg-transparent px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#A7A19A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to newsletter"
                className="px-4 bg-[#E9D8BD] text-[#0B0B0B] hover:bg-[#C5A16D] transition-colors flex items-center justify-center disabled:opacity-60"
              >
                <FiArrowRight className="w-4 h-4" />
              </button>
            </form>
            {status.text && (
              <p className={`text-xs ${status.type === 'error' ? 'text-red-400' : 'text-[#C5A16D]'}`}>
                {status.text}
              </p>
            )}

            <div className="pt-2 flex items-center gap-3">
              <a
                href={content.contact?.instagramUrl || 'https://www.instagram.com/aurafit.in/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#E9D8BD] hover:text-[#C5A16D] transition-colors"
              >
                <FaInstagram className="w-4 h-4" />
                <span>{content.contact?.instagramHandle || '@aurafit.in'}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A7A19A]">
          <p>{content.footer?.copyright || '© 2026 Aura Fit. All rights reserved.'}</p>
          <p>{content.footer?.tagline || 'Tiruppur, India | Wear Your AURA.'}</p>
        </div>
      </div>
    </footer>
  );
}
