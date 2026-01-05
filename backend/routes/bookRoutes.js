const express = require('express');
const multer = require('multer');
const bookController = require('../controllers/bookController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// Public routes
router.get('/', bookController.getAllBooks);
router.get('/:id', bookController.getBookById);

// Middleware wrapper to handle multer errors
const uploadWrapper = (req, res, next) => {
  upload.single('coverImage')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // A Multer error occurred when uploading (e.g., file too large)
      return res.status(400).json({ message: 'Upload error', error: err.message });
    } else if (err) {
      // An unknown error occurred or custom error from checkFileType
      return res.status(400).json({ message: err.message });
    }
    // Everything went fine
    next();
  });
};

// Admin routes
router.post('/', authMiddleware, adminMiddleware, uploadWrapper, bookController.addBook);
router.put('/:id', authMiddleware, adminMiddleware, uploadWrapper, bookController.updateBook);
router.delete('/:id', authMiddleware, adminMiddleware, bookController.deleteBook);

module.exports = router;
