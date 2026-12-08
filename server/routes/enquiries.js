import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// POST /api/enquiries
router.post('/enquiries', (req, res) => {
  const { name, email, phone, subject, message, enquiryType } = req.body || {};
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'Name, email, subject, and message are required.' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(String(email))) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  const result = db.prepare(`
    INSERT INTO enquiries (name, email, phone, subject, message, enquiry_type)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    String(name).trim(),
    String(email).trim().toLowerCase(),
    phone ? String(phone).trim() : null,
    String(subject).trim(),
    String(message).trim(),
    enquiryType || 'GENERAL'
  );

  return res.status(201).json({
    id: Number(result.lastInsertRowid),
    message: 'Your enquiry has been received by the AURA FIT studio.',
  });
});

// POST /api/newsletter
router.post('/newsletter', (req, res) => {
  const { email } = req.body || {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(String(email).trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const normalized = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?').get(normalized);
  if (existing) {
    return res.json({ message: 'You are already subscribed to AURA FIT updates.' });
  }
  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(normalized);
  return res.status(201).json({ message: 'Welcome to AURA FIT drops & studio updates.' });
});

export default router;
