const Review = require('../models/Review');
const Booking = require('../models/Booking');

/**
 * @desc    Create review (after completed booking)
 * @route   POST /api/v1/reviews
 * @access  Private (customer)
 */
exports.createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;

    // Verify booking belongs to customer and is completed
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only review your own bookings' });
    }

    if (!['completed', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Can only review completed or confirmed bookings' });
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({ bookingId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You already reviewed this booking' });
    }

    const review = await Review.create({
      bookingId,
      customerId: req.user._id,
      vehicleId: booking.vehicleId,
      rating,
      comment
    });

    await review.populate('customerId', 'name');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: { review }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get reviews for a vehicle
 * @route   GET /api/v1/reviews/vehicle/:vehicleId
 * @access  Public
 */
exports.getVehicleReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const total = await Review.countDocuments({ vehicleId: req.params.vehicleId });
    const reviews = await Review.find({ vehicleId: req.params.vehicleId })
      .populate('customerId', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { reviews },
      meta: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};
