const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  displayName: {
    type: String,
    default: '',
  },
  role: {
    type: String,
    enum: ['admin', 'officer', 'user'],
    default: 'user',
    index: true,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  },
  phoneNumber: {
    type: String,
    default: '',
  },
  department: {
    type: String,
    default: '',
  },
  rank: {
    type: String,
    default: '',
  },
  forceNumber: {
    type: String,
    default: '',
  },
  lastLogin: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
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
userSchema.index({ email: 1, firebaseUid: 1 });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ forceNumber: 1 });

// Update the updatedAt field before saving
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('User', userSchema);

