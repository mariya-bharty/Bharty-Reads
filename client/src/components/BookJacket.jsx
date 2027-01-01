// =============================================================
//  BookJacket – mirrors the demo's typographic cover tiles.
//  If the book has a real uploaded cover image we show it full
//  bleed; otherwise we render a colored typographic jacket.
// =============================================================

// Demo jacket colorways, applied in rotation by book id
const PALETTES = ['jc-primary', 'jc-paper', 'jc-ink', 'jc-rust', 'jc-tint', 'jc-accent'];

function pickPalette(id = '') {
  let hash = 0;
  for (const ch of String(id)) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return PALETTES[hash % PALETTES.length];
}

// Splits a title into at most two balanced uppercase lines,
// e.g. "The Practice of Small Joys" -> "THE PRACTICE\nOF SMALL JOYS"
function coverLines(title = '') {
  const words = String(title).trim().toUpperCase().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return words.join('\n');
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')].join('\n');
}

export default function BookJacket({ book, large = false }) {
  const cls = `jacket ${large ? 'jacket-lg ' : ''}${book.cover_url ? 'jacket-photo' : pickPalette(book.id)}`;

  // Real uploaded cover → photo jacket
  if (book.cover_url) {
    return (
      <div className={cls} role="img" aria-label={`Cover of ${book.title}`}>
        <img src={book.cover_url} alt="" loading="lazy" />
      </div>
    );
  }

  // Typographic jacket (demo style)
  return (
    <div className={cls} role="img" aria-label={`Typographic cover for ${book.title}`}>
      <span className="jacket-label">Bharty Reads · ebook</span>
      <span className="jacket-title">{coverLines(book.title)}</span>
      <span className="jacket-foot">
        <span>{book.author}</span>
        <span aria-hidden="true">↗</span>
      </span>
    </div>
  );
}
