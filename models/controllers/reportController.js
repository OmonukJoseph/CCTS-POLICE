const reportService = require('../services/reportService');

// Generate case report
const generateCaseReport = async (req, res) => {
  try {
    const filters = {
      caseId: req.query.caseId,
      referenceNumber: req.query.referenceNumber,
      crimeType: req.query.crimeType,
      status: req.query.status,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo,
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const pdfBuffer = await reportService.generateCaseReport(filters);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="case-report-${Date.now()}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Generate crime statistics report
const generateCrimeStatisticsReport = async (req, res) => {
  try {
    const pdfBuffer = await reportService.generateCrimeStatisticsReport();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="crime-statistics-${Date.now()}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Generate monthly performance report
const generateMonthlyPerformanceReport = async (req, res) => {
  try {
    const month = req.query.month ? parseInt(req.query.month) : null;
    const year = req.query.year ? parseInt(req.query.year) : null;

    const pdfBuffer = await reportService.generateMonthlyPerformanceReport(month, year);

    const monthName = month ? new Date(2000, month - 1).toLocaleString('default', { month: 'long' }) : 'Current';
    const yearStr = year || new Date().getFullYear();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="monthly-performance-${monthName}-${yearStr}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Generate case analysis report
const generateCaseAnalysisReport = async (req, res) => {
  try {
    const filters = {
      caseId: req.query.caseId,
      referenceNumber: req.query.referenceNumber,
      crimeType: req.query.crimeType,
      status: req.query.status,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo,
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const pdfBuffer = await reportService.generateCaseAnalysisReport(filters);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="case-analysis-${Date.now()}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  generateCaseReport,
  generateCrimeStatisticsReport,
  generateMonthlyPerformanceReport,
  generateCaseAnalysisReport,
};

