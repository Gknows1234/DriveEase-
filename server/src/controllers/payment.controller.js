const Stripe = require('stripe');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * @desc    Get the Stripe publishable key (for client-side initialisation)
 * @route   GET /api/v1/payments/stripe-key
 * @access  Private
 */
exports.getStripeKey = async (req, res) => {
  res.json({
    success: true,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
  });
};

/**
 * @desc    Create a Stripe PaymentIntent and a pending Payment record
 * @route   POST /api/v1/payments/create-payment-intent
 * @access  Private (customer)
 */
exports.createPaymentIntent = async (req, res, next) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId).populate('customerId', 'name email');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ensure the requesting customer owns this booking
    if (req.user.role === 'customer' && booking.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Amount in paise (Stripe INR uses smallest currency unit)
    const amountInPaise = Math.round(booking.totalPrice * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInPaise,
      currency: 'inr',
      automatic_payment_methods: { enabled: true },
      metadata: {
        bookingId: booking._id.toString(),
        customerId: req.user._id.toString(),
        customerEmail: booking.customerId.email
      },
      description: `DriveEase booking #${booking._id.toString().slice(-6)}`
    });

    // Create a pending Payment record
    const payment = await Payment.create({
      bookingId: booking._id,
      amount: booking.totalPrice,
      currency: 'inr',
      method: 'card',
      status: 'pending',
      stripePaymentIntentId: paymentIntent.id,
      stripeClientSecret: paymentIntent.client_secret
    });

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentId: payment._id,
        amount: booking.totalPrice
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Confirm a Stripe payment (called after successful client-side confirmation)
 * @route   POST /api/v1/payments/confirm
 * @access  Private
 */
exports.confirmPayment = async (req, res, next) => {
  try {
    const { paymentIntentId, paymentMethod: method } = req.body;

    // Verify with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: `Payment not completed. Status: ${paymentIntent.status}`
      });
    }

    // Update Payment record
    const payment = await Payment.findOneAndUpdate(
      { stripePaymentIntentId: paymentIntentId },
      { status: 'succeeded', method: method || 'card' },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    // Mark booking confirmed
    await Booking.findByIdAndUpdate(payment.bookingId, { status: 'confirmed' });

    res.json({
      success: true,
      message: 'Payment confirmed successfully',
      data: { payment }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Confirm a cash payment (payment collected at branch on pickup)
 * @route   POST /api/v1/payments/confirm-cash
 * @access  Private (customer)
 */
exports.confirmCashPayment = async (req, res, next) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId).populate('customerId', 'name email');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ensure the requesting customer owns this booking
    if (req.user.role === 'customer' && booking.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Create a pending cash Payment record (amount collected at pickup)
    const payment = await Payment.create({
      bookingId: booking._id,
      amount: booking.totalPrice,
      currency: 'inr',
      method: 'cash',
      status: 'pending',
    });

    // Mark booking as confirmed
    await Booking.findByIdAndUpdate(booking._id, { status: 'confirmed', paymentMethod: 'cash' });

    res.json({
      success: true,
      message: 'Booking confirmed! Cash payment to be collected at branch on pickup.',
      data: { payment }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get payments (filtered by role)
 * @route   GET /api/v1/payments
 * @access  Private
 */
exports.getPayments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {};

    if (status) query.status = status;

    // Customer sees only own payments
    if (req.user.role === 'customer') {
      const bookings = await Booking.find({ customerId: req.user._id }).select('_id');
      query.bookingId = { $in: bookings.map(b => b._id) };
    }

    const total = await Payment.countDocuments(query);
    const payments = await Payment.find(query)
      .populate({
        path: 'bookingId',
        select: 'customerId vehicleId startDate endDate totalPrice status',
        populate: [
          { path: 'vehicleId', select: 'make model' },
          { path: 'customerId', select: 'name email' }
        ]
      })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { payments },
      meta: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Process refund via Stripe
 * @route   PUT /api/v1/payments/:id/refund
 * @access  Private (superadmin, manager)
 */
exports.processRefund = async (req, res, next) => {
  try {
    const { refundAmount } = req.body;

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    if (payment.status !== 'succeeded') {
      return res.status(400).json({ success: false, message: 'Can only refund successful payments' });
    }

    const amount = refundAmount || payment.amount;
    if (amount > payment.amount) {
      return res.status(400).json({ success: false, message: 'Refund amount exceeds payment amount' });
    }

    // Issue Stripe refund if paid via Stripe
    if (payment.stripePaymentIntentId) {
      await stripe.refunds.create({
        payment_intent: payment.stripePaymentIntentId,
        amount: Math.round(amount * 100) // paise
      });
    }

    payment.status = 'refunded';
    payment.refundAmount = amount;
    await payment.save();

    // Update booking status
    await Booking.findByIdAndUpdate(payment.bookingId, { status: 'cancelled' });

    res.json({
      success: true,
      message: `Refund of ₹${amount.toFixed(2)} processed successfully`,
      data: { payment }
    });
  } catch (error) {
    next(error);
  }
};
