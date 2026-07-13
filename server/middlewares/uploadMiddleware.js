const multer = require('multer');

// Configure memory storage to store files as buffers
const storage = multer.memoryStorage();

// File filter to allow only image files
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Format error: Only image files are allowed!'), false);
  }
};

// Limit file size to 5MB
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

// Middleware to upload a single image named 'image'
const uploadSingleImage = upload.single('image');

module.exports = {
  uploadSingleImage,
};
