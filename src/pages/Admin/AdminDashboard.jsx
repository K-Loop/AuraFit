import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBox,
  FiEdit,
  FiExternalLink,
  FiGrid,
  FiImage,
  FiLogOut,
  FiMail,
  FiPlus,
  FiShoppingCart,
  FiTrash2,
  FiUpload,
} from 'react-icons/fi';
import SEO from '../../components/common/SEO.jsx';
import BrandLogo from '../../components/common/BrandLogo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSiteContent } from '../../context/ContentContext.jsx';
import { api } from '../../services/api.js';

const TABS = [
  { id: 'overview', label: 'Overview', Icon: FiGrid },
  { id: 'products', label: 'Products', Icon: FiBox },
  { id: 'orders', label: 'Orders', Icon: FiShoppingCart },
  { id: 'custom', label: 'Custom Orders', Icon: FiImage },
  { id: 'cms', label: 'Site Content', Icon: FiEdit },
  { id: 'enquiries', label: 'Enquiries', Icon: FiMail },
];

export default function AdminDashboard() {
  const { admin, loading: authLoading, loginAdmin, logoutAdmin } = useAuth();
  const { content, refreshContent } = useSiteContent();

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [tab, setTab] = useState('overview');

  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [toast, setToast] = useState('');

  // Product Form Modal State
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category_id: '',
    price: 799,
    compare_at_price: '',
    description: '',
    status: 'NEW DROP',
    is_published: true,
    is_featured: false,
    imageUrl: '',
    sizes: [
      { size: 'S', stock: 10 },
      { size: 'M', stock: 15 },
      { size: 'L', stock: 15 },
      { size: 'XL', stock: 10 },
      { size: 'XXL', stock: 5 },
    ],
  });
  const [newCategoryName, setNewCategoryName] = useState('');

  // CMS Form State
  const [cmsHero, setCmsHero] = useState(content.hero || {});
  const [cmsPromo, setCmsPromo] = useState(content.promo || {});
  const [cmsStory, setCmsStory] = useState(content.story || {});
  const [cmsContact, setCmsContact] = useState(content.contact || {});
  const [cmsFooter, setCmsFooter] = useState(content.footer || {});
  const [cmsSeo, setCmsSeo] = useState(content.seo || {});

  useEffect(() => {
    setCmsHero(content.hero || {});
    setCmsPromo(content.promo || {});
    setCmsStory(content.story || {});
    setCmsContact(content.contact || {});
    setCmsFooter(content.footer || {});
    setCmsSeo(content.seo || {});
  }, [content]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadAdminData = useCallback(async () => {
    if (!admin) return;
    try {
      const [ov, pr, ca, or, cu, en] = await Promise.all([
        api.get('/admin/overview', 'aurafit_admin_token'),
        api.get('/admin/products', 'aurafit_admin_token'),
        api.get('/admin/categories', 'aurafit_admin_token'),
        api.get('/admin/orders', 'aurafit_admin_token'),
        api.get('/admin/customizations', 'aurafit_admin_token'),
        api.get('/admin/enquiries', 'aurafit_admin_token'),
      ]);
      setOverview(ov);
      setProducts(pr.products || []);
      setCategories(ca.categories || []);
      setOrders(or.orders || []);
      setCustomRequests(cu.requests || []);
      setEnquiries(en.enquiries || []);
      setSubscribers(en.subscribers || []);
    } catch (err) {
      notify(err.message);
    }
  }, [admin]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      await loginAdmin(loginForm.email, loginForm.password);
    } catch (err) {
      setLoginError(err.message);
    }
  };

  const openNewProduct = () => {
    setEditingProduct('new');
    setProductForm({
      name: '',
      category_id: categories[0]?.id || '',
      price: 799,
      compare_at_price: '',
      description: '',
      status: 'NEW DROP',
      is_published: true,
      is_featured: false,
      imageUrl: '/assets/products/product-01-black-typography.webp',
      sizes: [
        { size: 'S', stock: 10 },
        { size: 'M', stock: 15 },
        { size: 'L', stock: 15 },
        { size: 'XL', stock: 10 },
        { size: 'XXL', stock: 5 },
      ],
    });
  };

  const openEditProduct = (p) => {
    setEditingProduct(p.id);
    setProductForm({
      name: p.name,
      category_id: p.category_id || '',
      price: p.price,
      compare_at_price: p.compare_at_price || '',
      description: p.description,
      status: p.status || 'AVAILABLE',
      is_published: p.is_published,
      is_featured: p.is_featured,
      imageUrl: p.images?.[0]?.url || '',
      sizes: p.sizes?.length ? p.sizes : [{ size: 'M', stock: 10 }, { size: 'L', stock: 10 }],
    });
  };

  const handleProductImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await api.post('/admin/upload', fd, 'aurafit_admin_token');
      setProductForm((prev) => ({ ...prev, imageUrl: res.url }));
      notify('Product image uploaded');
    } catch (err) {
      notify(err.message);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      category_id: productForm.category_id || null,
      price: Number(productForm.price),
      compare_at_price: productForm.compare_at_price ? Number(productForm.compare_at_price) : null,
      description: productForm.description,
      status: productForm.status,
      is_published: productForm.is_published,
      is_featured: productForm.is_featured,
      images: productForm.imageUrl ? [{ url: productForm.imageUrl, alt: productForm.name }] : [],
      sizes: productForm.sizes,
    };

    try {
      if (editingProduct === 'new') {
        await api.post('/admin/products', payload, 'aurafit_admin_token');
        notify('Product created');
      } else {
        await api.put(`/admin/products/${editingProduct}`, payload, 'aurafit_admin_token');
        notify('Product updated');
      }
      setEditingProduct(null);
      loadAdminData();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    await api.delete(`/admin/products/${id}`, 'aurafit_admin_token');
    notify('Product deleted');
    loadAdminData();
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await api.post('/admin/categories', { name: newCategoryName.trim() }, 'aurafit_admin_token');
      setNewCategoryName('');
      notify('Category added');
      loadAdminData();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleUpdateOrder = async (orderId, updates) => {
    await api.patch(`/admin/orders/${orderId}`, updates, 'aurafit_admin_token');
    notify('Order updated');
    loadAdminData();
  };

  const handleUpdateCustomStatus = async (id, status) => {
    await api.patch(`/admin/customizations/${id}`, { status }, 'aurafit_admin_token');
    notify('Customization request updated');
    loadAdminData();
  };

  const handleSaveCms = async (section, data) => {
    await api.put(`/admin/content/${section}`, data, 'aurafit_admin_token');
    await refreshContent();
    notify(`Updated "${section}" section on live site`);
  };

  if (authLoading) {
    return <div className="min-h-screen bg-[#0B0B0B] flex items-center justify-center text-xs uppercase tracking-widest text-[#A7A19A]">Loading Admin...</div>;
  }

  if (!admin) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] flex items-center justify-center p-4">
        <SEO title="Admin Sign In | AURA FIT" />
        <div className="w-full max-w-md bg-[#151515] border border-[rgba(233,216,189,0.2)] p-8 space-y-6">
          <div className="flex flex-col items-center gap-3">
            <BrandLogo size="md" to="/" />
            <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">Protected Admin Studio</span>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-[#A7A19A] mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-[#A7A19A] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
              />
            </div>
            {loginError && <p className="text-xs text-red-400">{loginError}</p>}
            <button
              type="submit"
              className="w-full py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="text-center">
            <Link to="/" className="text-xs text-[#A7A19A] hover:text-[#E9D8BD]">
              ← Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F0E8]">
      <SEO title="Admin Dashboard | AURA FIT" />

      {/* Top Bar */}
      <header className="bg-[#151515] border-b border-[rgba(233,216,189,0.16)] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BrandLogo size="sm" to="/" />
          <span className="text-xs uppercase tracking-[0.2em] text-[#C5A16D] border-l border-[rgba(233,216,189,0.2)] pl-4">
            Admin Studio
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/" className="text-xs uppercase tracking-wider text-[#A7A19A] hover:text-[#E9D8BD] inline-flex items-center gap-1.5">
            View Site <FiExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={logoutAdmin}
            className="px-4 py-2 border border-[rgba(233,216,189,0.25)] text-xs uppercase tracking-wider text-[#E9D8BD] hover:bg-[#1C1B19] inline-flex items-center gap-2"
          >
            <FiLogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#E9D8BD] text-[#0B0B0B] px-5 py-3 text-xs font-semibold uppercase tracking-wider shadow-2xl">
          {toast}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[rgba(233,216,189,0.14)] pb-4 mb-8">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.18em] inline-flex items-center gap-2 border transition-colors ${
                tab === id
                  ? 'bg-[#E9D8BD] text-[#0B0B0B] border-[#E9D8BD] font-semibold'
                  : 'bg-[#151515] border-[rgba(233,216,189,0.16)] text-[#A7A19A] hover:text-[#F5F0E8]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && overview && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                ['Total Revenue', `₹${Number(overview.stats.totalRevenue).toLocaleString('en-IN')}`],
                ['Total Orders', overview.stats.totalOrders],
                ['Pending Orders', overview.stats.pendingOrders],
                ['Published Products', `${overview.stats.publishedProducts} / ${overview.stats.totalProducts}`],
                ['Customers', overview.stats.totalCustomers],
                ['New Custom Requests', overview.stats.pendingCustomizations],
                ['New Enquiries', overview.stats.newEnquiries],
                ['Subscribers', subscribers.length],
              ].map(([label, value]) => (
                <div key={label} className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#A7A19A]">{label}</p>
                  <p className="font-display text-3xl text-[#E9D8BD] mt-2">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-6 space-y-4">
                <h2 className="font-display text-2xl uppercase text-[#E9D8BD]">Recent Orders</h2>
                {overview.recentOrders.length === 0 ? (
                  <p className="text-xs text-[#A7A19A]">No orders recorded yet.</p>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {overview.recentOrders.map((o) => (
                      <div key={o.id} className="flex justify-between p-3 bg-[#0B0B0B] border border-[rgba(233,216,189,0.1)]">
                        <div>
                          <p className="text-[#E9D8BD] font-semibold">#{o.order_number}</p>
                          <p className="text-[#A7A19A]">{o.customer_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[#F5F0E8]">₹{o.total}</p>
                          <p className="text-[#C5A16D]">{o.order_status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-6 space-y-4">
                <h2 className="font-display text-2xl uppercase text-[#E9D8BD]">Low Stock Alerts (≤ 5)</h2>
                {overview.lowStock.length === 0 ? (
                  <p className="text-xs text-[#A7A19A]">All product sizes are well stocked.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {overview.lowStock.map((ls, idx) => (
                      <div key={idx} className="flex justify-between p-3 bg-[#0B0B0B] border border-[rgba(233,216,189,0.1)]">
                        <span className="text-[#F5F0E8]">{ls.name} ({ls.size})</span>
                        <span className="text-red-400 font-semibold">{ls.stock} left</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-3xl uppercase text-[#E9D8BD]">Catalogue &amp; Categories</h2>
              <button
                type="button"
                onClick={openNewProduct}
                className="px-5 py-2.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] inline-flex items-center gap-2"
              >
                <FiPlus className="w-4 h-4" /> Add Product
              </button>
            </div>

            {/* Category Manager */}
            <div className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-5 space-y-4">
              <form onSubmit={handleAddCategory} className="flex flex-wrap gap-3">
                <input
                  type="text"
                  placeholder="New Category Name..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-2 text-xs text-[#F5F0E8]"
                />
                <button type="submit" className="px-4 py-2 bg-[#1C1B19] border border-[rgba(233,216,189,0.3)] text-xs uppercase tracking-wider text-[#E9D8BD]">
                  Add Category
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <span key={c.id} className="px-3 py-1 bg-[#0B0B0B] border border-[rgba(233,216,189,0.16)] text-xs text-[#A7A19A]">
                    {c.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Product Editor Form */}
            {editingProduct && (
              <form onSubmit={handleSaveProduct} className="bg-[#151515] border border-[#C5A16D]/50 p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-display text-2xl uppercase text-[#E9D8BD]">
                    {editingProduct === 'new' ? 'Create Product' : 'Edit Product'}
                  </h3>
                  <button type="button" onClick={() => setEditingProduct(null)} className="text-xs text-[#A7A19A] hover:text-[#F5F0E8]">
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Product Name *"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2.5 text-sm text-[#F5F0E8]"
                  />
                  <select
                    value={productForm.category_id}
                    onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                    className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2.5 text-sm text-[#F5F0E8]"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    required
                    placeholder="Price (INR) *"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2.5 text-sm text-[#F5F0E8]"
                  />
                </div>

                <textarea
                  rows={3}
                  required
                  placeholder="Product Description *"
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2.5 text-sm text-[#F5F0E8]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Image URL"
                      value={productForm.imageUrl}
                      onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                      className="flex-1 bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
                    />
                    <label className="px-3 py-2 bg-[#1C1B19] border border-[rgba(233,216,189,0.25)] text-xs text-[#E9D8BD] cursor-pointer inline-flex items-center gap-1.5">
                      <FiUpload className="w-3.5 h-3.5" /> Upload
                      <input type="file" accept="image/*" onChange={handleProductImageUpload} className="hidden" />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={productForm.is_published}
                        onChange={(e) => setProductForm({ ...productForm, is_published: e.target.checked })}
                      />
                      Published
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={productForm.is_featured}
                        onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })}
                      />
                      Featured Drop
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {productForm.sizes.map((s, idx) => (
                    <div key={s.size} className="flex items-center gap-1.5 bg-[#0B0B0B] border border-[rgba(233,216,189,0.18)] px-3 py-1.5 text-xs">
                      <span className="text-[#E9D8BD]">{s.size}:</span>
                      <input
                        type="number"
                        min={0}
                        value={s.stock}
                        onChange={(e) => {
                          const next = [...productForm.sizes];
                          next[idx] = { ...next[idx], stock: Number(e.target.value) };
                          setProductForm({ ...productForm, sizes: next });
                        }}
                        className="w-14 bg-transparent text-[#F5F0E8] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <button type="submit" className="px-6 py-3 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em]">
                  Save Product
                </button>
              </form>
            )}

            {/* Product List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((p) => (
                <div key={p.id} className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-4 flex gap-4 items-center">
                  <img src={p.images?.[0]?.url || '/assets/products/product-01-black-typography.webp'} alt={p.name} className="w-20 h-24 object-cover bg-[#1C1B19]" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-[#F5F0E8] truncate">{p.name}</h3>
                    <p className="text-xs text-[#C5A16D]">₹{p.price} • Stock: {p.totalStock}</p>
                    <p className="text-[11px] text-[#A7A19A] mt-1">
                      {p.is_published ? 'Published' : 'Draft'} {p.is_featured ? '• Featured' : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openEditProduct(p)} className="p-2 border border-[rgba(233,216,189,0.2)] text-[#E9D8BD]" aria-label="Edit">
                      <FiEdit className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => handleDeleteProduct(p.id)} className="p-2 border border-red-500/30 text-red-400" aria-label="Delete">
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <h2 className="font-display text-3xl uppercase text-[#E9D8BD]">Order Management</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-[#A7A19A]">No orders found.</p>
            ) : (
              orders.map((o) => (
                <div key={o.id} className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 space-y-4">
                  <div className="flex flex-wrap justify-between gap-4 border-b border-[rgba(233,216,189,0.1)] pb-4">
                    <div>
                      <p className="font-display text-2xl text-[#E9D8BD]">#{o.order_number}</p>
                      <p className="text-xs text-[#A7A19A]">
                        {o.customer_name} • {o.customer_email} • {o.customer_phone}
                      </p>
                      <p className="text-xs text-[#A7A19A] mt-1">
                        {o.address_line1}, {o.city}, {o.state} - {o.pincode}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={o.order_status}
                        onChange={(e) => handleUpdateOrder(o.id, { order_status: e.target.value })}
                        className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
                      >
                        {['PENDING', 'CONFIRMED', 'PRINTING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                      <select
                        value={o.payment_status}
                        onChange={(e) => handleUpdateOrder(o.id, { payment_status: e.target.value })}
                        className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#C5A16D]"
                      >
                        {['PENDING', 'DEV_MODE_UNPAID', 'COD_PENDING', 'PAID', 'REFUNDED'].map((ps) => (
                          <option key={ps} value={ps}>{ps}</option>
                        ))}
                      </select>
                      <span className="text-base font-semibold text-[#E9D8BD]">₹{o.total}</span>
                    </div>
                  </div>
                  <div className="space-y-1 text-xs text-[#A7A19A]">
                    {o.items.map((it) => (
                      <p key={it.id}>
                        • {it.product_name} ({it.size}) × {it.quantity} — ₹{it.unit_price * it.quantity}
                      </p>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* CUSTOM ORDERS TAB */}
        {tab === 'custom' && (
          <div className="space-y-4">
            <h2 className="font-display text-3xl uppercase text-[#E9D8BD]">Custom Print Requests</h2>
            {customRequests.length === 0 ? (
              <p className="text-sm text-[#A7A19A]">No customization requests yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customRequests.map((req) => (
                  <div key={req.id} className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-5 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-semibold text-[#E9D8BD]">
                          {req.order_number ? `Order #${req.order_number}` : `Request #${req.id}`}
                        </p>
                        <p className="text-xs text-[#A7A19A]">
                          {req.customer_name || 'Guest'} • {req.customer_phone || req.customer_email || ''}
                        </p>
                      </div>
                      <select
                        value={req.status}
                        onChange={(e) => handleUpdateCustomStatus(req.id, e.target.value)}
                        className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-2.5 py-1.5 text-xs text-[#F5F0E8]"
                      >
                        {['NEW', 'REVIEWED', 'IN_PRODUCTION', 'COMPLETED'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <p className="text-xs text-[#F5F0E8]">
                      {req.garment_type} • {req.garment_color} • Size {req.size} • Placement: {req.placement}
                    </p>
                    {req.instructions && <p className="text-xs text-[#C5A16D]">Instructions: {req.instructions}</p>}
                    {req.artwork_url && (
                      <div className="pt-2">
                        <img src={req.artwork_url} alt="Customer uploaded artwork" className="h-28 object-contain bg-[#0B0B0B] p-2 border border-[rgba(233,216,189,0.14)]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SITE CONTENT CMS TAB */}
        {tab === 'cms' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hero CMS */}
            <div className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 space-y-4">
              <h3 className="font-display text-2xl uppercase text-[#E9D8BD]">Hero Section</h3>
              <input
                type="text"
                placeholder="Announcement Bar"
                value={cmsHero.announcement || ''}
                onChange={(e) => setCmsHero({ ...cmsHero, announcement: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Heading Line 1"
                  value={cmsHero.headingLine1 || ''}
                  onChange={(e) => setCmsHero({ ...cmsHero, headingLine1: e.target.value })}
                  className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
                />
                <input
                  type="text"
                  placeholder="Heading Line 2"
                  value={cmsHero.headingLine2 || ''}
                  onChange={(e) => setCmsHero({ ...cmsHero, headingLine2: e.target.value })}
                  className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
                />
              </div>
              <input
                type="text"
                placeholder="Hero Description"
                value={cmsHero.description || ''}
                onChange={(e) => setCmsHero({ ...cmsHero, description: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <button
                type="button"
                onClick={() => handleSaveCms('hero', cmsHero)}
                className="px-5 py-2.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-widest"
              >
                Save Hero Content
              </button>
            </div>

            {/* Promo & Story CMS */}
            <div className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 space-y-4">
              <h3 className="font-display text-2xl uppercase text-[#E9D8BD]">Promo &amp; Brand Story</h3>
              <input
                type="text"
                placeholder="Promo Heading"
                value={cmsPromo.heading || ''}
                onChange={(e) => setCmsPromo({ ...cmsPromo, heading: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <textarea
                rows={3}
                placeholder="Brand Story"
                value={cmsStory.body || ''}
                onChange={(e) => setCmsStory({ ...cmsStory, body: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleSaveCms('promo', cmsPromo)}
                  className="px-4 py-2 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-widest"
                >
                  Save Promo
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveCms('story', cmsStory)}
                  className="px-4 py-2 border border-[rgba(233,216,189,0.3)] text-xs uppercase tracking-widest text-[#E9D8BD]"
                >
                  Save Story
                </button>
              </div>
            </div>

            {/* Contact & Footer CMS */}
            <div className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 space-y-4">
              <h3 className="font-display text-2xl uppercase text-[#E9D8BD]">Contact &amp; Footer</h3>
              <input
                type="text"
                placeholder="Phone"
                value={cmsContact.phone || ''}
                onChange={(e) => setCmsContact({ ...cmsContact, phone: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <input
                type="text"
                placeholder="Location"
                value={cmsContact.location || ''}
                onChange={(e) => setCmsContact({ ...cmsContact, location: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <input
                type="text"
                placeholder="Footer Copyright"
                value={cmsFooter.copyright || ''}
                onChange={(e) => setCmsFooter({ ...cmsFooter, copyright: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleSaveCms('contact', cmsContact)}
                  className="px-4 py-2 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-widest"
                >
                  Save Contact
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveCms('footer', cmsFooter)}
                  className="px-4 py-2 border border-[rgba(233,216,189,0.3)] text-xs uppercase tracking-widest text-[#E9D8BD]"
                >
                  Save Footer
                </button>
              </div>
            </div>

            {/* SEO CMS */}
            <div className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 space-y-4">
              <h3 className="font-display text-2xl uppercase text-[#E9D8BD]">SEO Metadata</h3>
              <input
                type="text"
                placeholder="Site Title"
                value={cmsSeo.siteTitle || ''}
                onChange={(e) => setCmsSeo({ ...cmsSeo, siteTitle: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <textarea
                rows={3}
                placeholder="Meta Description"
                value={cmsSeo.metaDescription || ''}
                onChange={(e) => setCmsSeo({ ...cmsSeo, metaDescription: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <button
                type="button"
                onClick={() => handleSaveCms('seo', cmsSeo)}
                className="px-5 py-2.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-widest"
              >
                Save SEO Metadata
              </button>
            </div>
          </div>
        )}

        {/* ENQUIRIES TAB */}
        {tab === 'enquiries' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-4">
              <h2 className="font-display text-3xl uppercase text-[#E9D8BD]">Customer Enquiries</h2>
              {enquiries.length === 0 ? (
                <p className="text-sm text-[#A7A19A]">No enquiries yet.</p>
              ) : (
                enquiries.map((enq) => (
                  <div key={enq.id} className="bg-[#151515] border border-[rgba(233,216,189,0.14)] p-5 space-y-2">
                    <div className="flex justify-between">
                      <p className="text-sm font-semibold text-[#E9D8BD]">{enq.subject}</p>
                      <span className="text-[10px] uppercase tracking-widest text-[#C5A16D]">{enq.enquiry_type}</span>
                    </div>
                    <p className="text-xs text-[#A7A19A]">
                      {enq.name} • {enq.email} {enq.phone ? `• ${enq.phone}` : ''}
                    </p>
                    <p className="text-sm text-[#F5F0E8] pt-1">{enq.message}</p>
                  </div>
                ))
              )}
            </div>
            <div className="lg:col-span-4 bg-[#151515] border border-[rgba(233,216,189,0.14)] p-5 space-y-3 self-start">
              <h3 className="font-display text-2xl uppercase text-[#E9D8BD]">Newsletter ({subscribers.length})</h3>
              <div className="space-y-1.5 text-xs text-[#A7A19A]">
                {subscribers.map((s) => (
                  <p key={s.id}>{s.email}</p>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
