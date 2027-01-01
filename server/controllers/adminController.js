// =============================================================
//  Admin controller – dashboard stats + purchase history.
//  Every route using this is gated by requireAuth + requireAdmin,
//  and only bhartyonline@gmail.com can hold the admin role.
// =============================================================
const { query } = require('../config/db');

// GET /api/admin/stats
async function getStats(_req, res) {
  try {
    // catalogue size
    const [books]   = await query('SELECT COUNT(*)::int AS n FROM books');
    // registered users
    const [users]   = await query('SELECT COUNT(*)::int AS n FROM users');
    // purchase counts per status + revenue from paid orders
    const byStatus  = await query(
      `SELECT status, COUNT(*)::int AS n, COALESCE(SUM(amount),0)::float AS total
       FROM purchases GROUP BY status`
    );
    const paidRow    = byStatus.find((r) => r.status === 'paid');
    const pendingRow = byStatus.find((r) => r.status === 'pending');
    const failedRow  = byStatus.find((r) => r.status === 'failed');

    // recent activity for the dashboard list
    const recent = await query(
      `SELECT p.created_at, p.status, p.amount,
              u.email AS user_email, u.name AS user_name,
              b.title AS book_title
       FROM purchases p
       LEFT JOIN users u ON u.id = p.user_id
       LEFT JOIN books b ON b.id = p.book_id
       ORDER BY p.created_at DESC
       LIMIT 8`
    );

    res.json({
      stats: {
        books:   books.n,
        users:   users.n,
        paid:     paidRow ? paidRow.n : 0,
        pending:  pendingRow ? pendingRow.n : 0,
        failed:   failedRow ? failedRow.n : 0,
        revenue:  paidRow ? paidRow.total : 0,
      },
      recent,
    });
  } catch (err) {
    console.error('adminStats error:', err.message);
    res.status(500).json({ error: 'Could not load dashboard stats.' });
  }
}

// GET /api/admin/purchases – full purchase history
async function listPurchases(_req, res) {
  try {
    const rows = await query(
      `SELECT p.id, p.status, p.amount, p.created_at,
              p.razorpay_order_id, p.razorpay_payment_id,
              u.email AS user_email, u.name AS user_name,
              b.title AS book_title
       FROM purchases p
       LEFT JOIN users u ON u.id = p.user_id
       LEFT JOIN books b ON b.id = p.book_id
       ORDER BY p.created_at DESC
       LIMIT 200`
    );
    res.json({ purchases: rows });
  } catch (err) {
    console.error('listPurchases error:', err.message);
    res.status(500).json({ error: 'Could not load purchase history.' });
  }
}

module.exports = { getStats, listPurchases };
