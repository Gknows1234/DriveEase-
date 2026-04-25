const MaintenanceLog = require('../models/MaintenanceLog');
const Vehicle = require('../models/Vehicle');

/**
 * @desc    Get maintenance logs
 * @route   GET /api/v1/maintenance
 * @access  Private (staff, manager, superadmin)
 */
exports.getMaintenanceLogs = async (req, res, next) => {
  try {
    const { vehicleId, upcoming, page = 1, limit = 10 } = req.query;
    const query = {};

    if (vehicleId) query.vehicleId = vehicleId;
    if (upcoming === 'true') {
      query.nextDueDate = { $gte: new Date() };
    }

    // Manager: only their branch vehicles
    if (req.user.role === 'manager' && req.user.branchId) {
      const branchVehicles = await Vehicle.find({ branchId: req.user.branchId }).select('_id');
      query.vehicleId = { $in: branchVehicles.map(v => v._id) };
    }

    const total = await MaintenanceLog.countDocuments(query);
    const logs = await MaintenanceLog.find(query)
      .populate('vehicleId', 'make model year')
      .populate('completedBy', 'name')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { logs },
      meta: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create maintenance log
 * @route   POST /api/v1/maintenance
 * @access  Private (staff, manager, superadmin)
 */
exports.createMaintenanceLog = async (req, res, next) => {
  try {
    const logData = {
      ...req.body,
      completedBy: req.user._id
    };

    const log = await MaintenanceLog.create(logData);

    // Optionally set vehicle to maintenance status
    if (req.body.setMaintenance) {
      await Vehicle.findByIdAndUpdate(req.body.vehicleId, { status: 'maintenance' });
    }

    await log.populate([
      { path: 'vehicleId', select: 'make model year' },
      { path: 'completedBy', select: 'name' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Maintenance log created',
      data: { log }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update maintenance log
 * @route   PUT /api/v1/maintenance/:id
 * @access  Private (manager, superadmin)
 */
exports.updateMaintenanceLog = async (req, res, next) => {
  try {
    const log = await MaintenanceLog.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('vehicleId', 'make model year');

    if (!log) {
      return res.status(404).json({ success: false, message: 'Maintenance log not found' });
    }

    // If maintenance is done, set vehicle back to available
    if (req.body.completed) {
      await Vehicle.findByIdAndUpdate(log.vehicleId._id, { status: 'available' });
    }

    res.json({
      success: true,
      message: 'Maintenance log updated',
      data: { log }
    });
  } catch (error) {
    next(error);
  }
};
