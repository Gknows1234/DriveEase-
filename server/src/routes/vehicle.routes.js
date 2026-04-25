const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicle.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const upload = require('../config/upload');

// Public routes
router.get('/compare', vehicleController.compareVehicles);
router.get('/', vehicleController.getVehicles);
router.get('/:id', vehicleController.getVehicle);
router.get('/:id/availability', vehicleController.checkAvailability);

// Protected routes (manager+)
router.post('/', auth, role('manager', 'superadmin'), (req, res, next) => {
  req.uploadType = 'vehicle';
  next();
}, upload.array('images', 10), vehicleController.createVehicle);

router.put('/:id', auth, role('manager', 'superadmin'), (req, res, next) => {
  req.uploadType = 'vehicle';
  next();
}, upload.array('images', 10), vehicleController.updateVehicle);

router.delete('/:id', auth, role('superadmin'), vehicleController.deleteVehicle);

module.exports = router;
