// =============================================================
//  My Library routes – /api/my-books
// =============================================================
const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { myBooks } = require('../controllers/bookController');

const router = express.Router();

// Lists ebooks the logged-in user has PAID for
router.get('/', requireAuth, myBooks);

module.exports = router;
