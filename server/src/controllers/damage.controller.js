const DamageReport = require('../models/DamageReport');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');

/**
 * @desc    Create damage report
 * @route   POST /api/v1/damage
 * @access  Private (staff, manager)
 */
exports.createDamageReport = async (req, res, next) => {
  try {
    const { bookingId, vehicleId, description, depositDeducted } = req.body;

    const reportData = { bookingId, vehicleId, description, depositDeducted };

    // Handle photo uploads
    if (req.files) {
      if (req.files.photosBefore) {
        reportData.photosBefore = req.files.photosBefore.map(f => `/uploads/damage/${f.filename}`);
      }
      if (req.files.photosAfter) {
        reportData.photosAfter = req.files.photosAfter.map(f => `/uploads/damage/${f.filename}`);
      }
    }

    const report = await DamageReport.create(reportData);

    // Update booking damage flag
    await Booking.findByIdAndUpdate(bookingId, { damageReported: true });

    await report.populate([
      { path: 'vehicleId', select: 'make model year' },
      { path: 'bookingId', select: 'customerId startDate endDate' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Damage report created',
      data: { report }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get damage reports
 * @route   GET /api/v1/damage
 * @access  Private
 */
exports.getDamageReports = async (req, res, next) => {
  try {
    const { vehicleId, bookingId, page = 1, limit = 10 } = req.query;
    const query = {};

    if (vehicleId) query.vehicleId = vehicleId;
    if (bookingId) query.bookingId = bookingId;

    const total = await DamageReport.countDocuments(query);
    const reports = await DamageReport.find(query)
      .populate('vehicleId', 'make model year')
      .populate({
        path: 'bookingId',
        select: 'customerId startDate endDate',
        populate: { path: 'customerId', select: 'name email' }
      })
      .sort({ reportedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { reports },
      meta: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resolve damage report
 * @route   PUT /api/v1/damage/:id/resolve
 * @access  Private (manager, superadmin)
 */
exports.resolveDamageReport = async (req, res, next) => {
  try {
    const { depositDeducted } = req.body;

    const report = await DamageReport.findByIdAndUpdate(
      req.params.id,
      { resolvedAt: new Date(), ...(depositDeducted !== undefined && { depositDeducted }) },
      { new: true }
    ).populate('vehicleId', 'make model');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Damage report not found' });
    }

    res.json({
      success: true,
      message: 'Damage report resolved',
      data: { report }
    });
  } catch (error) {
    next(error);
  }
};
