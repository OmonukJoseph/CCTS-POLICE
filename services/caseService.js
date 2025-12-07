const Case = require('../models/Case');

// Generate unique case ID
const generateCaseId = () => {
  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 1000);
  return `UPF-${timestamp}-${random}`;
};

// Create a new case
const createCase = async (caseData, userId) => {
  try {
    // Generate case ID if not provided
    if (!caseData.caseId) {
      caseData.caseId = generateCaseId();
    }

    // Set default status if not provided
    if (!caseData.status) {
      caseData.status = 'active';
    }

    // Set created by
    caseData.createdBy = userId || '';
    caseData.dateCreated = new Date();

    const newCase = new Case(caseData);
    await newCase.save();
    return newCase;
  } catch (error) {
    throw new Error(`Error creating case: ${error.message}`);
  }
};

// Get case by ID or reference number
const getCaseById = async (identifier) => {
  try {
    const caseData = await Case.findOne({
      $or: [
        { caseId: identifier },
        { referenceNumber: identifier },
      ],
    });

    return caseData;
  } catch (error) {
    throw new Error(`Error fetching case: ${error.message}`);
  }
};

// Get all cases with optional filters
const getCases = async (filters = {}) => {
  try {
    const query = {};

    // Filter by case ID
    if (filters.caseId) {
      query.caseId = { $regex: filters.caseId, $options: 'i' };
    }

    // Filter by reference number
    if (filters.referenceNumber) {
      query.referenceNumber = { $regex: filters.referenceNumber, $options: 'i' };
    }

    // Filter by crime type
    if (filters.crimeType) {
      query.crimeType = filters.crimeType;
    }

    // Filter by status
    if (filters.status) {
      query.status = filters.status;
    }

    // Filter by date
    if (filters.dateFrom) {
      query.dateCreated = { $gte: new Date(filters.dateFrom) };
    }

    if (filters.dateTo) {
      if (query.dateCreated) {
        query.dateCreated.$lte = new Date(filters.dateTo);
      } else {
        query.dateCreated = { $lte: new Date(filters.dateTo) };
      }
    }

    const cases = await Case.find(query)
      .sort({ dateCreated: -1 })
      .exec();

    return cases;
  } catch (error) {
    throw new Error(`Error fetching cases: ${error.message}`);
  }
};

// Update case status
const updateCaseStatus = async (identifier, newStatus, notes, userId) => {
  try {
    const caseData = await Case.findOne({
      $or: [
        { caseId: identifier },
        { referenceNumber: identifier },
      ],
    });

    if (!caseData) {
      throw new Error('Case not found');
    }

    const oldStatus = caseData.status;

    // Add to status history
    caseData.statusHistory.push({
      fromStatus: oldStatus,
      toStatus: newStatus,
      date: new Date(),
      notes: notes || '',
      updatedBy: userId || '',
    });

    // Update status
    caseData.status = newStatus;
    caseData.dateUpdated = new Date();
    caseData.updatedBy = userId || '';

    await caseData.save();
    return caseData;
  } catch (error) {
    throw new Error(`Error updating case status: ${error.message}`);
  }
};

// Update case details
const updateCase = async (identifier, updateData, userId) => {
  try {
    const caseData = await Case.findOneAndUpdate(
      {
        $or: [
          { caseId: identifier },
          { referenceNumber: identifier },
        ],
      },
      {
        ...updateData,
        dateUpdated: new Date(),
        updatedBy: userId || '',
      },
      { new: true, runValidators: true }
    );

    if (!caseData) {
      throw new Error('Case not found');
    }

    return caseData;
  } catch (error) {
    throw new Error(`Error updating case: ${error.message}`);
  }
};

// Check if case exists
const caseExists = async (identifier) => {
  try {
    const caseData = await Case.findOne({
      $or: [
        { caseId: identifier },
        { referenceNumber: identifier },
      ],
    });

    return !!caseData;
  } catch (error) {
    return false;
  }
};

module.exports = {
  createCase,
  getCaseById,
  getCases,
  updateCaseStatus,
  updateCase,
  caseExists,
  generateCaseId,
};

