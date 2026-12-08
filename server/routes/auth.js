import express from 'express';
import bcrypt from 'bcryptjs';
import db from '../db/database.js';
import { signToken, requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Customer Register
router.post('/register', (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !email || !password || String(password).length < 6) {
    return res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const hash = bcrypt.hashSync(String(password), 10);
  const result = db.prepare('INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)')
    .run(String(name).trim(), normalizedEmail, phone ? String(phone).trim() : null, hash);
  const user = { id: Number(result.lastInsertRowid), name: String(name).trim(), email: normalizedEmail, role: 'customer' };
  const token = signToken(user);
  return res.status(201).json({ token, user });
});

// Customer Login
router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase());
  if (!userRow || !bcrypt.compareSync(String(password), userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const user = { id: userRow.id, name: userRow.name, email: userRow.email, phone: userRow.phone, role: 'customer' };
  const token = signToken(user);
  return res.json({ token, user });
});

// Customer Profile
router.get('/me', requireAuth, (req, res) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ error: 'Customer account required.' });
  }
  const user = db.prepare('SELECT id, name, email, phone, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const orders = db.prepare('SELECT id, order_number, total, payment_status, order_status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  return res.json({ user, orders });
});

// Admin Login
router.post('/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const admin = db.prepare('SELECT * FROM admin_users WHERE email = ?').get(String(email).trim().toLowerCase());
  if (!admin || !bcrypt.compareSync(String(password), admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid admin credentials.' });
  }
  const payload = { id: admin.id, name: admin.name, email: admin.email, role: admin.role };
  const token = signToken(payload, '12h');
  return res.json({ token, admin: payload });
});

router.get('/admin/me', requireAdmin, (req, res) => {
  return res.json({ admin: req.admin });
});

export default router;
