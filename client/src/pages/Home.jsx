// =============================================================
//  Home page – demo layout: green hero with a tilted jacket
//  shelf, catalogue grid, and a dark green CTA band.
// =============================================================
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import BookCard from '../components/BookCard';
import BookJacket from '../components/BookJacket';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';

export default function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const search = searchParams.get('search') || '';

  // Debounced fetch, 300 ms after typing stops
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

  const countLabel = `${books.length} ${books.length === 1 ? 'title' : 'titles'}`;

  return (
    <div className="home">
      {/* ---------- hero with jacket shelf ---------- */}
      <section className="hero" aria-label="Featured shelf">
        <div className="container hero-grid">
          <div>
            <p className="hero-eyebrow">A small, thoughtful bookshelf</p>
            <h1 className="hero-title">Good books make room for new worlds.</h1>
            <p className="hero-sub">
              Browse stories, essays and ideas from a growing collection of ebooks.
            </p>

            {/* search shows here on phones only (desktop uses navbar pill) */}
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
                placeholder="Title, author or category"
                aria-label="Search books by title, author or category"
                defaultValue={search}
              />
              <button className="btn btn-primary" type="submit">Search</button>
            </form>

            <p className="hero-caption">Search by book title, author or category.</p>
          </div>

          {/* shelf built from the first three live books */}
          <div className="shelf" aria-label="A shelf of ebook jackets">
            {books.slice(0, 3).map((b) => (
              <Link key={b.id} to={`/books/${b.id}`} aria-label={`View ${b.title}`}>
                <BookJacket book={b} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- catalogue ---------- */}
      <section className="section" id="catalogue" aria-labelledby="catalogue-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="catalogue-heading" className="section-title">
                {search ? `Results for “${search}”` : 'Find your next read'}
              </h2>
              {!search && (
                <p className="section-sub">Thoughtful stories and ideas, gathered in one place.</p>
              )}
            </div>
            {!loading && <p className="result-count" aria-live="polite">{countLabel}</p>
            }
          </div>

          {loading ? (
            <Loader label="Loading catalogue…" />
          ) : books.length === 0 ? (
            <div className="empty-state">
              <h2>No books match “{search}”</h2>
              <p>Try another title, author or category, or browse the complete catalogue.</p>
              <Link className="btn btn-primary" to="/">Browse all books</Link>
            </div>
          ) : (
            <div className="book-grid">
              {books.map((b) => <BookCard key={b.id} book={b} />)}
            </div>
          )}
        </div>
      </section>

      {/* ---------- CTA band ---------- */}
      <section className="cta-band" aria-label="Get started">
        <div className="container cta-inner">
          <div>
            <p className="cta-note">A little note: the best shelves leave room for one more story.</p>
            <h2 className="cta-title">A good read starts here.</h2>
            <p className="cta-text">
              Explore the catalogue now. Pay securely with UPI, cards or net banking and
              download your ebooks instantly.
            </p>
          </div>
          <a className="btn btn-inverse" href="#catalogue">Browse books →</a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
