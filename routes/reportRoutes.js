const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/authMiddleware');

// Generate case report (protected)
router.get('/cases', authenticate, reportController.generateCaseReport);

// Generate crime statistics report (protected)
router.get('/crime-statistics', authenticate, reportController.generateCrimeStatisticsReport);

// Generate monthly performance report (protected)
router.get('/monthly-performance', authenticate, reportController.generateMonthlyPerformanceReport);

// Generate case analysis report (protected)
router.get('/case-analysis', authenticate, reportController.generateCaseAnalysisReport);

module.exports = router;

