const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer is required']
  },
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: [true, 'Vehicle is required']
  },
  branchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    required: [true, 'Branch is required']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function(value) {
        return value > this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative']
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
      message: '{VALUE} is not a valid booking status'
    },
    default: 'pending'
  },
  addOns: [{
    name: { type: String, trim: true },
    price: { type: Number, min: 0 }
  }],
  promoCode: {
    type: String,
    trim: true
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  securityDeposit: {
    type: Number,
    default: 0,
    min: 0
  },
  // GST fields
  baseAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  gstRate: {
    type: Number,
    default: 0.18
  },
  gstAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  // Driver hire
  driverRequired: {
    type: Boolean,
    default: false
  },
  driverCharge: {
    type: Number,
    default: 0,
    min: 0
  },
  // Trip type
  tripType: {
    type: String,
    enum: ['local', 'outstation', 'oneway'],
    default: 'local'
  },
  dropBranchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    default: null
  },
  pickupNotes: {
    type: String,
    trim: true
  },
  returnNotes: {
    type: String,
    trim: true
  },
  damageReported: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
bookingSchema.index({ customerId: 1, status: 1 });
bookingSchema.index({ vehicleId: 1, startDate: 1, endDate: 1 });
bookingSchema.index({ branchId: 1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
