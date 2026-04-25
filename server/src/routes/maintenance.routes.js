const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenance.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth);

router.get('/', role('staff', 'manager', 'superadmin'), maintenanceController.getMaintenanceLogs);
router.post('/', role('staff', 'manager', 'superadmin'), maintenanceController.createMaintenanceLog);
router.put('/:id', role('manager', 'superadmin'), maintenanceController.updateMaintenanceLog);

module.exports = router;
