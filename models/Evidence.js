const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
  evidenceId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  caseIdentifier: {
    type: String,
    required: true,
    index: true,
  },
  evidenceDescription: {
    type: String,
    required: true,
  },
  evidenceType: {
    type: String,
    required: true,
    enum: [
      'Photograph',
      'Document',
      'Weapon',
      'Clothing',
      'Digital Evidence',
      'Forensic Sample',
      'Other',
    ],
  },
  evidenceStatus: {
    type: String,
    required: true,
    enum: [
      'Collected',
      'In Storage',
      'Under Analysis',
      'Presented in Court',
      'Returned',
      'Destroyed',
    ],
    default: 'Collected',
  },
  evidenceLocation: {
    type: String,
    default: '',
  },
  collectedBy: {
    type: String,
    required: true,
  },
  imageData: {
    type: String,
    default: null, // Base64 encoded image or file path
  },
  imageUrl: {
    type: String,
    default: null, // URL to stored image file
  },
  fileName: {
    type: String,
    default: null,
  },
  fileSize: {
    type: Number,
    default: null,
  },
  dateAdded: {
    type: Date,
    default: Date.now,
  },
  addedBy: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

// Index for querying evidence by case
evidenceSchema.index({ caseIdentifier: 1, dateAdded: -1 });

module.exports = mongoose.model('Evidence', evidenceSchema);

