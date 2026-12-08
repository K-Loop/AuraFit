import express from 'express';
import db from '../db/database.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT section_key, content_json, updated_at FROM site_content').all();
  const content = {};
  for (const row of rows) {
    try {
      content[row.section_key] = JSON.parse(row.content_json);
    } catch {
      content[row.section_key] = {};
    }
  }
  res.json({ content });
});

export default router;
