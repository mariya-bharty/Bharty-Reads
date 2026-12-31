// =============================================================
//  Book detail page – full metadata + Buy Now / Download PDF
//  The Razorpay checkout script is loaded on demand only.
// =============================================================
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import { loadRazorpayScript } from '../utils/razorpay';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function BookDetail() {
  const { id }  = useParams();
  const { isLoggedIn } = useAuth();
  const toast   = useToast();
  const navigate = useNavigate();

  const [book, setBook]         = useState(null);
  const [owned, setOwned]       = useState(false);
  const [loading, setLoading]   = useState(true);
  const [buying, setBuying]     = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Load the book + (if logged in) whether the user owns it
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

  // ─── Buy flow ───────────────────────────────────────────────
  async function handleBuy() {
    if (!isLoggedIn) {
      toast.info('Please log in to buy this ebook.');
      navigate('/login');
      return;
    }

    setBuying(true);
    try {
      // 1. Make sure the checkout script is present
      const ok = await loadRazorpayScript();
      if (!ok) throw new Error('Razorpay checkout failed to load. Check your connection.');

      // 2. Ask OUR backend to create the order (price comes from DB)
      const { data: order } = await api.post('/api/payment/create-order', { bookId: id });

      // 3. Open the Razorpay checkout widget
      const rzp = new window.Razorpay({
        key: order.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount:   order.amount,   // paise
        currency: order.currency,
        name: 'Bharty Reads',
        description: `Purchase: ${order.bookTitle}`,
        order_id: order.orderId,
        handler: async (response) => {
          // 4. Send the result to OUR backend for HMAC verification.
          //    Only the server may mark the purchase as paid.
          try {
            await api.post('/api/payment/verify', {
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              bookId: id,
            });
            setOwned(true);
            toast.success('Payment successful – the book is now in your library!');
          } catch (error) {
            toast.error(getErrorMessage(error, 'Payment could not be verified.'));
          }
        },
        modal: {
          ondismiss: () => toast.info('Payment cancelled.'),
        },
        theme: { color: '#2E7D32' },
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
      // data.url is a 60-second signed URL from Supabase
      window.location.href = data.url;
      toast.success('Your download has started.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Download failed.'));
    } finally {
      setDownloading(false);
    }
  }

  if (loading) return <Loader label="Loading book…" />;

  if (!book) {
    return (
      <div className="page"><div className="container">
        <div className="empty-state"><p>Book not found. <Link to="/">Back to home</Link></p></div>
      </div></div>
    );
  }

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—');

  return (
    <div className="page">
      <div className="container">
        <Link to="/">← Back to all ebooks</Link>

        <div className="detail-layout" style={{ marginTop: '1.5rem' }}>
          {/* cover */}
          <img
            className="detail-cover"
            src={book.cover_url || '/placeholder-cover.svg'}
            alt={`Cover of ${book.title}`}
          />

          {/* details */}
          <div>
            <h1 style={{ marginTop: 0 }}>{book.title}</h1>
            <p className="author" style={{ fontSize: '1rem' }}>by {book.author}</p>

            {book.description && (
              <p style={{ maxWidth: '40rem' }}>{book.description}</p>
            )}

            {/* metadata grid */}
            <div className="meta-grid">
              <div className="meta-item">
                <div className="label">Price</div>
                <div className="value">₹{Number(book.price).toFixed(2)}</div>
              </div>
              <div className="meta-item">
                <div className="label">Category</div>
                <div className="value">{book.category || '—'}</div>
              </div>
              <div className="meta-item">
                <div className="label">Published</div>
                <div className="value">{formatDate(book.publish_date)}</div>
              </div>
              <div className="meta-item">
                <div className="label">Pages</div>
                <div className="value">{book.pages ?? '—'}</div>
              </div>
              <div className="meta-item">
                <div className="label">Language</div>
                <div className="value">{book.language || 'English'}</div>
              </div>
            </div>

            {/* CTA: buy OR download (never both, never a PDF preview) */}
            {owned ? (
              <button className="btn btn-primary" onClick={handleDownload} disabled={downloading}>
                {downloading ? 'Preparing download…' : '⬇ Download PDF'}
              </button>
            ) : (
              <button className="btn btn-primary" onClick={handleBuy} disabled={buying}>
                {buying ? 'Opening checkout…' : 'Buy Now'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
