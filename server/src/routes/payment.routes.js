const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth);

// Stripe config
router.get('/stripe-key', paymentController.getStripeKey);

// Create payment intent (customer only)
router.post('/create-payment-intent', role('customer'), paymentController.createPaymentIntent);

// Confirm payment after client-side Stripe success
router.post('/confirm', paymentController.confirmPayment);

// Confirm cash payment (to be collected at branch on pickup)
router.post('/confirm-cash', role('customer'), paymentController.confirmCashPayment);

// List payments
router.get('/', paymentController.getPayments);

// Process manual refund (managers+)
router.put('/:id/refund', role('superadmin', 'manager'), paymentController.processRefund);

module.exports = router;
