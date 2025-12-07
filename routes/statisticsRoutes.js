const express = require('express');
const router = express.Router();
const statisticsController = require('../controllers/statisticsController');
const { authenticate } = require('../middleware/authMiddleware');

// Get case statistics (protected)
router.get('/cases', authenticate, statisticsController.getCaseStatistics);

// Get statistics by crime type (protected)
router.get('/crime-types', authenticate, statisticsController.getStatisticsByCrimeType);

// Get statistics by status (protected)
router.get('/statuses', authenticate, statisticsController.getStatisticsByStatus);

// Get overall statistics (protected)
router.get('/', authenticate, statisticsController.getOverallStatistics);

module.exports = router;

