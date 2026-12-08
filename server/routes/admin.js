import express from 'express';
import db from '../db/database.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadProductImage } from '../middleware/upload.js';
import { hydrateProduct } from './products.js';

const router = express.Router();
router.use(requireAdmin);

// GET /api/admin/overview
router.get('/overview', (_req, res) => {
  const totalOrders = db.prepare('SELECT COUNT(*) as c FROM orders').get().c;
  const pendingOrders = db.prepare("SELECT COUNT(*) as c FROM orders WHERE order_status IN ('PENDING', 'PROCESSING')").get().c;
  const totalProducts = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
  const publishedProducts = db.prepare('SELECT COUNT(*) as c FROM products WHERE is_published = 1').get().c;
  const totalCustomers = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  const totalRevenue = db.prepare("SELECT COALESCE(SUM(total), 0) as rev FROM orders WHERE order_status != 'CANCELLED'").get().rev;
  const pendingCustomizations = db.prepare("SELECT COUNT(*) as c FROM customization_requests WHERE status = 'NEW'").get().c;
  const newEnquiries = db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'NEW'").get().c;

  const lowStock = db.prepare(`
    SELECT p.id, p.name, ps.size, ps.stock
    FROM product_sizes ps
    JOIN products p ON p.id = ps.product_id
    WHERE ps.stock <= 5
    ORDER BY ps.stock ASC
    LIMIT 10
  `).all();

  const recentOrders = db.prepare(`
    SELECT id, order_number, customer_name, customer_email, total, payment_status, order_status, is_development_order, created_at
    FROM orders ORDER BY id DESC LIMIT 6
  `).all();

  res.json({
    stats: {
      totalOrders,
      pendingOrders,
      totalProducts,
      publishedProducts,
      totalCustomers,
      totalRevenue,
      pendingCustomizations,
      newEnquiries,
    },
    lowStock,
    recentOrders,
  });
});

// POST /api/admin/upload
router.post('/upload', (req, res) => {
  uploadProductImage.single('image')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Upload failed' });
    if (!req.file) return res.status(400).json({ error: 'No image file provided' });
    return res.status(201).json({ url: `/uploads/products/${req.file.filename}` });
  });
});

// Categories
router.get('/categories', (_req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY name ASC').all();
  res.json({ categories });
});

router.post('/categories', (req, res) => {
  const { name, description } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Category name is required' });
  const slug = String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  try {
    const result = db.prepare('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)')
      .run(String(name).trim(), slug, description || null);
    return res.status(201).json({ id: Number(result.lastInsertRowid), name: String(name).trim(), slug });
  } catch {
    return res.status(409).json({ error: 'Category already exists' });
  }
});

router.delete('/categories/:id', (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Products CRUD
router.get('/products', (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all();
  res.json({ products: rows.map(hydrateProduct) });
});

router.post('/products', (req, res) => {
  const {
    name,
    category_id,
    price,
    compare_at_price,
    description,
    specifications,
    status,
    is_published,
    is_featured,
    is_sample,
    images,
    sizes,
  } = req.body || {};

  if (!name || price === undefined || !description) {
    return res.status(400).json({ error: 'Product name, price, and description are required.' });
  }

  const baseSlug = String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  const result = db.prepare(`
    INSERT INTO products (name, slug, category_id, price, compare_at_price, description, specifications, status, is_published, is_featured, is_sample)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(name).trim(),
    slug,
    category_id ? Number(category_id) : null,
    Number(price),
    compare_at_price ? Number(compare_at_price) : null,
    String(description).trim(),
    specifications ? JSON.stringify(specifications) : JSON.stringify({}),
    status || 'AVAILABLE',
    is_published ? 1 : 0,
    is_featured ? 1 : 0,
    is_sample ? 1 : 0
  );

  const productId = Number(result.lastInsertRowid);

  if (Array.isArray(images)) {
    const insImg = db.prepare('INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)');
    images.forEach((img, i) => {
      if (img?.url) insImg.run(productId, img.url, img.alt || name, i);
    });
  }

  if (Array.isArray(sizes)) {
    const insSize = db.prepare('INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)');
    sizes.forEach((s) => {
      if (s?.size) insSize.run(productId, String(s.size).toUpperCase(), Number(s.stock) || 0);
    });
  }

  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  return res.status(201).json({ product: hydrateProduct(created) });
});

router.put('/products/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  const {
    name,
    category_id,
    price,
    compare_at_price,
    description,
    specifications,
    status,
    is_published,
    is_featured,
    is_sample,
    images,
    sizes,
  } = req.body || {};

  db.prepare(`
    UPDATE products SET
      name = ?, category_id = ?, price = ?, compare_at_price = ?, description = ?,
      specifications = ?, status = ?, is_published = ?, is_featured = ?, is_sample = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    name !== undefined ? String(name).trim() : existing.name,
    category_id !== undefined ? (category_id ? Number(category_id) : null) : existing.category_id,
    price !== undefined ? Number(price) : existing.price,
    compare_at_price !== undefined ? (compare_at_price ? Number(compare_at_price) : null) : existing.compare_at_price,
    description !== undefined ? String(description).trim() : existing.description,
    specifications !== undefined ? JSON.stringify(specifications) : existing.specifications,
    status !== undefined ? status : existing.status,
    is_published !== undefined ? (is_published ? 1 : 0) : existing.is_published,
    is_featured !== undefined ? (is_featured ? 1 : 0) : existing.is_featured,
    is_sample !== undefined ? (is_sample ? 1 : 0) : existing.is_sample,
    existing.id
  );

  if (Array.isArray(images)) {
    db.prepare('DELETE FROM product_images WHERE product_id = ?').run(existing.id);
    const insImg = db.prepare('INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)');
    images.forEach((img, i) => {
      if (img?.url) insImg.run(existing.id, img.url, img.alt || name || existing.name, i);
    });
  }

  if (Array.isArray(sizes)) {
    db.prepare('DELETE FROM product_sizes WHERE product_id = ?').run(existing.id);
    const insSize = db.prepare('INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)');
    sizes.forEach((s) => {
      if (s?.size) insSize.run(existing.id, String(s.size).toUpperCase(), Number(s.stock) || 0);
    });
  }

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(existing.id);
  return res.json({ product: hydrateProduct(updated) });
});

router.delete('/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Orders
router.get('/orders', (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const enriched = orders.map((o) => ({
    ...o,
    is_development_order: Boolean(o.is_development_order),
    items: getItems.all(o.id).map((it) => ({
      ...it,
      is_custom: Boolean(it.is_custom),
      customization_data: it.customization_data ? JSON.parse(it.customization_data) : null,
    })),
  }));
  res.json({ orders: enriched });
});

router.patch('/orders/:id', (req, res) => {
  const { order_status, payment_status, fulfilment_notes } = req.body || {};
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Order not found' });

  db.prepare(`
    UPDATE orders SET
      order_status = ?, payment_status = ?, fulfilment_notes = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    order_status || existing.order_status,
    payment_status || existing.payment_status,
    fulfilment_notes !== undefined ? fulfilment_notes : existing.fulfilment_notes,
    existing.id
  );

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(existing.id);
  res.json({ order: updated });
});

// Customization Requests
router.get('/customizations', (_req, res) => {
  const requests = db.prepare('SELECT * FROM customization_requests ORDER BY id DESC').all();
  res.json({ requests });
});

router.patch('/customizations/:id', (req, res) => {
  const { status } = req.body || {};
  db.prepare('UPDATE customization_requests SET status = ? WHERE id = ?').run(status || 'REVIEWED', req.params.id);
  const updated = db.prepare('SELECT * FROM customization_requests WHERE id = ?').get(req.params.id);
  res.json({ request: updated });
});

// Enquiries & Newsletter
router.get('/enquiries', (_req, res) => {
  const enquiries = db.prepare('SELECT * FROM enquiries ORDER BY id DESC').all();
  const subscribers = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY id DESC').all();
  res.json({ enquiries, subscribers });
});

router.patch('/enquiries/:id', (req, res) => {
  const { status } = req.body || {};
  db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status || 'RESOLVED', req.params.id);
  res.json({ updated: true });
});

// Content Management (CMS)
router.put('/content/:section', (req, res) => {
  const section = req.params.section;
  const payload = req.body;
  if (!payload || typeof payload !== 'object') {
    return res.status(400).json({ error: 'Invalid content payload' });
  }
  db.prepare(`
    INSERT INTO site_content (section_key, content_json, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(section_key) DO UPDATE SET
      content_json = excluded.content_json,
      updated_at = CURRENT_TIMESTAMP
  `).run(section, JSON.stringify(payload));
  res.json({ section, content: payload });
});

export default router;
