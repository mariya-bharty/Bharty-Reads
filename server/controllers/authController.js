// =============================================================
//  Auth controller – register / login
// =============================================================
const bcrypt        = require('bcrypt');
const jwt           = require('jsonwebtoken');
const crypto        = require('crypto');
const { query }     = require('../config/db');
const { supabase }  = require('../config/supabase');
const { validateRegister, validateLogin } = require('../middleware/validate');

// POST /api/auth/register
async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    // 1. Validate input
    const err = validateRegister({ name, email, password });
    if (err) return res.status(400).json({ error: err });

    const normalizedEmail = email.trim().toLowerCase();

    // Single-admin rule: the ADMIN_EMAIL account becomes the one and
    // only admin; everyone else is registered as a regular user.
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const role = normalizedEmail === adminEmail ? 'admin' : 'user';

    // 2. Reject duplicates early
    const existing = await query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // 3. Hash the password (bcrypt, 12 rounds – never store plain text)
    const passwordHash = await bcrypt.hash(password, 12);

    // 4. Create the user (first user could be promoted to admin via SQL)
    const rows = await query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role`,
      [name.trim(), normalizedEmail, passwordHash, role]
    );

    const user = rows[0];

    // 5. Issue a JWT so the user is logged in right away
    const token = signToken(user);
    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error('register error:', err.message);
    res.status(500).json({ error: 'Could not create your account. Please try again.' });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    const err = validateLogin({ email, password });
    if (err) return res.status(400).json({ error: err });

    const normalizedEmail = (email || '').trim().toLowerCase();

    // 2. Look the user up
    const rows = await query('SELECT * FROM users WHERE email = $1', [normalizedEmail]);
    const user = rows[0];
    if (!user) {
      // Same message for unknown email vs wrong password (no user enumeration)
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // 3. Compare the password against the stored hash
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // 4. Issue a JWT
    const token = signToken(user);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error('login error:', err.message);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
}

// Shared JWT helper
function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// ─── POST /api/auth/google ────────────────────────────────────
// Exchanges a Supabase (Google OAuth) session for OUR app JWT.
// Security: we only trust the access token after verifying it
// against Supabase server-side – the browser payload alone is
// never sufficient to mint a session.
async function googleLogin(req, res) {
  try {
    const { accessToken } = req.body || {};
    if (!accessToken) {
      return res.status(400).json({ error: 'Google sign-in token missing.' });
    }

    // 1. Verify the token with the service-role Supabase client.
    const { data, error } = await supabase.auth.getUser(accessToken);
    if (error || !data || !data.user) {
      return res.status(401).json({ error: 'Google sign-in could not be verified.' });
    }

    const email = String(data.user.email || '').toLowerCase();
    if (!email) {
      return res.status(401).json({ error: 'Google account has no email address.' });
    }

    // Display name from Google profile, falling back to email handle.
    const profileName =
      (data.user.user_metadata && (data.user.user_metadata.full_name || data.user.user_metadata.name)) ||
      email.split('@')[0];

    // 2. Single-admin rule, identical to registration: only the
    //    ADMIN_EMAIL account may hold the admin role.
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const role = email === adminEmail ? 'admin' : 'user';

    // 3. Find or create the app user row. Google accounts get a
    //    random unusable password hash (they sign in via Google),
    //    which keeps the password_hash NOT NULL column happy.
    let rows = await query(
      'SELECT id, name, email, role FROM users WHERE email = $1',
      [email]
    );

    if (rows.length === 0) {
      const randomSecret = crypto.randomBytes(32).toString('hex');
      const passwordHash = await bcrypt.hash(randomSecret, 12);
      rows = await query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role`,
        [String(profileName).slice(0, 80), email, passwordHash, role]
      );
    }
    const user = rows[0];

    // 4. Issue our own JWT exactly like email/password login.
    const token = signToken(user);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error('googleLogin error:', err.message);
    res.status(500).json({ error: 'Google sign-in failed. Please try again.' });
  }
}

module.exports = { register, login, googleLogin };
