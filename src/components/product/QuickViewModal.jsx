import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX, FiArrowRight, FiShoppingBag } from 'react-icons/fi';
import { useCart } from '../../context/CartContext.jsx';

export default function QuickViewModal({ product, onClose }) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState('');
  const [error, setError] = useState('');

  if (!product) return null;

  const images = product.images || [];
  const primaryImage = images[0]?.url || '/assets/products/product-01-black-typography.webp';

  const handleAdd = () => {
    if (!selectedSize) {
      setError('Please select a size.');
      return;
    }
    setError('');
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      size: selectedSize,
      quantity: 1,
      image: primaryImage,
      isCustom: false,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-3xl bg-[#151515] border border-[rgba(233,216,189,0.22)] grid grid-cols-1 md:grid-cols-2 overflow-hidden relative"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-[#0B0B0B]/80 text-[#E9D8BD] hover:text-[#C5A16D]"
            aria-label="Close quick view"
          >
            <FiX className="w-4 h-4" />
          </button>

          <div className="bg-[#1C1B19] aspect-[4/5] md:aspect-auto">
            <img src={primaryImage} alt={product.name} className="w-full h-full object-cover" />
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {product.category?.name && (
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A16D]">
                  {product.category.name}
                </span>
              )}
              <h2 className="font-display text-3xl uppercase tracking-wide text-[#F5F0E8]">
                {product.name}
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-xl font-semibold text-[#E9D8BD]">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>
                {product.compare_at_price && (
                  <span className="text-sm text-[#A7A19A] line-through">
                    ₹{Number(product.compare_at_price).toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#A7A19A] leading-relaxed">{product.description}</p>

              <div className="pt-2">
                <p className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] mb-2.5">Select Size</p>
                <div className="flex flex-wrap gap-2">
                  {(product.sizes || []).map((s) => (
                    <button
                      key={s.size}
                      type="button"
                      disabled={s.stock <= 0}
                      onClick={() => {
                        setSelectedSize(s.size);
                        setError('');
                      }}
                      className={`px-4 py-2 text-xs uppercase tracking-wider border transition-colors ${
                        selectedSize === s.size
                          ? 'bg-[#E9D8BD] text-[#0B0B0B] border-[#E9D8BD] font-semibold'
                          : s.stock > 0
                          ? 'border-[rgba(233,216,189,0.22)] text-[#F5F0E8] hover:border-[#E9D8BD]'
                          : 'border-white/10 text-[#A7A19A]/30 line-through cursor-not-allowed'
                      }`}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
                {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleAdd}
                className="w-full py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors flex items-center justify-center gap-2"
              >
                <FiShoppingBag className="w-4 h-4" /> Add to Bag
              </button>
              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="w-full py-3 border border-[rgba(233,216,189,0.25)] text-xs uppercase tracking-[0.2em] text-[#E9D8BD] hover:bg-[#1C1B19] transition-colors flex items-center justify-center gap-2"
              >
                Full Details <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
