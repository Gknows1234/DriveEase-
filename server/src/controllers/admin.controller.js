const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');
const Payment = require('../models/Payment');
const Branch = require('../models/Branch');
const PromoCode = require('../models/PromoCode');
const MaintenanceLog = require('../models/MaintenanceLog');
const mongoose = require('mongoose');

/**
 * @desc    Get dashboard analytics (super admin)
 * @route   GET /api/v1/admin/dashboard
 * @access  Private (superadmin)
 */
exports.getDashboard = async (req, res, next) => {
  try {
    // KPI Cards
    const [
      totalRevenue,
      activeBookings,
      fleetSize,
      totalCustomers,
      totalBranches
    ] = await Promise.all([
      Payment.aggregate([
        { $match: { status: 'succeeded' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Booking.countDocuments({ status: { $in: ['confirmed', 'active'] } }),
      Vehicle.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Branch.countDocuments({ isActive: true })
    ]);

    // Revenue by month (last 12 months)
    const revenueByMonth = await Payment.aggregate([
      { $match: { status: 'succeeded', createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Booking status distribution
    const bookingDistribution = await Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Fleet utilization by branch
    const fleetByBranch = await Vehicle.aggregate([
      {
        $group: {
          _id: '$branchId',
          total: { $sum: 1 },
          available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } },
          rented: { $sum: { $cond: [{ $eq: ['$status', 'rented'] }, 1, 0] } },
          maintenance: { $sum: { $cond: [{ $eq: ['$status', 'maintenance'] }, 1, 0] } }
        }
      },
      {
        $lookup: {
          from: 'branches',
          localField: '_id',
          foreignField: '_id',
          as: 'branch'
        }
      },
      { $unwind: '$branch' },
      {
        $project: {
          branchName: '$branch.name',
          city: '$branch.city',
          total: 1,
          available: 1,
          rented: 1,
          maintenance: 1,
          utilization: {
            $cond: [{ $eq: ['$total', 0] }, 0, { $multiply: [{ $divide: ['$rented', '$total'] }, 100] }]
          }
        }
      }
    ]);

    // Top performing vehicles
    const topVehicles = await Vehicle.find()
      .sort({ averageRating: -1, totalReviews: -1 })
      .limit(5)
      .populate('branchId', 'name city');

    // Customer acquisition (new customers per month)
    const customerTrend = await User.aggregate([
      { $match: { role: 'customer', createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Recent bookings
    const recentBookings = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('customerId', 'name email')
      .populate('vehicleId', 'make model')
      .populate('branchId', 'name');

    // Total users count
    const totalUsers = await User.countDocuments();

    // Utilization rate
    const totalVehicles = fleetSize;
    const rentedVehicles = await Vehicle.countDocuments({ status: 'rented' });
    const utilization = totalVehicles > 0 ? (rentedVehicles / totalVehicles * 100) : 0;

    // Branch revenue
    const branchRevenue = await Payment.aggregate([
      {
        $lookup: { from: 'bookings', localField: 'bookingId', foreignField: '_id', as: 'booking' }
      },
      { $unwind: '$booking' },
      { $match: { status: 'succeeded' } },
      {
        $lookup: { from: 'branches', localField: 'booking.branchId', foreignField: '_id', as: 'branch' }
      },
      { $unwind: '$branch' },
      {
        $group: {
          _id: '$branch._id',
          name: { $first: '$branch.name' },
          revenue: { $sum: '$amount' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalRevenue: totalRevenue[0]?.total || 0,
        totalBookings: activeBookings,
        totalVehicles: fleetSize,
        totalUsers,
        totalBranches,
        utilization,
        revenueTrend: revenueByMonth,
        bookingDistribution,
        fleetByBranch,
        branchRevenue,
        topVehicles,
        customerTrend,
        recentBookings
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get branch manager dashboard
 * @route   GET /api/v1/admin/branch-dashboard
 * @access  Private (manager)
 */
exports.getBranchDashboard = async (req, res, next) => {
  try {
    const branchId = req.user.branchId;

    const [vehicles, bookings, revenue, staff] = await Promise.all([
      Vehicle.aggregate([
        { $match: { branchId: new mongoose.Types.ObjectId(branchId) } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Booking.countDocuments({ branchId, status: { $in: ['confirmed', 'active'] } }),
      Payment.aggregate([
        {
          $lookup: { from: 'bookings', localField: 'bookingId', foreignField: '_id', as: 'booking' }
        },
        { $unwind: '$booking' },
        { $match: { 'booking.branchId': new mongoose.Types.ObjectId(branchId), status: 'succeeded' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      User.countDocuments({ branchId, role: 'staff' })
    ]);

    // Revenue by week (last 3 months)
    const weeklyRevenue = await Payment.aggregate([
      {
        $lookup: { from: 'bookings', localField: 'bookingId', foreignField: '_id', as: 'booking' }
      },
      { $unwind: '$booking' },
      {
        $match: {
          'booking.branchId': new mongoose.Types.ObjectId(branchId),
          status: 'succeeded',
          createdAt: { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: { week: { $isoWeek: '$createdAt' }, year: { $isoWeekYear: '$createdAt' } },
          revenue: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } }
    ]);

    // Upcoming maintenance
    const upcomingMaintenance = await MaintenanceLog.find({
      vehicleId: { $in: await Vehicle.find({ branchId }).select('_id') },
      nextDueDate: { $gte: new Date(), $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
    })
      .populate('vehicleId', 'make model year')
      .sort({ nextDueDate: 1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        vehiclesByStatus: vehicles,
        activeBookings: bookings,
        totalRevenue: revenue[0]?.total || 0,
        staffCount: staff,
        weeklyRevenue,
        upcomingMaintenance
      }
    });
  } catch (error) {
    next(error);
  }
};

// ========== Branch Management ==========

/**
 * @desc    CRUD for branches
 */
exports.getBranches = async (req, res, next) => {
  try {
    const branches = await Branch.find()
      .populate('managerId', 'name email')
      .sort({ name: 1 });
    res.json({ success: true, data: { branches } });
  } catch (error) {
    next(error);
  }
};

exports.createBranch = async (req, res, next) => {
  try {
    const branch = await Branch.create(req.body);
    // If manager assigned, update their branchId
    if (req.body.managerId) {
      await User.findByIdAndUpdate(req.body.managerId, { branchId: branch._id });
    }
    res.status(201).json({ success: true, message: 'Branch created', data: { branch } });
  } catch (error) {
    next(error);
  }
};

exports.updateBranch = async (req, res, next) => {
  try {
    const branch = await Branch.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('managerId', 'name email');
    if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
    res.json({ success: true, message: 'Branch updated', data: { branch } });
  } catch (error) {
    next(error);
  }
};

exports.deleteBranch = async (req, res, next) => {
  try {
    const branch = await Branch.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
    res.json({ success: true, message: 'Branch deactivated' });
  } catch (error) {
    next(error);
  }
};

// ========== Promo Codes ==========

exports.getPromoCodes = async (req, res, next) => {
  try {
    const promos = await PromoCode.find().sort({ createdAt: -1 });
    res.json({ success: true, data: { promos } });
  } catch (error) {
    next(error);
  }
};

exports.createPromoCode = async (req, res, next) => {
  try {
    const promo = await PromoCode.create(req.body);
    res.status(201).json({ success: true, message: 'Promo code created', data: { promo } });
  } catch (error) {
    next(error);
  }
};

exports.validatePromoCode = async (req, res, next) => {
  try {
    const { code } = req.params;
    const promo = await PromoCode.findOne({ code: code.toUpperCase() });

    if (!promo) {
      return res.status(404).json({ success: false, message: 'Promo code not found' });
    }

    if (!promo.isValid) {
      return res.status(400).json({ success: false, message: 'Promo code is expired or exhausted' });
    }

    res.json({
      success: true,
      data: { promo: { code: promo.code, discountPercent: promo.discountPercent } }
    });
  } catch (error) {
    next(error);
  }
};

exports.togglePromoCode = async (req, res, next) => {
  try {
    const promo = await PromoCode.findById(req.params.id);
    if (!promo) return res.status(404).json({ success: false, message: 'Promo code not found' });
    promo.isActive = !promo.isActive;
    await promo.save();
    res.json({ success: true, message: `Promo code ${promo.isActive ? 'activated' : 'deactivated'}`, data: { promo } });
  } catch (error) {
    next(error);
  }
};
