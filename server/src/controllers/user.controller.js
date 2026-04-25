const User = require('../models/User');

/**
 * @desc    Get all users (admin)
 * @route   GET /api/v1/users
 * @access  Private (superadmin, manager)
 */
exports.getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const query = {};

    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { licenseNumber: { $regex: search, $options: 'i' } }
      ];
    }

    // Manager can only see staff and customers
    if (req.user.role === 'manager') {
      query.role = { $in: ['staff', 'customer'] };
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .populate('branchId', 'name city')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { users },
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
 * @desc    Get single user
 * @route   GET /api/v1/users/:id
 * @access  Private
 */
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate('branchId', 'name city');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/v1/users/:id
 * @access  Private
 */
exports.updateUser = async (req, res, next) => {
  try {
    const { name, licenseNumber, phone } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (licenseNumber) updateData.licenseNumber = licenseNumber;
    if (phone) updateData.phone = phone;

    // Handle license image upload
    if (req.file) {
      updateData.licenseImage = `/uploads/licenses/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user role (admin only)
 * @route   PUT /api/v1/users/:id/role
 * @access  Private (superadmin)
 */
exports.updateRole = async (req, res, next) => {
  try {
    const { role, branchId } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role, ...(branchId && { branchId }) },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle user active status
 * @route   PUT /api/v1/users/:id/status
 * @access  Private (superadmin)
 */
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lookup customer by email or license
 * @route   GET /api/v1/users/lookup
 * @access  Private (staff, manager, superadmin)
 */
exports.lookupCustomer = async (req, res, next) => {
  try {
    const { email, license } = req.query;

    if (!email && !license) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email or license number to search.'
      });
    }

    const query = { role: 'customer' };
    if (email) query.email = { $regex: email, $options: 'i' };
    if (license) query.licenseNumber = { $regex: license, $options: 'i' };

    const customers = await User.find(query).limit(10);

    res.json({
      success: true,
      data: { customers }
    });
  } catch (error) {
    next(error);
  }
};
