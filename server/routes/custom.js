import express from 'express';
import { uploadCustomArtwork } from '../middleware/upload.js';
import db from '../db/database.js';

const router = express.Router();

// POST /api/custom/upload
router.post('/upload', (req, res) => {
  uploadCustomArtwork.single('artwork')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'File upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an artwork image (PNG, JPG, WebP, max 5MB).' });
    }
    const url = `/uploads/custom/${req.file.filename}`;
    return res.status(201).json({
      url,
      filename: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  });
});

// POST /api/custom/request (Standalone custom enquiry/request)
router.post('/request', (req, res) => {
  const {
    customerName,
    customerEmail,
    customerPhone,
    garmentType,
    garmentColor,
    size,
    placement,
    artworkUrl,
    positionX,
    positionY,
    scale,
    instructions,
  } = req.body || {};

  if (!garmentType || !garmentColor || !size || !placement) {
    return res.status(400).json({ error: 'Garment type, color, size, and placement are required.' });
  }

  const result = db.prepare(`
    INSERT INTO customization_requests
    (customer_name, customer_email, customer_phone, garment_type, garment_color, size, placement, artwork_url, position_x, position_y, scale, instructions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    customerName || null,
    customerEmail || null,
    customerPhone || null,
    garmentType,
    garmentColor,
    size,
    placement,
    artworkUrl || null,
    Number(positionX) || 50,
    Number(positionY) || 42,
    Number(scale) || 1,
    instructions || null
  );

  return res.status(201).json({ id: Number(result.lastInsertRowid), status: 'NEW' });
});

export default router;
