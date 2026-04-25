const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking is required']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    default: 'inr',
    trim: true,
    lowercase: true
  },
  method: {
    type: String,
    enum: {
      values: ['cash', 'card', 'online', 'upi', 'netbanking'],
      message: '{VALUE} is not a valid payment method'
    },
    default: 'card'
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'succeeded', 'refunded', 'failed'],
      message: '{VALUE} is not a valid payment status'
    },
    default: 'pending'
  },
  stripePaymentIntentId: {
    type: String,
    default: null
  },
  stripeClientSecret: {
    type: String,
    default: null
  },
  refundAmount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

paymentSchema.index({ bookingId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ stripePaymentIntentId: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
