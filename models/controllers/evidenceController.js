const evidenceService = require('../services/evidenceService');

// Add new evidence
const addEvidence = async (req, res) => {
  try {
    const userId = req.user?.uid || '';
    const evidenceData = req.body;

    // Validate required fields
    if (!evidenceData.caseIdentifier || !evidenceData.evidenceDescription) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: caseIdentifier, evidenceDescription',
      });
    }

    // Handle file upload if file exists
    if (req.file) {
      evidenceData.imageUrl = `/uploads/${req.file.filename}`;
      evidenceData.fileName = req.file.originalname;
      evidenceData.fileSize = req.file.size;
    } else if (evidenceData.imageData) {
      // If base64 image data is provided
      evidenceData.imageData = evidenceData.imageData;
    }

    const newEvidence = await evidenceService.addEvidence(evidenceData, userId);

    res.status(201).json({
      success: true,
      message: 'Evidence added successfully',
      data: newEvidence,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all evidence records
const getAllEvidence = async (req, res) => {
  try {
    const filters = {
      caseId: req.query.caseId,
      evidenceType: req.query.evidenceType,
      evidenceStatus: req.query.evidenceStatus,
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const evidence = await evidenceService.getAllEvidence(filters);

    res.status(200).json({
      success: true,
      count: evidence.length,
      data: evidence,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get evidence by case identifier
const getEvidenceByCase = async (req, res) => {
  try {
    const { caseId } = req.params;
    const evidence = await evidenceService.getEvidenceByCase(caseId);

    res.status(200).json({
      success: true,
      count: evidence.length,
      data: evidence,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get evidence by ID
const getEvidenceById = async (req, res) => {
  try {
    const { id } = req.params;
    const evidence = await evidenceService.getEvidenceById(id);

    if (!evidence) {
      return res.status(404).json({
        success: false,
        message: 'Evidence not found',
      });
    }

    res.status(200).json({
      success: true,
      data: evidence,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update evidence
const updateEvidence = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const userId = req.user?.uid || '';

    // Handle file upload if file exists
    if (req.file) {
      updateData.imageUrl = `/uploads/${req.file.filename}`;
      updateData.fileName = req.file.originalname;
      updateData.fileSize = req.file.size;
    }

    const updatedEvidence = await evidenceService.updateEvidence(id, updateData, userId);

    res.status(200).json({
      success: true,
      message: 'Evidence updated successfully',
      data: updatedEvidence,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete evidence
const deleteEvidence = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.uid || '';

    const deletedEvidence = await evidenceService.deleteEvidence(id, userId);

    res.status(200).json({
      success: true,
      message: 'Evidence deleted successfully',
      data: deletedEvidence,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addEvidence,
  getAllEvidence,
  getEvidenceByCase,
  getEvidenceById,
  updateEvidence,
  deleteEvidence,
};

