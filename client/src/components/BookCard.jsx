// =============================================================
//  BookCard – cover, title, author and price in a rounded card
// =============================================================
import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <Link to={`/books/${book.id}`} aria-label={`View details for ${book.title}`}>
        <img src={book.cover_url || '/placeholder-cover.svg'} alt={`Cover of ${book.title}`} loading="lazy" />
      </Link>
      <div className="book-card-body">
        <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
        <p className="author">by {book.author}</p>
        {book.category && <p className="author">{book.category}</p>}
        <p className="price">₹{Number(book.price).toFixed(2)}</p>
      </div>
    </article>
  );
}
