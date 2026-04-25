const express = require('express');
const router = express.Router();
const damageController = require('../controllers/damage.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const upload = require('../config/upload');

router.use(auth);

router.get('/', damageController.getDamageReports);

router.post('/', role('staff', 'manager', 'superadmin'), (req, res, next) => {
  req.uploadType = 'damage';
  next();
}, upload.fields([
  { name: 'photosBefore', maxCount: 5 },
  { name: 'photosAfter', maxCount: 5 }
]), damageController.createDamageReport);

router.put('/:id/resolve', role('manager', 'superadmin'), damageController.resolveDamageReport);

module.exports = router;
