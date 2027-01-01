// =============================================================
//  Payment controller – Razorpay order creation + verification
// =============================================================
const crypto   = require('crypto');
const razorpay = require('../config/razorpay');
const { query } = require('../config/db');

// ─── POST /api/payment/create-order (auth) ───────────────────
// Called when the user clicks "Buy Now". We create the order on
// Razorpay's servers and a PENDING row locally.
async function createOrder(req, res) {
  try {
    const { bookId } = req.body;
    const userId = req.user.id;

    if (!bookId) return res.status(400).json({ error: 'bookId is required.' });

    // If Razorpay keys are not configured yet, fail with a clear
    // message instead of a cryptic SDK error. Everything else on
    // the site keeps working in this mode.
    const keysConfigured =
      process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      !process.env.RAZORPAY_KEY_ID.includes('placeholder');
    if (!keysConfigured) {
      return res.status(503).json({
        error: 'Payments are not configured yet. Add your Razorpay test keys to server/.env.',
      });
    }

    // 1. Load the book and read the price from the DATABASE,
    //    never from the client (clients can be tricked/spoofed).
    const bookRows = await query(
      'SELECT id, title, price FROM books WHERE id = $1',
      [bookId]
    );
    const book = bookRows[0];
    if (!book) return res.status(404).json({ error: 'Book not found.' });

    // 2. Already purchased? Then no need to pay again.
    const owned = await query(
      `SELECT id FROM purchases WHERE user_id = $1 AND book_id = $2 AND status = 'paid'`,
      [userId, bookId]
    );
    if (owned.length > 0) {
      return res.status(409).json({ error: 'You already own this book.' });
    }

    // 3. Amount in the smallest currency unit (paise for INR)
    const amountPaise = Math.round(Number(book.price) * 100);

    // 4. Ask Razorpay to create the order
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: { bookId: String(bookId), userId: String(userId) },
    });

    // 5. Save a PENDING purchase keyed to the Razorpay order id
    await query(
      `INSERT INTO purchases (user_id, book_id, razorpay_order_id, amount, status)
       VALUES ($1, $2, $3, $4, 'pending')
       ON CONFLICT (user_id, book_id)
       DO UPDATE SET razorpay_order_id = $3, amount = $4, status = 'pending'`,
      [userId, bookId, order.id, Number(book.price)]
    );

    // 6. Return the order details the checkout widget needs
    res.json({
      orderId:    order.id,
      amount:     order.amount,   // paise
      currency:   order.currency,
      keyId:      process.env.RAZORPAY_KEY_ID, // public key – safe for the browser
      bookTitle:  book.title,
    });
  } catch (err) {
    console.error('createOrder error:', err.message);
    res.status(500).json({ error: 'Could not start the payment. Please try again.' });
  }
}

// ─── POST /api/payment/verify (auth) ────────────────────────
// Runs AFTER the checkout popup closes. We verify the signature
// SERVER-SIDE (HMAC SHA256) before trusting anything.
async function verifyPayment(req, res) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookId } = req.body;
    const userId = req.user.id;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookId) {
      return res.status(400).json({ error: 'Missing payment verification fields.' });
    }

    // 1. Recompute the expected signature:
    //    HMAC_SHA256(order_id + "|" + payment_id, key_secret)
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    // 2. Constant-time compare to prevent timing attacks
    const signatureValid = crypto.timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(String(razorpay_signature))
    );

    if (!signatureValid) {
      // Fraud attempt or corrupted payload – mark the row failed
      await query(
        `UPDATE purchases SET status = 'failed'
         WHERE user_id = $1 AND book_id = $2 AND razorpay_order_id = $3`,
        [userId, bookId, razorpay_order_id]
      );
      return res.status(400).json({ error: 'Payment verification failed.' });
    }

    // 3. Signature is genuine → mark the purchase PAID and store ids
    const rows = await query(
      `UPDATE purchases
       SET status = 'paid', razorpay_payment_id = $4
       WHERE user_id = $1 AND book_id = $2 AND razorpay_order_id = $3
       RETURNING id`,
      [userId, bookId, razorpay_order_id, razorpay_payment_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Matching pending purchase not found.' });
    }

    res.json({ message: 'Payment verified. Enjoy your book!' });
  } catch (err) {
    console.error('verifyPayment error:', err.message);
    res.status(500).json({ error: 'Could not verify the payment.' });
  }
}

module.exports = { createOrder, verifyPayment };
