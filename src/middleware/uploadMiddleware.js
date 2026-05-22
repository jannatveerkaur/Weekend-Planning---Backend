// Upload Middleware
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Configure storage
const storage = multer.memoryStorage(); // Store in memory to upload to Cloudinary

// File filter
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'video/mp4',
    'application/pdf',
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
});

const uploadMiddleware = (fieldName = 'file') => {
  return upload.single(fieldName);
};

const multiUploadMiddleware = (fieldName = 'files', maxCount = 10) => {
  return upload.array(fieldName, maxCount);
};

module.exports = {
  upload,
  uploadMiddleware,
  multiUploadMiddleware,
};
