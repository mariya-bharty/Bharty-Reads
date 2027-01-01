// =============================================================
//  Brand – logo chip + wordmark, used in navbar and footer
// =============================================================
import { Link } from 'react-router-dom';

export function BrandIcon() {
  return (
    <span className="brand-chip" aria-hidden="true">
      {/* simple open-book glyph */}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
           strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    </span>
  );
}

export default function Brand({ compact = false }) {
  return (
    <Link to="/" className="brand" aria-label="Bharty Reads home">
      <BrandIcon />
      {!compact && <span>Bharty Reads</span>}
    </Link>
  );
}
