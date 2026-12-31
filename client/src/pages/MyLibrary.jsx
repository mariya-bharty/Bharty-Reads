// =============================================================
//  My Library – every ebook the user has PAID for,
//  each with its own Download PDF button.
// =============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';

export default function MyLibrary() {
  const [books, setBooks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const toast = useToast();

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/api/my-books');
        setBooks(data.books);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Could not load your library.'));
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch a fresh 60-second signed URL and open it
  async function download(bookId) {
    setBusyId(bookId);
    try {
      const { data } = await api.get(`/api/books/${bookId}/download`);
      window.location.href = data.url;
      toast.success('Your download has started.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Download failed.'));
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <Loader label="Loading your library…" />;

  return (
    <div className="page">
      <div className="container">
        <h1 style={{ marginTop: 0 }}>My Library</h1>
        <p className="author">Ebooks you have purchased. Download anytime.</p>

        {books.length === 0 ? (
          <div className="empty-state">
            <p>You haven’t purchased any ebooks yet.</p>
            <Link className="btn btn-primary" to="/" style={{ textDecoration: 'none' }}>
              Browse ebooks
            </Link>
          </div>
        ) : (
          <div className="book-grid">
            {books.map((b) => (
              <article className="book-card" key={b.id}>
                <img src={b.cover_url || '/placeholder-cover.svg'} alt={`Cover of ${b.title}`} />
                <div className="book-card-body">
                  <h3><Link to={`/books/${b.id}`}>{b.title}</Link></h3>
                  <p className="author">by {b.author}</p>
                  <button
                    className="btn btn-primary"
                    onClick={() => download(b.id)}
                    disabled={busyId === b.id}
                  >
                    {busyId === b.id ? 'Preparing…' : '⬇ Download PDF'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
