const mongoose = require('mongoose');
const crypto = require('crypto');

const complaintSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      default: () => 'CVT-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: ['ROADS', 'SEWAGE', 'GARBAGE'],
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: { type: String, default: '' },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String, default: 'Address not found' },
    mapsLink: { type: String, default: '' },
    authority: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Authority',
      default: null,
    },
    authorityName: { type: String, default: 'Default Municipal Authority' },
    generatedSubject: { type: String, default: '' },
    generatedMessage: { type: String, default: '' },
    status: {
      type: String,
      enum: ['SENT', 'PENDING', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED'],
      default: 'PENDING',
    },
    emailSent: { type: Boolean, default: false },
    emailSentAt: { type: Date, default: null },
    // For re-send / follow-up
    followUpCount: { type: Number, default: 0 },
    lastFollowUpAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Complaint', complaintSchema);
