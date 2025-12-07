const statisticsService = require('../services/statisticsService');

// Get case statistics
const getCaseStatistics = async (req, res) => {
  try {
    const stats = await statisticsService.getCaseStatistics();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get statistics by crime type
const getStatisticsByCrimeType = async (req, res) => {
  try {
    const stats = await statisticsService.getStatisticsByCrimeType();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get statistics by status
const getStatisticsByStatus = async (req, res) => {
  try {
    const stats = await statisticsService.getStatisticsByStatus();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get overall statistics
const getOverallStatistics = async (req, res) => {
  try {
    const stats = await statisticsService.getOverallStatistics();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getCaseStatistics,
  getStatisticsByCrimeType,
  getStatisticsByStatus,
  getOverallStatistics,
};

