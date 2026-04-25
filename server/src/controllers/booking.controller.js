const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const Payment = require('../models/Payment');
const PromoCode = require('../models/PromoCode');
const User = require('../models/User');
const { calculateDynamicPrice } = require('../services/pricing.service');
const { addLoyaltyPoints } = require('../services/loyalty.service');
const { createNotification } = require('../services/notification.service');
const { sendInvoiceEmail } = require('../services/email.service');

/**
 * @desc    Create a new booking
 * @route   POST /api/v1/bookings
 * @access  Private (customer)
 */
exports.createBooking = async (req, res, next) => {
  try {
    const { vehicleId, startDate, endDate, addOns, promoCode, paymentMethod,
            driverRequired, tripType, dropBranchId } = req.body;

    // Get vehicle
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (vehicle.status === 'maintenance') {
      return res.status(400).json({ success: false, message: 'Vehicle is under maintenance' });
    }

    // Check availability
    const conflicting = await Booking.countDocuments({
      vehicleId,
      status: { $in: ['confirmed', 'active'] },
      $or: [{ startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } }]
    });

    if (conflicting > 0) {
      return res.status(400).json({ success: false, message: 'Vehicle is not available for these dates' });
    }

    // Calculate days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    if (days < 1) {
      return res.status(400).json({ success: false, message: 'Minimum booking duration is 1 day' });
    }

    // Calculate dynamic price per day
    const pricingInfo = await calculateDynamicPrice(vehicle);
    let basePrice = pricingInfo.adjustedPrice * days;

    // Trip type surcharge
    const tripSurcharges = { local: 0, outstation: 0.20, oneway: 0.15 };
    const tripSurcharge = tripSurcharges[tripType] || 0;
    if (tripSurcharge > 0) basePrice += basePrice * tripSurcharge;

    // Add-ons
    let addOnTotal = 0;
    const processedAddOns = [];
    if (addOns && addOns.length > 0) {
      const addOnPrices = { 'GPS': 100, 'Child Seat': 150, 'Insurance': 200, 'WiFi Hotspot': 75 };
      addOns.forEach(addon => {
        const price = addOnPrices[addon] || 0;
        addOnTotal += price * days;
        processedAddOns.push({ name: addon, price: price * days });
      });
    }

    // Driver hire
    const driverChargePerDay = 500;
    const driverCharge = driverRequired ? driverChargePerDay * days : 0;

    // Subtotal (pre-discount, pre-GST)
    let subtotal = basePrice + addOnTotal + driverCharge;

    // Promo code
    let discountAmount = 0;
    if (promoCode) {
      const promo = await PromoCode.findOne({
        code: promoCode.toUpperCase(),
        isActive: true,
        expiresAt: { $gt: new Date() }
      });
      if (promo && promo.usedCount < promo.usageLimit) {
        discountAmount = (subtotal * promo.discountPercent) / 100;
        subtotal -= discountAmount;
        promo.usedCount += 1;
        await promo.save();
      }
    }

    // Loyalty points discount
    let loyaltyDiscount = 0;
    if (req.body.useLoyaltyPoints) {
      const user = await User.findById(req.user._id);
      // 100 pts = ₹500 discount, max 20% of subtotal
      const maxDiscount = Math.floor(user.loyaltyPoints / 100) * 500;
      loyaltyDiscount = Math.min(maxDiscount, subtotal * 0.2);
      subtotal -= loyaltyDiscount;
      // Deduct correct number of points (ceil to nearest 100)
      user.loyaltyPoints -= Math.ceil(loyaltyDiscount / 500) * 100;
      await user.save();
    }

    // GST (18% = CGST 9% + SGST 9%)
    const GST_RATE = 0.18;
    const SECURITY_DEPOSIT = 5000;
    const baseAmount = Math.round(subtotal * 100) / 100;
    const gstAmount = Math.round(baseAmount * GST_RATE * 100) / 100;
    const totalPrice = Math.round((baseAmount + gstAmount + SECURITY_DEPOSIT) * 100) / 100;

    // Create booking (pending until Stripe payment confirmed)
    const booking = await Booking.create({
      customerId: req.user._id,
      vehicleId,
      branchId: vehicle.branchId,
      dropBranchId: dropBranchId || vehicle.branchId,
      startDate: start,
      endDate: end,
      tripType: tripType || 'local',
      driverRequired: !!driverRequired,
      driverCharge,
      totalPrice,
      baseAmount,
      gstAmount,
      gstRate: GST_RATE,
      securityDeposit: SECURITY_DEPOSIT,
      addOns: processedAddOns,
      promoCode: promoCode ? promoCode.toUpperCase() : undefined,
      discountAmount: discountAmount + loyaltyDiscount,
      status: 'pending'
    });

    // Pending payment record — Stripe will confirm it
    await Payment.create({
      bookingId: booking._id,
      amount: booking.totalPrice,
      currency: 'inr',
      method: paymentMethod || 'card',
      status: 'pending'
    });

    // Loyalty points (1 point per ₹1 spent on base amount)
    await addLoyaltyPoints(req.user._id, Math.floor(baseAmount));

    // Notification
    await createNotification(
      req.user._id,
      'booking',
      `Your booking #${booking._id.toString().slice(-6)} is pending payment. Total: ₹${booking.totalPrice.toFixed(2)} (incl. 18% GST)`,
      req.io
    );

    // Send PDF Invoice Email
    const paymentRecord = await Payment.findOne({ bookingId: booking._id });
    await sendInvoiceEmail(booking, req.user, paymentRecord, vehicle);

    await booking.populate([
      { path: 'vehicleId', select: 'make model year images type' },
      { path: 'branchId', select: 'name city address' },
      { path: 'dropBranchId', select: 'name city address' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: { booking }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all bookings (filtered by role)
 * @route   GET /api/v1/bookings
 * @access  Private
 */
exports.getBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10, startDate, endDate } = req.query;
    const query = {};

    // Filter by role
    if (req.user.role === 'customer') {
      query.customerId = req.user._id;
    } else if (req.user.role === 'manager' || req.user.role === 'staff') {
      // Get branch
      if (req.user.branchId) {
        query.branchId = req.user.branchId;
      }
    }
    // superadmin sees all

    if (status) query.status = status;
    
    // Date range filtering (for schedule/calendar)
    if (startDate || endDate) {
      query.$or = [
        { startDate: { $gte: startDate ? new Date(startDate) : new Date(0), $lte: endDate ? new Date(endDate) : new Date('2100-01-01') } },
        { endDate: { $gte: startDate ? new Date(startDate) : new Date(0), $lte: endDate ? new Date(endDate) : new Date('2100-01-01') } },
        // Overlapping bookings: starts before range, ends after range
        { startDate: { $lte: startDate ? new Date(startDate) : new Date(0) }, endDate: { $gte: endDate ? new Date(endDate) : new Date('2100-01-01') } }
      ];
    }

    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('vehicleId', 'make model year images type pricePerDay')
      .populate('customerId', 'name email phone')
      .populate('branchId', 'name city')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { bookings },
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single booking
 * @route   GET /api/v1/bookings/:id
 * @access  Private
 */
exports.getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('vehicleId')
      .populate('customerId', 'name email phone licenseNumber')
      .populate('branchId');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ensure customer can only see their own bookings
    if (req.user.role === 'customer' && booking.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Get payment info
    const payment = await Payment.findOne({ bookingId: booking._id });

    res.json({
      success: true,
      data: { booking, payment }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update booking status
 * @route   PUT /api/v1/bookings/:id/status
 * @access  Private (staff, manager, superadmin)
 */
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status, pickupNotes, returnNotes } = req.body;
    const updateData = { status };

    if (pickupNotes) updateData.pickupNotes = pickupNotes;
    if (returnNotes) updateData.returnNotes = returnNotes;

    // If completing a booking, set vehicle status based on damage
    if (status === 'completed') {
      const booking = await Booking.findById(req.params.id);
      if (booking) {
        // If damage was reported, send vehicle to maintenance
        const vehicleStatus = booking.damageReported ? 'maintenance' : 'available';
        await Vehicle.findByIdAndUpdate(booking.vehicleId, { status: vehicleStatus });
      }
    }

    // If activating (pickup), set vehicle to rented
    if (status === 'active') {
      const booking = await Booking.findById(req.params.id);
      if (booking) {
        await Vehicle.findByIdAndUpdate(booking.vehicleId, { status: 'rented' });
      }
    }

    const booking = await Booking.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).populate('vehicleId', 'make model').populate('customerId', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Notify customer
    await createNotification(
      booking.customerId._id,
      'booking',
      `Your booking for ${booking.vehicleId.make} ${booking.vehicleId.model} is now ${status}.`,
      req.io
    );

    res.json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: { booking }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel booking
 * @route   PUT /api/v1/bookings/:id/cancel
 * @access  Private (customer, superadmin)
 */
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (req.user.role === 'customer' && booking.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel a ${booking.status} booking` });
    }

    const previousStatus = booking.status; // capture before overwriting
    booking.status = 'cancelled';
    await booking.save();

    // Only set vehicle back to available if it was confirmed (not physically rented out).
    // If booking was 'active', the car is physically with the customer — staff processes return separately.
    if (previousStatus === 'confirmed') {
      await Vehicle.findByIdAndUpdate(booking.vehicleId, { status: 'available' });
    }

    // Update payment
    await Payment.findOneAndUpdate(
      { bookingId: booking._id },
      { status: 'refunded', refundAmount: booking.totalPrice }
    );

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking }
    });
  } catch (error) {
    next(error);
  }
};
