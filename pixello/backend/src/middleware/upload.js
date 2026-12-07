import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

const uploadPath = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads');
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${uuidv4()}${ext}`);
  },
});

const allowedMimeTypes = new Map([
  ['.jpg', ['image/jpeg']],
  ['.jpeg', ['image/jpeg']],
  ['.png', ['image/png']],
  ['.gif', ['image/gif']],
  ['.webp', ['image/webp']],
  ['.mp4', ['video/mp4']],
  ['.mov', ['video/quicktime']],
  ['.avi', ['video/x-msvideo', 'video/avi']],
  ['.webm', ['video/webm']],
  ['.pdf', ['application/pdf']],
]);

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const acceptedMimeTypes = allowedMimeTypes.get(ext);
  if (!acceptedMimeTypes || !acceptedMimeTypes.includes(file.mimetype)) {
    return cb(new Error('Invalid file type. Upload a supported image, video, or PDF.'));
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10,
  },
  fileFilter,
});

const processImage = async (filepath, options = {}) => {
  const { width, height, quality = 80 } = options;
  const metadata = await sharp(filepath).metadata();
  const isPortrait = metadata.width < metadata.height;
  const outputWidth = width || (isPortrait ? 800 : 1200);
  const outputHeight = height || (isPortrait ? 1200 : 800);
  const outputPath = filepath.replace(/\.[^/.]+$/, '-processed.jpg');

  await sharp(filepath)
    .resize(outputWidth, outputHeight, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality })
    .toFile(outputPath);

  return outputPath;
};

const uploadSingle = upload.single('file');
const uploadMultiple = upload.fields([{ name: 'files', maxCount: 10 }]);

const handleUploadError = (err, req, res, next) => {
  if (!err) return next();
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ status: 'error', message: 'File too large. Maximum size is 5MB.' });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ status: 'error', message: 'Too many files. Maximum is 10 files.' });
    }
    return res.status(400).json({ status: 'error', message: err.message });
  }
  return next(err);
};

const processPortfolioUpload = async (req, res, next) => {
  const uploadedFiles = Array.isArray(req.files)
    ? req.files
    : Object.values(req.files || {}).flat();

  if (uploadedFiles.length === 0) return next();

  try {
    const processedFiles = [];
    for (const file of uploadedFiles) {
      if (file.mimetype.startsWith('image/')) {
        const processedPath = await processImage(file.path);
        processedFiles.push({
          original: file.path,
          processed: processedPath,
          url: `/uploads/${path.basename(processedPath)}`,
        });
      } else {
        processedFiles.push({
          original: file.path,
          url: `/uploads/${file.filename}`,
        });
      }
    }
    req.processedFiles = processedFiles;
    return next();
  } catch (error) {
    return next(error);
  }
};

const cleanUpFiles = (files) => {
  if (!files) return;
  files.forEach((file) => {
    if (file.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
    if (file.processed && fs.existsSync(file.processed)) fs.unlinkSync(file.processed);
  });
};

export {
  upload,
  uploadSingle,
  uploadMultiple,
  processImage,
  handleUploadError,
  processPortfolioUpload,
  cleanUpFiles,
};
