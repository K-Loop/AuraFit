import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiMinus, FiPlus, FiShoppingBag, FiZoomIn } from 'react-icons/fi';
import SEO from '../../components/common/SEO.jsx';
import ProductCard from '../../components/product/ProductCard.jsx';
import QuickViewModal from '../../components/product/QuickViewModal.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { api } from '../../services/api.js';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    setLoading(true);
    setSelectedSize('');
    setQuantity(1);
    setActiveImage(0);
    api
      .get(`/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related || []);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleMouseMove = (e) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError('Please select a size before adding to your bag.');
      return;
    }
    setSizeError('');
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      size: selectedSize,
      quantity,
      image: product.images?.[0]?.url || '/assets/products/product-01-black-typography.webp',
      isCustom: false,
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-[540px] bg-[#151515] animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-4xl uppercase text-[#E9D8BD]">Product Not Found</h1>
        <Link to="/shop" className="inline-block px-6 py-3 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em]">
          Back to Shop
        </Link>
      </div>
    );
  }

  const images = product.images || [];
  const currentImg = images[activeImage]?.url || '/assets/products/product-01-black-typography.webp';
  const specs = product.specifications || {};

  return (
    <div className="py-10 sm:py-16">
      <SEO title={`${product.name} | AURA FIT`} description={product.description} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/shop" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A7A19A] hover:text-[#E9D8BD] mb-8">
          <FiArrowLeft className="w-3.5 h-3.5" /> Back to Shop
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div
              onClick={() => setZoomed((z) => !z)}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setZoomed(false)}
              className="relative aspect-[4/5] bg-[#1C1B19] border border-[rgba(233,216,189,0.16)] overflow-hidden cursor-zoom-in"
            >
              <img
                src={currentImg}
                alt={images[activeImage]?.alt || product.name}
                style={
                  zoomed
                    ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`, transform: 'scale(1.85)' }
                    : undefined
                }
                className="w-full h-full object-cover transition-transform duration-200"
              />
              <span className="absolute bottom-4 right-4 px-3 py-1.5 bg-[#0B0B0B]/80 border border-[rgba(233,216,189,0.2)] text-[10px] uppercase tracking-widest text-[#E9D8BD] inline-flex items-center gap-1.5">
                <FiZoomIn className="w-3.5 h-3.5" /> {zoomed ? 'Click to Reset' : 'Click to Zoom'}
              </span>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`aspect-[4/5] overflow-hidden border transition-colors ${
                      activeImage === idx ? 'border-[#C5A16D]' : 'border-[rgba(233,216,189,0.14)] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt={img.alt || product.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              {product.category?.name && (
                <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">
                  {product.category.name}
                </span>
              )}
              <h1 className="font-display text-4xl sm:text-5xl uppercase tracking-wide text-[#F5F0E8] mt-1">
                {product.name}
              </h1>
              <div className="flex items-center gap-3 mt-3">
                <span className="text-2xl font-semibold text-[#E9D8BD]">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>
                {product.compare_at_price && (
                  <span className="text-base text-[#A7A19A] line-through">
                    ₹{Number(product.compare_at_price).toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-[#A7A19A] leading-relaxed">{product.description}</p>

            {/* Size Selector */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD]">Select Size *</span>
                {selectedSize && (
                  <span className="text-xs text-[#C5A16D]">
                    {product.sizes.find((s) => s.size === selectedSize)?.stock || 0} in stock
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {(product.sizes || []).map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    disabled={s.stock <= 0}
                    onClick={() => {
                      setSelectedSize(s.size);
                      setSizeError('');
                    }}
                    className={`min-w-[52px] py-2.5 px-4 text-xs uppercase tracking-wider border transition-colors ${
                      selectedSize === s.size
                        ? 'bg-[#E9D8BD] text-[#0B0B0B] border-[#E9D8BD] font-semibold'
                        : s.stock > 0
                        ? 'border-[rgba(233,216,189,0.24)] text-[#F5F0E8] hover:border-[#E9D8BD]'
                        : 'border-white/10 text-[#A7A19A]/30 line-through cursor-not-allowed'
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
              {sizeError && <p className="text-xs text-red-400 mt-2">{sizeError}</p>}
            </div>

            {/* Quantity & Add */}
            <div className="flex items-stretch gap-3 pt-2">
              <div className="inline-flex items-center border border-[rgba(233,216,189,0.24)] bg-[#151515]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-3 text-[#A7A19A] hover:text-[#F5F0E8]"
                  aria-label="Decrease quantity"
                >
                  <FiMinus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm text-[#F5F0E8]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="px-3.5 py-3 text-[#A7A19A] hover:text-[#F5F0E8]"
                  aria-label="Increase quantity"
                >
                  <FiPlus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors flex items-center justify-center gap-2"
              >
                <FiShoppingBag className="w-4 h-4" /> Add to Bag
              </button>
            </div>

            {/* Specifications */}
            <div className="pt-6 border-t border-[rgba(233,216,189,0.14)] space-y-3">
              <h3 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold">
                Product Specifications
              </h3>
              <dl className="space-y-2 text-xs">
                {Object.entries(specs).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-1.5 border-b border-[rgba(233,216,189,0.08)]">
                    <dt className="uppercase tracking-wider text-[#A7A19A]">{k}</dt>
                    <dd className="text-[#F5F0E8] text-right">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[rgba(233,216,189,0.14)]">
            <h2 className="font-display text-3xl uppercase tracking-wide text-[#F5F0E8] mb-8">
              RELATED DROPS
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
              ))}
            </div>
          </section>
        )}
      </div>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
