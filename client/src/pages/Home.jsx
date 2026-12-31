// =============================================================
//  Home page – hero section + search + responsive book grid
// =============================================================
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import BookCard from '../components/BookCard';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';

export default function Home() {
  const [books, setBooks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  // The ?search= value comes from the navbar form
  const search = searchParams.get('search') || '';

  // Debounced fetch: waits 300 ms after typing stops
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/api/books', {
          params: search ? { search } : {},
          signal: controller.signal,
        });
        setBooks(data.books);
      } catch (error) {
        if (error.name !== 'CanceledError') {
          toast.error(getErrorMessage(error, 'Could not load books.'));
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="page">
      <div className="container">
        {/* ---------- hero ---------- */}
        <section className="hero">
          <h1>Discover your next favourite ebook</h1>
          <p>
            Bharty Reads brings you curated ebooks at honest prices.
            Pay securely with UPI, cards or net banking, and download instantly.
          </p>
          <form
            className="hero-search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = new FormData(e.target).get('hero-search').trim();
              setSearchParams(q ? { search: q } : {});
            }}
          >
            <input
              name="hero-search"
              type="search"
              placeholder="Try “productivity”, “Clear”, “Self Help”…"
              aria-label="Search ebooks"
              defaultValue={search}
            />
            <button className="btn btn-primary" type="submit">Search</button>
          </form>
        </section>

        {/* ---------- results heading ---------- */}
        <h2 style={{ marginTop: 0 }}>
          {search ? `Results for “${search}”` : 'Latest ebooks'}
        </h2>

        {/* ---------- grid ---------- */}
        {loading ? (
          <Loader label="Loading books…" />
        ) : books.length === 0 ? (
          <div className="empty-state">
            <p>No ebooks matched your search. Try a different keyword.</p>
          </div>
        ) : (
          <div className="book-grid">
            {books.map((b) => <BookCard key={b.id} book={b} />)}
          </div>
        )}
      </div>
    </div>
  );
}
