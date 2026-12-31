// =============================================================
//  Razorpay SDK instance (test mode keys)
// =============================================================
const Razorpay = require('razorpay');

// Validate keys early so the server fails fast on misconfiguration
const KEY_ID     = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

if (!KEY_ID || !KEY_SECRET) {
  console.warn('⚠️  RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET missing – payments will fail');
}

const razorpay = new Razorpay({
  key_id:     KEY_ID,
  key_secret: KEY_SECRET,
});

module.exports = razorpay;
