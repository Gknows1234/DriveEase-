const mongoose = require('mongoose');

const damageReportSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking is required']
  },
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: [true, 'Vehicle is required']
  },
  description: {
    type: String,
    required: [true, 'Damage description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  photosBefore: [{
    type: String // Local file paths
  }],
  photosAfter: [{
    type: String // Local file paths
  }],
  reportedAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: {
    type: Date
  },
  depositDeducted: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

damageReportSchema.index({ vehicleId: 1 });
damageReportSchema.index({ bookingId: 1 });

module.exports = mongoose.model('DamageReport', damageReportSchema);
