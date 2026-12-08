import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiSliders, FiX } from 'react-icons/fi';
import SEO from '../../components/common/SEO.jsx';
import ProductCard from '../../components/product/ProductCard.jsx';
import QuickViewModal from '../../components/product/QuickViewModal.jsx';
import { api } from '../../services/api.js';

const SIZES = ['all', 'S', 'M', 'L', 'XL', 'XXL'];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState('newest');
  const [size, setSize] = useState('all');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    api.get('/products/categories').then((res) => setCategories(res.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    if (sort) params.set('sort', sort);
    if (size && size !== 'all') params.set('size', size);
    if (maxPrice < 2000) params.set('maxPrice', String(maxPrice));
    if (inStockOnly) params.set('inStock', 'true');

    api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        if (active) setProducts(res.products || []);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, search, sort, size, maxPrice, inStockOnly]);

  const handleCategoryChange = (slug) => {
    setCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  return (
    <div className="py-12 sm:py-16">
      <SEO
        title="Shop Graphic Tees & Drops | AURA FIT"
        description="Explore AURA FIT graphic T-shirts, oversized streetwear, and custom printed apparel."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[rgba(233,216,189,0.14)] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">CATALOGUE</span>
            <h1 className="font-display text-5xl sm:text-6xl uppercase tracking-wide text-[#E9D8BD] mt-1">
              SHOP THE DROPS
            </h1>
            <p className="text-xs text-[#A7A19A] mt-2">
              Showing sample catalogue items until official AURA FIT product inventory is finalized.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <FiSearch className="w-4 h-4 text-[#A7A19A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tees..."
                className="w-full bg-[#151515] border border-[rgba(233,216,189,0.2)] pl-9 pr-3 py-2.5 text-xs text-[#F5F0E8] placeholder-[#A7A19A] focus:outline-none focus:border-[#C5A16D]"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="bg-[#151515] border border-[rgba(233,216,189,0.2)] px-3 py-2.5 text-xs text-[#E9D8BD] focus:outline-none focus:border-[#C5A16D]"
            >
              <option value="newest">Newest Drops</option>
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="lg:hidden px-4 py-2.5 bg-[#151515] border border-[rgba(233,216,189,0.2)] text-xs uppercase tracking-widest text-[#E9D8BD] inline-flex items-center gap-2"
            >
              <FiSliders className="w-3.5 h-3.5" /> Filters
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Filters */}
          <aside className={`lg:col-span-3 space-y-8 ${filtersOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-5 space-y-6">
              <div className="flex items-center justify-between lg:hidden">
                <span className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD]">Filters</span>
                <button type="button" onClick={() => setFiltersOpen(false)} className="text-[#A7A19A]">
                  <FiX className="w-4 h-4" />
                </button>
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold mb-3">
                  Categories
                </h3>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleCategoryChange('all')}
                    className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                      category === 'all'
                        ? 'bg-[#E9D8BD] text-[#0B0B0B] font-semibold'
                        : 'text-[#A7A19A] hover:text-[#F5F0E8] hover:bg-[#1C1B19]'
                    }`}
                  >
                    All Drops
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(cat.slug)}
                      className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                        category === cat.slug
                          ? 'bg-[#E9D8BD] text-[#0B0B0B] font-semibold'
                          : 'text-[#A7A19A] hover:text-[#F5F0E8] hover:bg-[#1C1B19]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Filter */}
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold mb-3">
                  Size
                </h3>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`px-3 py-1.5 text-xs uppercase border transition-colors ${
                        size === s
                          ? 'bg-[#E9D8BD] text-[#0B0B0B] border-[#E9D8BD] font-semibold'
                          : 'border-[rgba(233,216,189,0.2)] text-[#A7A19A] hover:text-[#F5F0E8]'
                      }`}
                    >
                      {s === 'all' ? 'All' : s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD] font-semibold">
                    Max Price
                  </h3>
                  <span className="text-xs text-[#C5A16D]">₹{maxPrice}</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={2000}
                  step={50}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#C5A16D]"
                />
              </div>

              {/* Availability */}
              <label className="flex items-center gap-2.5 text-xs text-[#A7A19A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#C5A16D]"
                />
                <span>In stock only</span>
              </label>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="aspect-[4/5] bg-[#151515] animate-pulse border border-[rgba(233,216,189,0.08)]" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-12 text-center space-y-4">
                <p className="text-sm text-[#A7A19A]">No products matched your selected filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    handleCategoryChange('all');
                    setSearch('');
                    setSize('all');
                    setMaxPrice(2000);
                    setInStockOnly(false);
                  }}
                  className="px-6 py-2.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
