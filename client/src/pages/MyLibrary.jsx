// =============================================================
//  My Library – purchased ebooks with download buttons,
//  restyled with the demo jacket cards.
// =============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import BookJacket from '../components/BookJacket';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';

export default function MyLibrary() {
  const [books, setBooks] = useState([]);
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
    <div>
      <main className="section" aria-label="My library">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="section-title">My Library</h2>
              <p className="section-sub">Ebooks you have purchased. Download anytime.</p>
            </div>
            {!loading && (
              <p className="result-count">
                {books.length} {books.length === 1 ? 'title' : 'titles'}
              </p>
            )}
          </div>

          {books.length === 0 ? (
            <div className="empty-state">
              <h2>Your shelf is waiting</h2>
              <p>You haven’t purchased any ebooks yet.</p>
              <Link className="btn btn-primary" to="/">Browse books</Link>
            </div>
          ) : (
            <div className="book-grid">
              {books.map((b) => (
                <article className="book-card" key={b.id}>
                  <BookJacket book={b} />
                  <h3 className="card-title"><Link to={`/books/${b.id}`}>{b.title}</Link></h3>
                  <p className="card-author">by {b.author}</p>
                  <button
                    className="btn btn-primary"
                    style={{ marginTop: '0.75rem', width: '100%' }}
                    onClick={() => download(b.id)}
                    disabled={busyId === b.id}
                  >
                    {busyId === b.id ? 'Preparing…' : '⬇ Download PDF'}
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
