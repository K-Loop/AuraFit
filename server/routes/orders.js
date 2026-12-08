import express from 'express';
import crypto from 'node:crypto';
import db from '../db/database.js';
import { env, isPaymentConfigured } from '../config/env.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/orders/config
router.get('/config', (_req, res) => {
  res.json({
    paymentConfigured: isPaymentConfigured(),
    paymentProvider: env.paymentProvider,
    razorpayKeyId: isPaymentConfigured() ? env.razorpayKeyId : null,
    shippingConfigured: env.shippingConfigured,
    shippingFlatRate: env.shippingFlatRate,
    freeShippingThreshold: env.freeShippingThreshold,
  });
});

// POST /api/orders
router.post('/', optionalAuth, async (req, res) => {
  const { customer, address, items, paymentMethod } = req.body || {};

  if (!customer?.name || !customer?.email || !customer?.phone) {
    return res.status(400).json({ error: 'Customer name, email, and phone are required.' });
  }
  if (!address?.line1 || !address?.city || !address?.state || !address?.pincode) {
    return res.status(400).json({ error: 'Complete delivery address (line 1, city, state, pincode) is required.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  let subtotal = 0;
  const validatedItems = [];

  for (const item of items) {
    const qty = Math.max(1, Math.min(50, Number(item.quantity) || 1));
    if (item.isCustom) {
      const customUnitPrice = 949;
      subtotal += customUnitPrice * qty;
      validatedItems.push({
        product_id: null,
        product_name: item.name || 'Custom Personalized Tee',
        size: item.size || 'L',
        quantity: qty,
        unit_price: customUnitPrice,
        is_custom: 1,
        customization_data: item.customization || null,
      });
    } else {
      const product = db.prepare('SELECT id, name, price, is_published FROM products WHERE id = ?').get(item.productId);
      if (!product || !product.is_published) {
        return res.status(400).json({ error: `Product "${item.name || item.productId}" is unavailable.` });
      }
      const sizeRow = db.prepare('SELECT stock FROM product_sizes WHERE product_id = ? AND size = ?').get(product.id, item.size);
      if (!sizeRow || sizeRow.stock < qty) {
        return res.status(400).json({ error: `Insufficient stock for "${product.name}" in size ${item.size}.` });
      }
      subtotal += product.price * qty;
      validatedItems.push({
        product_id: product.id,
        product_name: product.name,
        size: item.size,
        quantity: qty,
        unit_price: product.price,
        is_custom: 0,
        customization_data: null,
      });
    }
  }

  let shippingCost = 0;
  if (env.shippingConfigured) {
    shippingCost = env.freeShippingThreshold > 0 && subtotal >= env.freeShippingThreshold ? 0 : env.shippingFlatRate;
  }
  const total = subtotal + shippingCost;
  const orderNumber = `AF-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  const paymentConfigured = isPaymentConfigured();
  const isDevelopmentOrder = !paymentConfigured;
  const initialPaymentStatus = paymentMethod === 'ONLINE'
    ? (paymentConfigured ? 'AWAITING_PAYMENT' : 'DEV_MODE_UNPAID')
    : 'COD_PENDING';

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_number, user_id, customer_name, customer_email, customer_phone,
      address_line1, address_line2, city, state, pincode,
      subtotal, shipping_cost, total, payment_method, payment_status, order_status, is_development_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const orderRes = insertOrder.run(
    orderNumber,
    req.user?.role === 'customer' ? req.user.id : null,
    String(customer.name).trim(),
    String(customer.email).trim().toLowerCase(),
    String(customer.phone).trim(),
    String(address.line1).trim(),
    address.line2 ? String(address.line2).trim() : null,
    String(address.city).trim(),
    String(address.state).trim(),
    String(address.pincode).trim(),
    subtotal,
    shippingCost,
    total,
    paymentMethod || 'ONLINE',
    initialPaymentStatus,
    'PENDING',
    isDevelopmentOrder ? 1 : 0
  );

  const orderId = Number(orderRes.lastInsertRowid);

  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, product_name, size, quantity, unit_price, is_custom, customization_data)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const decrementStock = db.prepare('UPDATE product_sizes SET stock = stock - ? WHERE product_id = ? AND size = ?');
  const insertCustomReq = db.prepare(`
    INSERT INTO customization_requests
    (order_id, order_number, customer_name, customer_email, customer_phone, garment_type, garment_color, size, placement, artwork_url, position_x, position_y, scale, instructions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const vi of validatedItems) {
    insertItem.run(
      orderId,
      vi.product_id,
      vi.product_name,
      vi.size,
      vi.quantity,
      vi.unit_price,
      vi.is_custom,
      vi.customization_data ? JSON.stringify(vi.customization_data) : null
    );
    if (vi.product_id) {
      decrementStock.run(vi.quantity, vi.product_id, vi.size);
    }
    if (vi.is_custom && vi.customization_data) {
      const c = vi.customization_data;
      insertCustomReq.run(
        orderId,
        orderNumber,
        String(customer.name).trim(),
        String(customer.email).trim().toLowerCase(),
        String(customer.phone).trim(),
        c.garmentType || 'Oversized Tee',
        c.colorName || c.color || 'Obsidian Black',
        vi.size,
        c.placement || 'front',
        c.artworkUrl || null,
        Number(c.positionX) || 50,
        Number(c.positionY) || 42,
        Number(c.scale) || 1,
        c.instructions || null
      );
    }
  }

  let gatewayOrder = null;
  if (paymentMethod === 'ONLINE' && paymentConfigured) {
    try {
      const auth = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: total * 100,
          currency: 'INR',
          receipt: orderNumber,
        }),
      });
      if (rzpRes.ok) {
        gatewayOrder = await rzpRes.json();
      }
    } catch (err) {
      console.error('Razorpay order creation error:', err);
    }
  }

  db.prepare(`
    INSERT INTO payment_records (order_id, provider, provider_order_id, amount, status, mode)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    orderId,
    paymentConfigured ? env.paymentProvider : 'development',
    gatewayOrder?.id || null,
    total,
    initialPaymentStatus,
    paymentConfigured ? 'LIVE' : 'DEVELOPMENT'
  );

  return res.status(201).json({
    order: {
      id: orderId,
      orderNumber,
      subtotal,
      shippingCost,
      total,
      paymentMethod: paymentMethod || 'ONLINE',
      paymentStatus: initialPaymentStatus,
      orderStatus: 'PENDING',
      isDevelopmentOrder,
    },
    gatewayOrder,
    paymentConfigured,
    razorpayKeyId: paymentConfigured ? env.razorpayKeyId : null,
  });
});

// POST /api/orders/verify-payment (Razorpay signature verification)
router.post('/verify-payment', (req, res) => {
  if (!isPaymentConfigured()) {
    return res.status(400).json({
      error: 'Payment verification is disabled in Development Mode because Razorpay credentials are not configured.',
    });
  }
  const { orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!orderNumber || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing payment verification fields.' });
  }
  const expected = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ error: 'Invalid payment signature.' });
  }

  const order = db.prepare('SELECT id FROM orders WHERE order_number = ?').get(orderNumber);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  db.prepare(`UPDATE orders SET payment_status = 'PAID', order_status = 'CONFIRMED', updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
    .run(order.id);
  db.prepare(`UPDATE payment_records SET provider_payment_id = ?, status = 'PAID', raw_payload = ? WHERE order_id = ?`)
    .run(razorpay_payment_id, JSON.stringify(req.body), order.id);

  return res.json({ verified: true, orderNumber });
});

// GET /api/orders/track/:orderNumber
router.get('/track/:orderNumber', (req, res) => {
  const order = db.prepare(`
    SELECT id, order_number, customer_name, city, state, subtotal, shipping_cost, total,
           payment_method, payment_status, order_status, is_development_order, created_at
    FROM orders WHERE order_number = ?
  `).get(req.params.orderNumber);
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  const items = db.prepare('SELECT product_name, size, quantity, unit_price, is_custom FROM order_items WHERE order_id = ?').all(order.id);
  return res.json({ order, items });
});

export default router;
