const mongoose = require('mongoose');

const officerSchema = new mongoose.Schema({
  officerName: {
    type: String,
    required: true,
  },
  forceNumber: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  officerTelephone: {
    type: String,
    required: true,
  },
  officerGender: {
    type: String,
    required: true,
    enum: ['Male', 'Female'],
  },
  officerRank: {
    type: String,
    required: true,
    enum: [
      'Police Constable',
      'Corporal',
      'Sergeant',
      'Inspector',
      'Assistant Superintendent',
      'Superintendent',
      'Chief Superintendent',
      'Assistant Commissioner',
      'Commissioner',
    ],
  },
  assignedCase: {
    type: String,
    required: true,
    index: true,
  },
  dateAssigned: {
    type: Date,
    default: Date.now,
  },
  assignedBy: {
    type: String,
    default: '',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Index for querying officers by case
officerSchema.index({ assignedCase: 1, isActive: 1 });

module.exports = mongoose.model('Officer', officerSchema);

