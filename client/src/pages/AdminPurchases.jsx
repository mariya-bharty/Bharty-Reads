// =============================================================
//  Purchase history – every purchase row with buyer, book,
//  amount, status and Razorpay references. Admin only.
// =============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';

function formatDate(d) {
  return d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';
}

export default function AdminPurchases() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/api/admin/purchases');
        setRows(data.purchases);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Could not load purchase history.'));
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <Loader label="Loading purchase history…" />;

  return (
    <div>
      <main className="section" aria-label="Purchase history">
        <div className="container">
          <div className="panel-head">
            <p className="eyebrow">Owner tools</p>
            <h1 className="panel-title">Purchase history</h1>
            <p className="panel-sub">Every order, verified server-side before being marked paid.</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', margin: '1.75rem 0 2.25rem' }}>
            <Link className="btn btn-outline" to="/admin">← Dashboard</Link>
            <Link className="btn btn-primary" to="/admin/upload">Upload a new ebook</Link>
          </div>

          {rows.length === 0 ? (
            <div className="empty-state">
              <h2>No purchases yet</h2>
              <p>Once readers buy your ebooks, each verified order is listed here.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th><th>Buyer</th><th>Book</th><th>Amount</th>
                    <th>Status</th><th>Razorpay order</th><th>Payment id</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>{formatDate(r.created_at)}</td>
                      <td>{r.user_name} · {r.user_email}</td>
                      <td>{r.book_title || '—'}</td>
                      <td>₹{Number(r.amount).toFixed(0)}</td>
                      <td><span className={`pill pill-${r.status}`}>{r.status}</span></td>
                      <td>{r.razorpay_order_id || '—'}</td>
                      <td>{r.razorpay_payment_id || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
