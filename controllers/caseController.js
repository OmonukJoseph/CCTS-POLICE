const caseService = require('../services/caseService');

// Create a new case
const createCase = async (req, res) => {
  try {
    const userId = req.user?.uid || '';
    const caseData = req.body;

    // Validate required fields
    if (!caseData.referenceNumber || !caseData.suspectId || !caseData.memberId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: referenceNumber, suspectId, memberId',
      });
    }

    const newCase = await caseService.createCase(caseData, userId);

    res.status(201).json({
      success: true,
      message: 'Case registered successfully',
      data: newCase,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get case by ID or reference number
const getCaseById = async (req, res) => {
  try {
    const { id } = req.params;
    const caseData = await caseService.getCaseById(id);

    if (!caseData) {
      return res.status(404).json({
        success: false,
        message: 'Case not found',
      });
    }

    res.status(200).json({
      success: true,
      data: caseData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all cases with optional filters
const getCases = async (req, res) => {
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

    const cases = await caseService.getCases(filters);

    res.status(200).json({
      success: true,
      count: cases.length,
      data: cases,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update case status
const updateCaseStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const userId = req.user?.uid || '';

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required',
      });
    }

    const validStatuses = [
      'active',
      'investigation',
      'trial',
      'remand',
      'closed',
      'police-bond',
      'court-bond',
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    const updatedCase = await caseService.updateCaseStatus(id, status, notes, userId);

    res.status(200).json({
      success: true,
      message: 'Case status updated successfully',
      data: updatedCase,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update case details
const updateCase = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const userId = req.user?.uid || '';

    const updatedCase = await caseService.updateCase(id, updateData, userId);

    res.status(200).json({
      success: true,
      message: 'Case updated successfully',
      data: updatedCase,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Check if case exists
const checkCaseExists = async (req, res) => {
  try {
    const { identifier } = req.params;
    const exists = await caseService.caseExists(identifier);

    res.status(200).json({
      success: true,
      exists,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createCase,
  getCaseById,
  getCases,
  updateCaseStatus,
  updateCase,
  checkCaseExists,
};

