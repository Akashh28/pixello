import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

// Configure storage
const uploadPath = process.env.UPLOAD_DIR || 'uploads';

// Ensure upload directory exists
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${Date.now()}-${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// File filter for allowed file types
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|mp4|mov|avi|webm|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

  if (extname) {
    return cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, videos, and PDFs are allowed.'));
  }
};

// Multer upload configuration
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 10, // Maximum 10 files
  },
  fileFilter,
});

// Process uploaded image with sharp
const processImage = async (filepath, options = {}) => {
  const { width, height, quality = 80 } = options;

  const metadata = await sharp(filepath).metadata();
  const isPortrait = metadata.width < metadata.height;
  const outputWidth = width || (isPortrait ? 800 : 1200);
  const outputHeight = height || (isPortrait ? 1200 : 800);

  const outputPath = filepath.replace(/\.[^/.]+$/, '-processed.jpg');

  await sharp(filepath)
    .resize(outputWidth, outputHeight, {
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality })
    .toFile(outputPath);

  return outputPath;
};

// Upload single file
const uploadSingle = upload.single('file');

// Upload multiple files
const uploadMultiple = upload.fields([
  { name: 'files', maxCount: 10 },
]);

// Handle file upload errors
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        status: 'error',
        message: 'File too large. Maximum size is 5MB.',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        status: 'error',
        message: 'Too many files. Maximum is 10 files.',
      });
    }
    return res.status(400).json({
      status: 'error',
      message: err.message,
    });
  }

  next(err);
};

// Process portfollio upload (image/video)
const processPortfolioUpload = async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next();
  }

  try {
    const processedFiles = [];

    for (const file of req.files) {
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
    next();
  } catch (error) {
    next(error);
  }
};

// Clean up uploaded files
const cleanUpFiles = (files) => {
  if (!files) return;

  files.forEach((file) => {
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    if (file.processed && fs.existsSync(file.processed)) {
      fs.unlinkSync(file.processed);
    }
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