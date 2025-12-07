const express = require('express');
const router = express.Router();
const officerController = require('../controllers/officerController');
const { authenticate } = require('../middleware/authMiddleware');

// Assign an officer to a case (protected)
router.post('/', authenticate, officerController.assignOfficer);

// Get all assigned officers (protected)
router.get('/', authenticate, officerController.getAllOfficers);

// Get officers assigned to a specific case (protected)
router.get('/case/:caseId', authenticate, officerController.getOfficersByCase);

// Remove officer assignment (protected)
router.delete('/:id', authenticate, officerController.removeOfficerAssignment);

module.exports = router;

