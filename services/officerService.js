const Officer = require('../models/Officer');
const caseService = require('./caseService');

// Assign an officer to a case
const assignOfficer = async (officerData, userId) => {
  try {
    // Validate that the case exists
    const caseExists = await caseService.caseExists(officerData.assignedCase);
    if (!caseExists) {
      throw new Error('Case not found. Please provide a valid Case ID or Reference Number');
    }

    // Check if officer with same force number is already assigned to this case
    const existingAssignment = await Officer.findOne({
      forceNumber: officerData.forceNumber,
      assignedCase: officerData.assignedCase,
      isActive: true,
    });

    if (existingAssignment) {
      throw new Error('Officer is already assigned to this case');
    }

    officerData.assignedBy = userId || '';
    officerData.dateAssigned = new Date();

    const newOfficer = new Officer(officerData);
    await newOfficer.save();
    return newOfficer;
  } catch (error) {
    throw new Error(`Error assigning officer: ${error.message}`);
  }
};

// Get all assigned officers
const getAllOfficers = async (filters = {}) => {
  try {
    const query = { isActive: true };

    // Filter by case
    if (filters.caseId) {
      query.assignedCase = filters.caseId;
    }

    // Filter by force number
    if (filters.forceNumber) {
      query.forceNumber = { $regex: filters.forceNumber, $options: 'i' };
    }

    // Filter by rank
    if (filters.rank) {
      query.officerRank = filters.rank;
    }

    const officers = await Officer.find(query)
      .sort({ dateAssigned: -1 })
      .exec();

    return officers;
  } catch (error) {
    throw new Error(`Error fetching officers: ${error.message}`);
  }
};

// Get officers assigned to a specific case
const getOfficersByCase = async (caseIdentifier) => {
  try {
    // First, get the case to find its caseId
    const caseData = await caseService.getCaseById(caseIdentifier);
    
    if (!caseData) {
      return [];
    }

    const officers = await Officer.find({
      $or: [
        { assignedCase: caseData.caseId },
        { assignedCase: caseData.referenceNumber },
      ],
      isActive: true,
    })
      .sort({ dateAssigned: -1 })
      .exec();

    return officers;
  } catch (error) {
    throw new Error(`Error fetching officers for case: ${error.message}`);
  }
};

// Remove officer assignment (soft delete)
const removeOfficerAssignment = async (officerId, userId) => {
  try {
    const officer = await Officer.findByIdAndUpdate(
      officerId,
      {
        isActive: false,
        updatedBy: userId || '',
      },
      { new: true }
    );

    if (!officer) {
      throw new Error('Officer assignment not found');
    }

    return officer;
  } catch (error) {
    throw new Error(`Error removing officer assignment: ${error.message}`);
  }
};

module.exports = {
  assignOfficer,
  getAllOfficers,
  getOfficersByCase,
  removeOfficerAssignment,
};

