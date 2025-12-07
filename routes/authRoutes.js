const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { optionalAuthenticate } = require('../middleware/authMiddleware');

// Verify Firebase token
router.post('/verify', optionalAuthenticate, authController.verifyAuth);

module.exports = router;

