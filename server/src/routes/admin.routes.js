const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth);

// Dashboard analytics
router.get('/dashboard', role('superadmin'), adminController.getDashboard);
router.get('/branch-dashboard', role('manager'), adminController.getBranchDashboard);

// Branch management
router.get('/branches', auth, adminController.getBranches); // Public to any logged-in user (needed for booking)
router.post('/branches', role('superadmin'), adminController.createBranch);
router.put('/branches/:id', role('superadmin'), adminController.updateBranch);
router.delete('/branches/:id', role('superadmin'), adminController.deleteBranch);

// Promo codes
router.get('/promos', role('superadmin', 'manager'), adminController.getPromoCodes);
router.post('/promos', role('superadmin'), adminController.createPromoCode);
router.get('/promos/validate/:code', auth, adminController.validatePromoCode);
router.put('/promos/:id/toggle', role('superadmin'), adminController.togglePromoCode);

module.exports = router;
