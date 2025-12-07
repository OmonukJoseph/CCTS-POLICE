const express = require('express');
const router = express.Router();
const evidenceController = require('../controllers/evidenceController');
const { authenticate } = require('../middleware/authMiddleware');
const { uploadSingle, handleUploadError } = require('../middleware/uploadMiddleware');

// Add new evidence with file upload (protected)
router.post(
  '/',
  authenticate,
  uploadSingle,
  handleUploadError,
  evidenceController.addEvidence
);

// Get all evidence records (protected)
router.get('/', authenticate, evidenceController.getAllEvidence);

// Get evidence by case identifier (protected)
router.get('/case/:caseId', authenticate, evidenceController.getEvidenceByCase);

// Get evidence by ID (protected)
router.get('/:id', authenticate, evidenceController.getEvidenceById);

// Update evidence (protected)
router.put(
  '/:id',
  authenticate,
  uploadSingle,
  handleUploadError,
  evidenceController.updateEvidence
);

// Delete evidence (protected)
router.delete('/:id', authenticate, evidenceController.deleteEvidence);

module.exports = router;

