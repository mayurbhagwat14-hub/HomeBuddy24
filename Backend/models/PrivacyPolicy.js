const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  heading: { type: String, required: true, trim: true },
  body: { type: String, required: true, trim: true }
}, { _id: true });

const privacyPolicySchema = new mongoose.Schema({
  audience: {
    type: String,
    enum: ['all', 'user', 'vendor', 'worker'],
    unique: true,
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    default: 'Privacy Policy'
  },
  effectiveDate: {
    type: String,
    default: 'December 2026',
    trim: true
  },
  contactEmail: {
    type: String,
    default: 'support@homebuddy24.in',
    trim: true
  },
  intro: {
    type: String,
    default: '',
    trim: true
  },
  sections: {
    type: [sectionSchema],
    default: []
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('PrivacyPolicy', privacyPolicySchema);
