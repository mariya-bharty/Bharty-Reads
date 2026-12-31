// =============================================================
//  Payment routes – /api/payment/*
// =============================================================
const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { createOrder, verifyPayment } = require('../controllers/paymentController');

const router = express.Router();

// Both routes need a valid JWT – we must know WHO is paying.
router.post('/create-order', requireAuth, createOrder);
router.post('/verify',       requireAuth, verifyPayment);

module.exports = router;
