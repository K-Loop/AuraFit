import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'server/uploads');
fs.mkdirSync(path.join(UPLOAD_ROOT, 'products'), { recursive: true });
fs.mkdirSync(path.join(UPLOAD_ROOT, 'custom'), { recursive: true });

const ALLOWED_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

function makeStorage(subfolder) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, path.join(UPLOAD_ROOT, subfolder));
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.png';
      const safeExt = ['.png', '.jpg', '.jpeg', '.webp'].includes(ext) ? ext : '.png';
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
    },
  });
}

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIMES.has(file.mimetype)) {
    return cb(new Error('Only PNG, JPG, and WebP images are allowed.'));
  }
  return cb(null, true);
}

export const uploadProductImage = multer({
  storage: makeStorage('products'),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const uploadCustomArtwork = multer({
  storage: makeStorage('custom'),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
