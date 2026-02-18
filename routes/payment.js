const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// Create Payment Intent
router.post('/create-payment-intent', paymentController.createPaymentIntent);

// Get Stripe Config
router.get('/config/stripe-key', paymentController.getStripeConfig);

module.exports = router;
