import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEye, FiShoppingBag } from 'react-icons/fi';
import { useCart } from '../../context/CartContext.jsx';

export default function ProductCard({ product, onQuickView }) {
  const { addItem } = useCart();
  const [hovered, setHovered] = useState(false);

  const primaryImage = product.images?.[0]?.url || '/assets/products/product-01-black-typography.webp';
  const secondaryImage = product.images?.[1]?.url || primaryImage;
  const availableSizes = (product.sizes || []).filter((s) => s.stock > 0);
  const defaultSize = availableSizes[0]?.size || 'L';

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (availableSizes.length === 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      size: defaultSize,
      quantity: 1,
      image: primaryImage,
      isCustom: false,
    });
  };

  return (
    <motion.article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="group flex flex-col bg-[#151515] border border-[rgba(233,216,189,0.14)] hover:border-[rgba(233,216,189,0.35)] transition-colors"
    >
      <Link to={`/product/${product.slug}`} className="relative aspect-[4/5] overflow-hidden bg-[#1C1B19]">
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover transition-all duration-500 ${
            hovered && secondaryImage !== primaryImage ? 'opacity-0 scale-105' : 'opacity-100 group-hover:scale-105'
          }`}
        />
        {secondaryImage !== primaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
              hovered ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
            }`}
          />
        )}

        {/* Status Badge */}
        {product.status && (
          <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#0B0B0B]/85 border border-[rgba(233,216,189,0.22)] text-[10px] uppercase tracking-[0.2em] text-[#E9D8BD]">
            {product.status}
          </span>
        )}

        {/* Hover Actions */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView?.(product);
            }}
            className="flex-1 py-2.5 bg-[#0B0B0B]/90 border border-[rgba(233,216,189,0.25)] text-[10px] uppercase tracking-[0.18em] text-[#F5F0E8] hover:bg-[#1C1B19] flex items-center justify-center gap-1.5"
          >
            <FiEye className="w-3.5 h-3.5" /> Quick View
          </button>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={availableSizes.length === 0}
            className="flex-1 py-2.5 bg-[#E9D8BD] text-[#0B0B0B] text-[10px] font-semibold uppercase tracking-[0.18em] hover:bg-[#C5A16D] flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <FiShoppingBag className="w-3.5 h-3.5" /> {availableSizes.length === 0 ? 'Sold Out' : `Add (${defaultSize})`}
          </button>
        </div>
      </Link>

      <div className="p-4 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/product/${product.slug}`} className="text-sm font-medium text-[#F5F0E8] hover:text-[#E9D8BD] transition-colors line-clamp-1">
            {product.name}
          </Link>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#E9D8BD]">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
            {product.compare_at_price && (
              <span className="text-xs text-[#A7A19A] line-through">
                ₹{Number(product.compare_at_price).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {(product.sizes || []).slice(0, 4).map((s) => (
              <span
                key={s.size}
                className={`text-[10px] px-1.5 py-0.5 border ${
                  s.stock > 0
                    ? 'border-[rgba(233,216,189,0.2)] text-[#A7A19A]'
                    : 'border-white/5 text-[#A7A19A]/30 line-through'
                }`}
              >
                {s.size}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
