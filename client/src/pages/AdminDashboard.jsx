// =============================================================
//  Admin Dashboard – catalogue stats, book list with Edit
//  buttons, and the most recent purchases. Admin only.
// =============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';

function formatDate(d) {
  return d
    ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    : '—';
}

export default function AdminDashboard() {
  const [stats, setStats]   = useState(null);
  const [recent, setRecent] = useState([]);
  const [books, setBooks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, booksRes] = await Promise.all([
          api.get('/api/admin/stats'),
          api.get('/api/books'),
        ]);
        setStats(statsRes.data.stats);
        setRecent(statsRes.data.recent);
        setBooks(booksRes.data.books);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Could not load the dashboard.'));
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <Loader label="Loading dashboard…" />;

  const s = stats || {};

  return (
    <div>
      <main className="section" aria-label="Admin dashboard">
        <div className="container">

          {/* header */}
          <div className="panel-head">
            <p className="eyebrow">Owner tools</p>
            <h1 className="panel-title">Dashboard</h1>
            <p className="panel-sub">Your catalogue, audience and sales at a glance.</p>
          </div>

          {/* quick actions */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', margin: '1.75rem 0 2.25rem' }}>
            <Link className="btn btn-primary" to="/admin/upload">Upload a new ebook</Link>
            <Link className="btn btn-outline" to="/admin/purchases">Purchase history</Link>
          </div>

          {/* stat cards */}
          <div className="stat-grid">
            {[
              { label: 'Books',            value: s.books   ?? 0 },
              { label: 'Registered users', value: s.users   ?? 0 },
              { label: 'Paid purchases',   value: s.paid    ?? 0 },
              { label: 'Revenue',          value: `₹${(s.revenue ?? 0).toFixed(0)}` },
              { label: 'Pending',          value: s.pending ?? 0 },
              { label: 'Failed',           value: s.failed  ?? 0 },
            ].map(({ label, value }) => (
              <div className="stat-card" key={label}>
                <p className="stat-label">{label}</p>
                <p className="stat-value">{value}</p>
              </div>
            ))}
          </div>

          {/* ── Catalogue with Edit buttons ── */}
          <div className="detail-meta" style={{ marginTop: '2.5rem' }}>
            <h2>Catalogue</h2>
            {books.length === 0 ? (
              <p className="section-sub">
                No books yet —{' '}
                <Link to="/admin/upload" style={{ color: 'var(--primary)' }}>upload your first ebook</Link>.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Author</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Added</th>
                      <th style={{ width: '120px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <Link to={`/books/${b.id}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                            {b.title}
                          </Link>
                        </td>
                        <td>{b.author}</td>
                        <td>{b.category || '—'}</td>
                        <td>₹{Number(b.price).toFixed(0)}</td>
                        <td>{formatDate(b.created_at)}</td>
                        <td>
                          <Link
                            className="btn btn-outline"
                            to={`/admin/edit/${b.id}`}
                            style={{ padding: '0.3rem 0.8rem', minHeight: 'auto', fontSize: '0.8rem' }}
                          >
                            ✏️ Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Recent purchases ── */}
          <div className="detail-meta" style={{ marginTop: '2.5rem' }}>
            <h2>Recent purchases</h2>
            {recent.length === 0 ? (
              <p className="section-sub">No purchases yet — sales will appear here.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th><th>Buyer</th><th>Book</th><th>Amount</th><th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((r, i) => (
                      <tr key={i}>
                        <td>{formatDate(r.created_at)}</td>
                        <td>{r.user_name} · {r.user_email}</td>
                        <td>{r.book_title || '—'}</td>
                        <td>₹{Number(r.amount).toFixed(0)}</td>
                        <td><span className={`pill pill-${r.status}`}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
}
