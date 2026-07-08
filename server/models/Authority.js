const mongoose = require('mongoose');

const authoritySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['municipal_corporation', 'nagar_parishad', 'gram_panchayat'],
      required: true,
    },
    state: { type: String, required: true },
    district: { type: String, required: true },
    city: { type: String },
    contactEmail: { type: String, required: true },
    portalUrl: { type: String, default: '' },
    // Keywords derived from address to help match complaints
    keywords: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Authority', authoritySchema);
