const Evidence = require('../models/Evidence');
const caseService = require('./caseService');
const path = require('path');
const fs = require('fs').promises;

// Generate unique evidence ID
const generateEvidenceId = () => {
  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 1000);
  return `EVID-${timestamp}-${random}`;
};

// Add new evidence
const addEvidence = async (evidenceData, userId) => {
  try {
    // Validate that the case exists
    const caseExists = await caseService.caseExists(evidenceData.caseIdentifier);
    if (!caseExists) {
      throw new Error('Case not found. Please provide a valid Case ID or Reference Number');
    }

    // Generate evidence ID if not provided
    if (!evidenceData.evidenceId) {
      evidenceData.evidenceId = generateEvidenceId();
    }

    evidenceData.addedBy = userId || '';
    evidenceData.dateAdded = new Date();

    // Handle file upload if imageUrl is provided
    if (evidenceData.imageUrl) {
      evidenceData.fileName = evidenceData.fileName || 'evidence-image';
    }

    const newEvidence = new Evidence(evidenceData);
    await newEvidence.save();
    return newEvidence;
  } catch (error) {
    throw new Error(`Error adding evidence: ${error.message}`);
  }
};

// Get all evidence records
const getAllEvidence = async (filters = {}) => {
  try {
    const query = {};

    // Filter by case
    if (filters.caseId) {
      query.caseIdentifier = filters.caseId;
    }

    // Filter by evidence type
    if (filters.evidenceType) {
      query.evidenceType = filters.evidenceType;
    }

    // Filter by status
    if (filters.evidenceStatus) {
      query.evidenceStatus = filters.evidenceStatus;
    }

    const evidence = await Evidence.find(query)
      .sort({ dateAdded: -1 })
      .exec();

    return evidence;
  } catch (error) {
    throw new Error(`Error fetching evidence: ${error.message}`);
  }
};

// Get evidence by case identifier
const getEvidenceByCase = async (caseIdentifier) => {
  try {
    // First, get the case to find its caseId
    const caseData = await caseService.getCaseById(caseIdentifier);
    
    if (!caseData) {
      return [];
    }

    const evidence = await Evidence.find({
      $or: [
        { caseIdentifier: caseData.caseId },
        { caseIdentifier: caseData.referenceNumber },
      ],
    })
      .sort({ dateAdded: -1 })
      .exec();

    return evidence;
  } catch (error) {
    throw new Error(`Error fetching evidence for case: ${error.message}`);
  }
};

// Get evidence by ID
const getEvidenceById = async (evidenceId) => {
  try {
    const evidence = await Evidence.findOne({
      $or: [
        { evidenceId: evidenceId },
        { _id: evidenceId },
      ],
    });

    return evidence;
  } catch (error) {
    throw new Error(`Error fetching evidence: ${error.message}`);
  }
};

// Update evidence
const updateEvidence = async (evidenceId, updateData, userId) => {
  try {
    const evidence = await Evidence.findOneAndUpdate(
      {
        $or: [
          { evidenceId: evidenceId },
          { _id: evidenceId },
        ],
      },
      {
        ...updateData,
        updatedBy: userId || '',
      },
      { new: true, runValidators: true }
    );

    if (!evidence) {
      throw new Error('Evidence not found');
    }

    return evidence;
  } catch (error) {
    throw new Error(`Error updating evidence: ${error.message}`);
  }
};

// Delete evidence
const deleteEvidence = async (evidenceId, userId) => {
  try {
    const evidence = await Evidence.findOneAndDelete({
      $or: [
        { evidenceId: evidenceId },
        { _id: evidenceId },
      ],
    });

    if (!evidence) {
      throw new Error('Evidence not found');
    }

    // Delete associated file if exists
    if (evidence.imageUrl && evidence.imageUrl.startsWith('/uploads/')) {
      try {
        const filePath = path.join(__dirname, '..', evidence.imageUrl);
        await fs.unlink(filePath);
      } catch (fileError) {
        console.error('Error deleting evidence file:', fileError);
      }
    }

    return evidence;
  } catch (error) {
    throw new Error(`Error deleting evidence: ${error.message}`);
  }
};

module.exports = {
  addEvidence,
  getAllEvidence,
  getEvidenceByCase,
  getEvidenceById,
  updateEvidence,
  deleteEvidence,
  generateEvidenceId,
};

