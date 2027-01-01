// =============================================================
//  Book detail page – demo layout: large jacket on the left,
//  metadata article on the right, plus our real Buy/Download
//  payment logic (Razorpay checkout + signed PDF URL).
// =============================================================
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import { loadRazorpayScript } from '../utils/razorpay';
import BookJacket from '../components/BookJacket';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
export default function BookDetail() {
  const { id } = useParams();
  const { isLoggedIn, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [owned, setOwned] = useState(false);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Load the book + (if logged in) whether the user already owns it
  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/api/books/${id}`);
      setBook(data.book);

      if (isLoggedIn) {
        const mine = await api.get('/api/my-books');
        setOwned(mine.data.books.some((b) => b.id === id));
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not load the book.'));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isLoggedIn]);

  useEffect(() => { loadAll(); }, [loadAll]);

  // ─── Buy flow (unchanged secure logic) ──────────────────────
  async function handleBuy() {
    if (!isLoggedIn) {
      toast.info('Please log in to buy this ebook.');
      navigate('/login');
      return;
    }

    setBuying(true);
    try {
      const ok = await loadRazorpayScript();
      if (!ok) throw new Error('Razorpay checkout failed to load. Check your connection.');

      const { data: order } = await api.post('/api/payment/create-order', { bookId: id });

      const rzp = new window.Razorpay({
        key: order.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'Bharty Reads',
        description: `Purchase: ${order.bookTitle}`,
        order_id: order.orderId,
        handler: async (response) => {
          try {
            await api.post('/api/payment/verify', {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookId: id,
            });
            setOwned(true);
            toast.success('Payment successful – the book is now in your library!');
          } catch (error) {
            toast.error(getErrorMessage(error, 'Payment could not be verified.'));
          }
        },
        modal: { ondismiss: () => toast.info('Payment cancelled.') },
        theme: { color: '#17491c' },
      });
      rzp.open();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not start the payment.'));
    } finally {
      setBuying(false);
    }
  }

  // ─── Download flow (paid users only) ────────────────────────
  async function handleDownload() {
    setDownloading(true);
    try {
      const { data } = await api.get(`/api/books/${id}/download`);
      window.location.href = data.url; // 60-second signed URL
      toast.success('Your download has started.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Download failed.'));
    } finally {
      setDownloading(false);
    }
  }

  if (loading) return <Loader label="Loading catalogue…" />;

  if (!book) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <h2>That title isn’t here</h2>
            <p>It may have moved, or it may no longer be part of the catalogue.</p>
            <Link className="btn btn-primary" to="/">Browse the catalogue</Link>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  return (
    <div>
      <main className="section" aria-label="Book details">
        <div className="container">
          <Link to="/" className="back-link">← All books</Link>

          <div className="detail-grid" style={{ marginTop: '1.5rem' }}>
            {/* large jacket */}
            <div className="detail-jacket-wrap">
              <BookJacket book={book} large />
              {/* admin edit shortcut under the jacket */}
              {isAdmin && (
                <Link
                  className="btn btn-outline"
                  to={`/admin/edit/${book.id}`}
                  style={{ marginTop: '1rem', width: '100%', justifyContent: 'center' }}
                >
                  ✏️ Edit this book
                </Link>
              )}
            </div>

            {/* article */}
            <article className="detail-article">
              <p className="detail-category">{book.category || 'General'}</p>
              <h1 className="detail-title">{book.title}</h1>
              <p className="detail-by">by {book.author}</p>

              {book.description && <p className="detail-desc">{book.description}</p>}

              <div className="detail-actions">
                <p className="detail-price">₹{Number(book.price).toFixed(0)}</p>

                {owned ? (
                  <button className="btn btn-primary" onClick={handleDownload} disabled={downloading}>
                    {downloading ? 'Preparing download…' : '⬇ Download PDF'}
                  </button>
                ) : (
                  <button className="btn btn-primary" onClick={handleBuy} disabled={buying}>
                    {buying ? 'Opening checkout…' : 'Buy now'}
                  </button>
                )}
              </div>

              <p className="detail-note">
                {owned
                  ? 'Your copy is stored securely. Every download uses a private, expiring link.'
                  : 'Secure checkout via Razorpay (UPI, cards, net banking). Your PDF becomes available instantly after payment.'}
              </p>

              {/* metadata */}
              <div className="detail-meta">
                <h2>About this listing</h2>
                <dl className="detail-dl">
                  <dt>Category</dt>
                  <dd>{book.category || '—'}</dd>
                  <dt>Published</dt>
                  <dd>{formatDate(book.publish_date)}</dd>
                  <dt>Length</dt>
                  <dd>{book.pages ? `${book.pages} pages` : '—'}</dd>
                  <dt>Language</dt>
                  <dd>{book.language || 'English'}</dd>
                </dl>
              </div>

              <p className="note-box">
                Every listing is verified by the catalogue owner. PDFs are stored privately and
                delivered only to verified purchasers.
              </p>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
