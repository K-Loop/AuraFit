import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiSearch,
  FiUser,
  FiShoppingBag,
  FiChevronDown,
  FiMenu,
  FiX,
  FiArrowRight,
} from 'react-icons/fi';
import BrandLogo from '../common/BrandLogo.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useSiteContent } from '../../context/ContentContext.jsx';
import { api } from '../../services/api.js';

export default function Navbar() {
  const { itemCount, setDrawerOpen } = useCart();
  const { content } = useSiteContent();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    api
      .get('/products/categories')
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    setSearchOpen(false);
    navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
    setSearchTerm('');
  };

  const navLinkClass = ({ isActive }) =>
    `text-xs uppercase tracking-[0.2em] transition-colors duration-200 ${
      isActive ? 'text-[#E9D8BD] font-semibold' : 'text-[#A7A19A] hover:text-[#F5F0E8]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Slim Announcement Bar */}
      <div className="bg-[#0B0B0B] border-b border-[rgba(233,216,189,0.14)] py-2 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-4 text-[10px] sm:text-xs tracking-[0.25em] uppercase text-[#E9D8BD]/90">
          <span className="hidden sm:inline-block w-10 h-px bg-[#E9D8BD]/30" />
          <motion.span
            initial={{ opacity: 0.7 }}
            animate={{ opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="text-center"
          >
            {content.hero?.announcement || 'CUSTOM PRINTS • LIMITED DROPS • MADE TO YOUR AURA'}
          </motion.span>
          <span className="hidden sm:inline-block w-10 h-px bg-[#E9D8BD]/30" />
        </div>
      </div>

      {/* Main Navigation */}
      <nav
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#0B0B0B]/95 backdrop-blur-md border-[rgba(233,216,189,0.18)] py-3'
            : 'bg-[#0B0B0B]/80 backdrop-blur-sm border-[rgba(233,216,189,0.08)] py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Official Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 text-[#E9D8BD] hover:text-[#C5A16D] transition-colors"
              aria-label="Open menu"
            >
              <FiMenu className="w-5 h-5" />
            </button>
            <BrandLogo size="md" />
          </div>

          {/* Center: Navigation Links */}
          <div className="hidden lg:flex items-center gap-8">
            <div
              className="relative"
              onMouseEnter={() => setShopOpen(true)}
              onMouseLeave={() => setShopOpen(false)}
            >
              <NavLink to="/shop" className={({ isActive }) => `${navLinkClass({ isActive })} inline-flex items-center gap-1 py-2`}>
                SHOP <FiChevronDown className={`w-3.5 h-3.5 transition-transform ${shopOpen ? 'rotate-180' : ''}`} />
              </NavLink>
              <AnimatePresence>
                {shopOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full w-64 bg-[#151515] border border-[rgba(233,216,189,0.18)] shadow-2xl py-3 z-50"
                  >
                    <Link
                      to="/shop"
                      onClick={() => setShopOpen(false)}
                      className="block px-5 py-2 text-xs uppercase tracking-[0.18em] text-[#E9D8BD] hover:bg-[#1C1B19] font-semibold"
                    >
                      All Drops
                    </Link>
                    <div className="my-1.5 border-t border-[rgba(233,216,189,0.1)]" />
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => setShopOpen(false)}
                        className="block px-5 py-2 text-xs tracking-wider text-[#A7A19A] hover:text-[#F5F0E8] hover:bg-[#1C1B19] transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/customize" className={navLinkClass}>
              CUSTOMIZE
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              OUR STORY
            </NavLink>
            <NavLink to="/printing" className={navLinkClass}>
              PRINTING
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              CONTACT
            </NavLink>
          </div>

          {/* Right: Search, Account, Cart */}
          <div className="flex items-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="text-[#F5F0E8] hover:text-[#E9D8BD] transition-colors p-1"
              aria-label="Search products"
            >
              <FiSearch className="w-[18px] h-[18px]" />
            </button>

            <Link
              to="/account"
              className="text-[#F5F0E8] hover:text-[#E9D8BD] transition-colors p-1"
              aria-label="Account"
            >
              <FiUser className="w-[18px] h-[18px]" />
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative text-[#F5F0E8] hover:text-[#E9D8BD] transition-colors p-1"
              aria-label="Shopping cart"
            >
              <FiShoppingBag className="w-[18px] h-[18px]" />
              <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E9D8BD] text-[#0B0B0B] text-[10px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Search Dropdown Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-[rgba(233,216,189,0.14)] bg-[#151515]"
            >
              <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
                <FiSearch className="w-4 h-4 text-[#A7A19A]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search graphic tees, collections, or styles..."
                  autoFocus
                  className="flex-1 bg-transparent text-sm text-[#F5F0E8] placeholder-[#A7A19A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-widest hover:bg-[#C5A16D] transition-colors"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 text-[#A7A19A] hover:text-[#F5F0E8]"
                  aria-label="Close search"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-80 max-w-[85vw] h-full bg-[#0B0B0B] border-r border-[rgba(233,216,189,0.18)] p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[rgba(233,216,189,0.14)]">
                  <BrandLogo size="sm" />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-2 text-[#A7A19A] hover:text-[#F5F0E8]"
                    aria-label="Close menu"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-6 flex flex-col gap-4">
                  {[
                    ['Shop All', '/shop'],
                    ['Customize Your Tee', '/customize'],
                    ['Our Story', '/about'],
                    ['Printing Services', '/printing'],
                    ['Contact', '/contact'],
                    ['Shopping Cart', '/cart'],
                    ['Account', '/account'],
                  ].map(([label, path]) => (
                    <Link
                      key={path}
                      to={path}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between py-2 text-sm uppercase tracking-[0.2em] text-[#F5F0E8] hover:text-[#E9D8BD] border-b border-[rgba(233,216,189,0.08)]"
                    >
                      {label}
                      <FiArrowRight className="w-4 h-4 text-[#C5A16D]" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-[rgba(233,216,189,0.14)] text-xs text-[#A7A19A] space-y-1">
                <p className="text-[#E9D8BD] uppercase tracking-widest">Tiruppur, Tamil Nadu</p>
                <p>Tel: {content.contact?.phone || '80720 46669'}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
