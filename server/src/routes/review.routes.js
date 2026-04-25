const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

// Public: get vehicle reviews
router.get('/vehicle/:vehicleId', reviewController.getVehicleReviews);

// Protected: create review
router.post('/', auth, role('customer'), reviewController.createReview);

module.exports = router;
