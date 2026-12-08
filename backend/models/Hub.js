const mongoose = require('mongoose');

const HubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hub name is required'],
      unique: true,
      trim: true
    },
    city: {
      type: String,
      required: [true, 'Hub city is required'],
      trim: true
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      match: [/^\d{6}$/, 'Pincode must be a valid 6-digit code']
    },
    isOperational: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Hub', HubSchema);
