// =============================================================
//  Book routes – /api/books/* + /api/my-books
// =============================================================
const express = require('express');

const { requireAuth, requireAdmin } = require('../middleware/auth');
const { uploadBookFiles }           = require('../middleware/upload');
const {
  listBooks, getBook, createBook, downloadBook,
} = require('../controllers/bookController');

const router = express.Router();

// Public browsing + search (?search=)
router.get('/',      listBooks);
router.get('/:id',   getBook);

// Admin upload (multipart: cover + pdf)
router.post('/', requireAuth, requireAdmin, uploadBookFiles, createBook);

// Secure download – JWT + verified paid purchase required
router.get('/:id/download', requireAuth, downloadBook);

module.exports = router;
