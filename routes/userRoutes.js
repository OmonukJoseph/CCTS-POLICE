const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, optionalAuthenticate } = require('../middleware/authMiddleware');

// Test route to verify routes are loaded
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'User routes are working!' });
});

// IMPORTANT: More specific routes must come before parameterized routes
// Get user statistics (protected) - must come before /:id
router.get('/stats/summary', authenticate, userController.getUserStatistics);

// Get current user profile (protected) - must come before /:id
router.get('/me', authenticate, userController.getCurrentUser);

// Update last login (protected) - must come before /:id
router.put('/me/last-login', authenticate, userController.updateLastLogin);

// Update current user profile (protected) - must come before /:id
router.put('/me', authenticate, userController.updateUser);

// Create or update user (called after Firebase signup/login)
router.post('/', optionalAuthenticate, userController.createOrUpdateUser);

// Get all users with filters (protected) - must come before /:id
router.get('/', authenticate, userController.getUsers);

// Get user by ID (protected) - parameterized route comes last
router.get('/:id', authenticate, userController.getUserById);

// Delete user (protected - soft delete)
router.delete('/:id', authenticate, userController.deleteUser);

module.exports = router;

