const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  fromStatus: {
    type: String,
    required: true,
  },
  toStatus: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  notes: {
    type: String,
    default: '',
  },
  updatedBy: {
    type: String,
    default: '',
  },
}, { _id: false });

const caseSchema = new mongoose.Schema({
  caseId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  referenceNumber: {
    type: String,
    required: true,
    index: true,
  },
  suspectId: {
    type: String,
    required: true,
  },
  memberId: {
    type: String,
    required: true,
  },
  suspectName: {
    type: String,
    required: true,
  },
  suspectAge: {
    type: Number,
    required: true,
    min: 1,
    max: 120,
  },
  suspectGender: {
    type: String,
    required: true,
    enum: ['Male', 'Female', 'Juvenile'],
  },
  suspectAddress: {
    type: String,
    default: '',
  },
  arrestingOfficer: {
    type: String,
    required: true,
  },
  dateOfArrest: {
    type: Date,
    required: true,
  },
  complainantName: {
    type: String,
    required: true,
  },
  complainantTelephone: {
    type: String,
    required: true,
  },
  previousHearing: {
    type: Date,
    default: null,
  },
  nextHearing: {
    type: Date,
    default: null,
  },
  takenToCourt: {
    type: String,
    required: true,
    enum: ['Yes', 'No'],
  },
  courtName: {
    type: String,
    default: '',
  },
  dateRecordedBy: {
    type: Date,
    required: true,
  },
  crimeType: {
    type: String,
    required: true,
    enum: [
      'Theft',
      'Assault',
      'Fraud',
      'Burglary',
      'Robbery',
      'Drug Offense',
      'Man Slaughter',
      'Attempted Murder',
      'Murder',
      'Traffic Offense',
      'Domestic Violence',
      'Other',
    ],
  },
  caseDescription: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    required: true,
    enum: [
      'active',
      'investigation',
      'trial',
      'remand',
      'closed',
      'police-bond',
      'court-bond',
    ],
    default: 'active',
    index: true,
  },
  statusHistory: {
    type: [statusHistorySchema],
    default: [],
  },
  dateCreated: {
    type: Date,
    default: Date.now,
  },
  dateUpdated: {
    type: Date,
    default: Date.now,
  },
  createdBy: {
    type: String,
    default: '',
  },
  updatedBy: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

// Indexes for better query performance
caseSchema.index({ caseId: 1, referenceNumber: 1 });
caseSchema.index({ status: 1, dateCreated: -1 });
caseSchema.index({ crimeType: 1 });
caseSchema.index({ suspectId: 1 });

module.exports = mongoose.model('Case', caseSchema);

