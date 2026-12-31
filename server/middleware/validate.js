// =============================================================
//  Tiny validation helpers – no external library needed
// =============================================================

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegister({ name, email, password }) {
  if (!name || name.trim().length < 2)  return 'Name must be at least 2 characters.';
  if (!EMAIL_RE.test(email || ''))       return 'Please enter a valid email address.';
  if (!password || password.length < 6)  return 'Password must be at least 6 characters.';
  return null; // no error
}

function validateLogin({ email, password }) {
  if (!EMAIL_RE.test(email || ''))      return 'Please enter a valid email address.';
  if (!password)                        return 'Password is required.';
  return null;
}

module.exports = { validateRegister, validateLogin };
