// =============================================================
//  Admin Dashboard – catalogue/audience stats, revenue and the
//  most recent purchases. Visible only to bhartyonline@gmail.com.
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

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/api/admin/stats');
        setData(res.data);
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

  const s = (data && data.stats) || {};
  const recent = (data && data.recent) || [];

  return (
    <div>
      <main className="section" aria-label="Admin dashboard">
        <div className="container">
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
            <div className="stat-card">
              <p className="stat-label">Books</p>
              <p className="stat-value">{s.books ?? 0}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Registered users</p>
              <p className="stat-value">{s.users ?? 0}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Paid purchases</p>
              <p className="stat-value">{s.paid ?? 0}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Revenue</p>
              <p className="stat-value">₹{(s.revenue ?? 0).toFixed(0)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Pending</p>
              <p className="stat-value">{s.pending ?? 0}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Failed</p>
              <p className="stat-value">{s.failed ?? 0}</p>
            </div>
          </div>

          {/* recent activity */}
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
