const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

// All booking routes require auth
router.use(auth);

router.post('/', role('customer'), bookingController.createBooking);
router.get('/', bookingController.getBookings);
router.get('/:id', bookingController.getBooking);
router.put('/:id/status', role('staff', 'manager', 'superadmin'), bookingController.updateBookingStatus);
router.put('/:id/cancel', role('customer', 'superadmin'), bookingController.cancelBooking);

module.exports = router;
