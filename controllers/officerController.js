const officerService = require('../services/officerService');

// Assign an officer to a case
const assignOfficer = async (req, res) => {
  try {
    const userId = req.user?.uid || '';
    const officerData = req.body;

    // Validate required fields
    if (!officerData.officerName || !officerData.forceNumber || !officerData.assignedCase) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: officerName, forceNumber, assignedCase',
      });
    }

    const newOfficer = await officerService.assignOfficer(officerData, userId);

    res.status(201).json({
      success: true,
      message: 'Officer assigned successfully',
      data: newOfficer,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all assigned officers
const getAllOfficers = async (req, res) => {
  try {
    const filters = {
      caseId: req.query.caseId,
      forceNumber: req.query.forceNumber,
      rank: req.query.rank,
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const officers = await officerService.getAllOfficers(filters);

    res.status(200).json({
      success: true,
      count: officers.length,
      data: officers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get officers assigned to a specific case
const getOfficersByCase = async (req, res) => {
  try {
    const { caseId } = req.params;
    const officers = await officerService.getOfficersByCase(caseId);

    res.status(200).json({
      success: true,
      count: officers.length,
      data: officers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Remove officer assignment
const removeOfficerAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.uid || '';

    const removedOfficer = await officerService.removeOfficerAssignment(id, userId);

    res.status(200).json({
      success: true,
      message: 'Officer assignment removed successfully',
      data: removedOfficer,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  assignOfficer,
  getAllOfficers,
  getOfficersByCase,
  removeOfficerAssignment,
};

