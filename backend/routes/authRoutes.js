const express = require('express');
const authController = require('../controllers/authController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', authMiddleware, authController.updateProfile);

// Admin routes
router.get('/users', authMiddleware, adminMiddleware, authController.getAllUsers);
router.put('/users/:id/deactivate', authMiddleware, adminMiddleware, authController.deactivateUser);

module.exports = router;
