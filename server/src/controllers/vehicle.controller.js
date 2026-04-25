const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const { calculateDynamicPrice } = require('../services/pricing.service');

/**
 * @desc    Get all vehicles with filtering, sorting, pagination
 * @route   GET /api/v1/vehicles
 * @access  Public
 */
exports.getVehicles = async (req, res, next) => {
  try {
    const {
      type, fuelType, transmission, branch, city,
      minPrice, maxPrice, minSeats, maxSeats,
      search, sort = '-createdAt',
      page = 1, limit = 12,
      status
    } = req.query;

    const query = {};

    if (type) query.type = type;
    if (fuelType) query.fuelType = fuelType;
    if (transmission) query.transmission = transmission;
    if (branch) query.branchId = branch;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { make: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = parseFloat(minPrice);
      if (maxPrice) query.pricePerDay.$lte = parseFloat(maxPrice);
    }
    if (minSeats || maxSeats) {
      query.seats = {};
      if (minSeats) query.seats.$gte = parseInt(minSeats);
      if (maxSeats) query.seats.$lte = parseInt(maxSeats);
    }

    // If city filter, find branches in that city first
    if (city) {
      const Branch = require('../models/Branch');
      const branches = await Branch.find({ city: { $regex: city, $options: 'i' } });
      query.branchId = { $in: branches.map(b => b._id) };
    }

    // Sort mapping
    let sortOption = {};
    switch (sort) {
      case 'price_asc': sortOption = { pricePerDay: 1 }; break;
      case 'price_desc': sortOption = { pricePerDay: -1 }; break;
      case 'rating': sortOption = { averageRating: -1 }; break;
      case 'newest': sortOption = { createdAt: -1 }; break;
      default: sortOption = { createdAt: -1 };
    }

    const total = await Vehicle.countDocuments(query);
    const vehicles = await Vehicle.find(query)
      .populate('branchId', 'name city address')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Add dynamic pricing info to each vehicle
    const vehiclesWithPricing = await Promise.all(vehicles.map(async (v) => {
      const vehicleObj = v.toObject();
      const pricingInfo = await calculateDynamicPrice(v);
      return { ...vehicleObj, ...pricingInfo };
    }));

    res.json({
      success: true,
      data: { vehicles: vehiclesWithPricing },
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
 * @desc    Get single vehicle
 * @route   GET /api/v1/vehicles/:id
 * @access  Public
 */
exports.getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('branchId', 'name city address phone');

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    const vehicleObj = vehicle.toObject();
    const pricingInfo = await calculateDynamicPrice(vehicle);

    res.json({
      success: true,
      data: { vehicle: { ...vehicleObj, ...pricingInfo } }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create vehicle
 * @route   POST /api/v1/vehicles
 * @access  Private (superadmin, manager)
 */
exports.createVehicle = async (req, res, next) => {
  try {
    const vehicleData = { ...req.body };

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      vehicleData.images = req.files.map(f => `/uploads/vehicles/${f.filename}`);
    }

    // Parse features if sent as string
    if (typeof vehicleData.features === 'string') {
      vehicleData.features = vehicleData.features.split(',').map(f => f.trim());
    }

    const vehicle = await Vehicle.create(vehicleData);
    await vehicle.populate('branchId', 'name city');

    res.status(201).json({
      success: true,
      message: 'Vehicle created successfully',
      data: { vehicle }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update vehicle
 * @route   PUT /api/v1/vehicles/:id
 * @access  Private (superadmin, manager)
 */
exports.updateVehicle = async (req, res, next) => {
  try {
    const updateData = { ...req.body };

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(f => `/uploads/vehicles/${f.filename}`);
      // Append to existing images or replace
      if (req.body.appendImages === 'true') {
        const vehicle = await Vehicle.findById(req.params.id);
        updateData.images = [...(vehicle.images || []), ...newImages];
      } else {
        updateData.images = newImages;
      }
    }

    if (typeof updateData.features === 'string') {
      updateData.features = updateData.features.split(',').map(f => f.trim());
    }

    delete updateData.appendImages;

    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).populate('branchId', 'name city');

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    res.json({
      success: true,
      message: 'Vehicle updated successfully',
      data: { vehicle }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete vehicle
 * @route   DELETE /api/v1/vehicles/:id
 * @access  Private (superadmin)
 */
exports.deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    // Check for active bookings
    const activeBookings = await Booking.countDocuments({
      vehicleId: vehicle._id,
      status: { $in: ['pending', 'confirmed', 'active'] }
    });

    if (activeBookings > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete vehicle with active bookings'
      });
    }

    await vehicle.deleteOne();

    res.json({
      success: true,
      message: 'Vehicle deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check vehicle availability for date range
 * @route   GET /api/v1/vehicles/:id/availability
 * @access  Public
 */
exports.checkAvailability = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Both startDate and endDate are required'
      });
    }

    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    if (vehicle.status === 'maintenance') {
      return res.json({
        success: true,
        data: { available: false, reason: 'Vehicle is under maintenance' }
      });
    }

    // Check for overlapping bookings
    const conflictingBookings = await Booking.countDocuments({
      vehicleId: vehicle._id,
      status: { $in: ['confirmed', 'active'] },
      $or: [
        { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } }
      ]
    });

    res.json({
      success: true,
      data: {
        available: conflictingBookings === 0,
        reason: conflictingBookings > 0 ? 'Vehicle is booked for these dates' : null
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Compare vehicles (up to 3)
 * @route   GET /api/v1/vehicles/compare
 * @access  Public
 */
exports.compareVehicles = async (req, res, next) => {
  try {
    const { ids } = req.query; // comma-separated IDs

    if (!ids) {
      return res.status(400).json({
        success: false,
        message: 'Please provide vehicle IDs to compare'
      });
    }

    const vehicleIds = ids.split(',').slice(0, 3);
    const vehicles = await Vehicle.find({ _id: { $in: vehicleIds } })
      .populate('branchId', 'name city');

    res.json({
      success: true,
      data: { vehicles }
    });
  } catch (error) {
    next(error);
  }
};
