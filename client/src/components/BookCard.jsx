// =============================================================
//  BookCard – jacket + title/author + category pill and price,
//  matching the demo catalogue card layout.
// =============================================================
import { Link } from 'react-router-dom';
import BookJacket from './BookJacket';

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <Link
        to={`/books/${book.id}`}
        aria-label={`View ${book.title} by ${book.author}`}
      >
        <BookJacket book={book} />
      </Link>

      <h3 className="card-title">
        <Link to={`/books/${book.id}`}>{book.title}</Link>
      </h3>
      <p className="card-author">by {book.author}</p>

      <div className="card-row">
        <span className="pill">{book.category || 'General'}</span>
        <span className="card-price">₹{Number(book.price).toFixed(0)}</span>
      </div>
    </article>
  );
}
