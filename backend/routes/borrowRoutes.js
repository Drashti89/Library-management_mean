const express = require('express');
const borrowController = require('../controllers/borrowController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// User routes
router.post('/borrow', authMiddleware, borrowController.borrowBook);
router.post('/return', authMiddleware, borrowController.returnBook);
router.get('/my-records', authMiddleware, borrowController.getUserBorrowRecords);

// Admin routes
router.get('/', authMiddleware, adminMiddleware, borrowController.getAllBorrowRecords);
router.post('/admin/collect-fine/:borrowId', authMiddleware, adminMiddleware, borrowController.collectFine);
router.get('/dashboard/stats', authMiddleware, adminMiddleware, borrowController.getDashboardStats);

module.exports = router;
