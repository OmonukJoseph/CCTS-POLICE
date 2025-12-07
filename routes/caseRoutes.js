const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const { authenticate, optionalAuthenticate } = require('../middleware/authMiddleware');

// Create a new case (protected)
router.post('/', authenticate, caseController.createCase);

// Get all cases with optional filters (protected)
router.get('/', authenticate, caseController.getCases);

// Check if case exists (protected)
router.get('/exists/:identifier', authenticate, caseController.checkCaseExists);

// Get case by ID or reference number (protected)
router.get('/:id', authenticate, caseController.getCaseById);

// Update case status (protected)
router.put('/:id/status', authenticate, caseController.updateCaseStatus);

// Update case details (protected)
router.put('/:id', authenticate, caseController.updateCase);

module.exports = router;

