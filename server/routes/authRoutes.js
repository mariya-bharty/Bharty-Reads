// =============================================================
//  Auth routes – /api/auth/*
// =============================================================
const express = require('express');
const { register, login, googleLogin } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/login',    login);
// Google OAuth exchange (browser sends the Supabase access token)
router.post('/google',   googleLogin);

module.exports = router;
