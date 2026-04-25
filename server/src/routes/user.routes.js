const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const upload = require('../config/upload');

// Customer lookup (staff+)
router.get('/lookup', auth, role('staff', 'manager', 'superadmin'), userController.lookupCustomer);

// Get all users (manager+)
router.get('/', auth, role('manager', 'superadmin'), userController.getUsers);

// Get single user
router.get('/:id', auth, userController.getUser);

// Update user profile
router.put('/:id', auth, (req, res, next) => {
  req.uploadType = 'license';
  next();
}, upload.single('licenseImage'), userController.updateUser);

// Update user role (superadmin only)
router.put('/:id/role', auth, role('superadmin'), userController.updateRole);

// Toggle user active status (superadmin only)
router.put('/:id/status', auth, role('superadmin'), userController.toggleUserStatus);

module.exports = router;
