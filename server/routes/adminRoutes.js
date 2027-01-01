// =============================================================
//  Admin routes – /api/admin/* (dashboard + purchase history)
// =============================================================
const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { getStats, listPurchases } = require('../controllers/adminController');

const router = express.Router();

// Both endpoints are visible only to the single admin account
router.get('/stats',      requireAuth, requireAdmin, getStats);
router.get('/purchases',  requireAuth, requireAdmin, listPurchases);

module.exports = router;
