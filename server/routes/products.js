import express from 'express';
import db from '../db/database.js';

const router = express.Router();

export function hydrateProduct(product) {
  if (!product) return null;
  const images = db.prepare('SELECT id, url, alt, sort_order FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC').all(product.id);
  const sizes = db.prepare('SELECT id, size, stock FROM product_sizes WHERE product_id = ? ORDER BY id ASC').all(product.id);
  const category = product.category_id
    ? db.prepare('SELECT id, name, slug FROM categories WHERE id = ?').get(product.category_id)
    : null;
  let specifications = {};
  try {
    specifications = product.specifications ? JSON.parse(product.specifications) : {};
  } catch {
    specifications = {};
  }
  const totalStock = sizes.reduce((sum, s) => sum + s.stock, 0);
  return {
    ...product,
    is_published: Boolean(product.is_published),
    is_featured: Boolean(product.is_featured),
    is_sample: Boolean(product.is_sample),
    specifications,
    category,
    images,
    sizes,
    totalStock,
  };
}

// GET /api/products/categories
router.get('/categories', (_req, res) => {
  const categories = db.prepare('SELECT id, name, slug, description FROM categories ORDER BY name ASC').all();
  res.json({ categories });
});

// GET /api/products
router.get('/', (req, res) => {
  const { category, search, sort, minPrice, maxPrice, size, featured, inStock } = req.query;

  let query = `
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_published = 1
  `;
  const params = [];

  if (category && category !== 'all') {
    query += ' AND c.slug = ?';
    params.push(String(category));
  }
  if (featured === 'true') {
    query += ' AND p.is_featured = 1';
  }
  if (search) {
    query += ' AND (LOWER(p.name) LIKE ? OR LOWER(p.description) LIKE ?)';
    const term = `%${String(search).trim().toLowerCase()}%`;
    params.push(term, term);
  }
  if (minPrice !== undefined && minPrice !== '') {
    query += ' AND p.price >= ?';
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    query += ' AND p.price <= ?';
    params.push(Number(maxPrice));
  }

  switch (sort) {
    case 'price_asc':
      query += ' ORDER BY p.price ASC';
      break;
    case 'price_desc':
      query += ' ORDER BY p.price DESC';
      break;
    case 'featured':
      query += ' ORDER BY p.is_featured DESC, p.id DESC';
      break;
    default:
      query += ' ORDER BY p.id DESC';
      break;
  }

  const rows = db.prepare(query).all(...params);
  let products = rows.map(hydrateProduct);

  if (size && size !== 'all') {
    products = products.filter((p) => p.sizes.some((s) => s.size === String(size) && s.stock > 0));
  }
  if (inStock === 'true') {
    products = products.filter((p) => p.totalStock > 0);
  }

  res.json({ products });
});

// GET /api/products/:slug
router.get('/:slug', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE (slug = ? OR id = ?) AND is_published = 1')
    .get(req.params.slug, Number(req.params.slug) || -1);
  if (!row) {
    return res.status(404).json({ error: 'Product not found' });
  }
  const product = hydrateProduct(row);
  const relatedRows = db.prepare(`
    SELECT * FROM products
    WHERE is_published = 1 AND id != ?
    ORDER BY (category_id = ?) DESC, is_featured DESC, id DESC
    LIMIT 4
  `).all(product.id, product.category_id || -1);
  const related = relatedRows.map(hydrateProduct);

  return res.json({ product, related });
});

export default router;
