const Case = require('../models/Case');
const Officer = require('../models/Officer');
const Evidence = require('../models/Evidence');

// Get case statistics summary
const getCaseStatistics = async () => {
  try {
    const [
      totalCases,
      activeCases,
      trialCases,
      remandCases,
      closedCases,
      investigationCases,
      policeBondCases,
      courtBondCases,
    ] = await Promise.all([
      Case.countDocuments(),
      Case.countDocuments({ status: 'active' }),
      Case.countDocuments({ status: 'trial' }),
      Case.countDocuments({ status: 'remand' }),
      Case.countDocuments({ status: 'closed' }),
      Case.countDocuments({ status: 'investigation' }),
      Case.countDocuments({ status: 'police-bond' }),
      Case.countDocuments({ status: 'court-bond' }),
    ]);

    return {
      totalCases,
      activeCases,
      trialCases,
      remandCases,
      closedCases,
      investigationCases,
      policeCases: policeBondCases,
      courtCases: courtBondCases,
    };
  } catch (error) {
    throw new Error(`Error fetching statistics: ${error.message}`);
  }
};

// Get statistics by crime type
const getStatisticsByCrimeType = async () => {
  try {
    const stats = await Case.aggregate([
      {
        $group: {
          _id: '$crimeType',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    return stats.map(stat => ({
      crimeType: stat._id,
      count: stat.count,
    }));
  } catch (error) {
    throw new Error(`Error fetching crime type statistics: ${error.message}`);
  }
};

// Get statistics by status
const getStatisticsByStatus = async () => {
  try {
    const stats = await Case.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    return stats.map(stat => ({
      status: stat._id,
      count: stat.count,
    }));
  } catch (error) {
    throw new Error(`Error fetching status statistics: ${error.message}`);
  }
};

// Get overall system statistics
const getOverallStatistics = async () => {
  try {
    const [
      caseStats,
      totalOfficers,
      totalEvidence,
      crimeTypeStats,
      statusStats,
    ] = await Promise.all([
      getCaseStatistics(),
      Officer.countDocuments({ isActive: true }),
      Evidence.countDocuments(),
      getStatisticsByCrimeType(),
      getStatisticsByStatus(),
    ]);

    return {
      cases: caseStats,
      officers: {
        total: totalOfficers,
      },
      evidence: {
        total: totalEvidence,
      },
      crimeTypes: crimeTypeStats,
      statuses: statusStats,
    };
  } catch (error) {
    throw new Error(`Error fetching overall statistics: ${error.message}`);
  }
};

module.exports = {
  getCaseStatistics,
  getStatisticsByCrimeType,
  getStatisticsByStatus,
  getOverallStatistics,
};

