// =============================================================
//  Book controller – list, details, upload, my-books, download
// =============================================================
const { query }        = require('../config/db');
const { supabase, BUCKETS } = require('../config/supabase');

// ─── GET /api/books?search=term ──────────────────────────────
// Case-insensitive search across title, author AND category
// using SQL ILIKE. Never returns pdf_path.
async function listBooks(req, res) {
  try {
    const search = (req.query.search || '').trim();

    let rows;
    if (search) {
      const pattern = `%${search}%`; // ILIKE wildcards
      rows = await query(
        `SELECT id, title, author, description, price, category,
                language, pages, publish_date, cover_url, created_at
         FROM books
         WHERE title ILIKE $1
            OR author ILIKE $1
            OR category ILIKE $1
         ORDER BY created_at DESC`,
        [pattern]
      );
    } else {
      rows = await query(
        `SELECT id, title, author, description, price, category,
                language, pages, publish_date, cover_url, created_at
         FROM books
         ORDER BY created_at DESC`
      );
    }

    res.json({ books: rows });
  } catch (err) {
    console.error('listBooks error:', err.message);
    res.status(500).json({ error: 'Could not load books.' });
  }
}

// ─── GET /api/books/:id ──────────────────────────────────────
async function getBook(req, res) {
  try {
    const rows = await query(
      `SELECT id, title, author, description, price, category,
              language, pages, publish_date, cover_url, created_at
       FROM books WHERE id = $1`,
      [req.params.id]
    );

    if (rows.length === 0) return res.status(404).json({ error: 'Book not found.' });
    res.json({ book: rows[0] });
  } catch (err) {
    console.error('getBook error:', err.message);
    res.status(500).json({ error: 'Could not load the book.' });
  }
}

// ─── POST /api/books (admin only, multipart) ─────────────────
async function createBook(req, res) {
  try {
    const { title, author, description, price, category, language, pages, publish_date } = req.body;

    // uploadBookFiles (Multer) stashes the parsed files here:
    const coverBuffer = req.coverFile; // { buffer, mimetype }
    const pdfFile     = req.pdfFile;

    // ── Validate form fields ──
    if (!title || !author || price === undefined) {
      return res.status(400).json({ error: 'Title, author and price are required.' });
    }
    const parsedPrice = Number(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ error: 'Price must be a positive number.' });
    }
    if (!coverBuffer) return res.status(400).json({ error: 'A cover image (jpg/png) is required.' });
    if (!pdfFile)     return res.status(400).json({ error: 'A PDF file is required.' });

    // ── Unique storage paths ──
    const stamp    = Date.now();
    const coverExt = coverBuffer.mimetype === 'image/png' ? 'png' : 'jpg';
    const coverPath = `covers/${stamp}-${sanitize(title)}.${coverExt}`;
    const pdfPath   = `pdfs/${stamp}-${sanitize(title)}.pdf`;

    // ── Upload cover to the PUBLIC bucket ──
    const { error: coverErr } = await supabase.storage
      .from(BUCKETS.covers)
      .upload(coverPath, coverBuffer.buffer, {
        contentType: coverBuffer.mimetype,
        upsert: false,
      });
    if (coverErr) throw new Error('Cover upload failed: ' + coverErr.message);

    // Public URL for the cover (this IS meant to be public)
    const { data: pub } = supabase.storage.from(BUCKETS.covers).getPublicUrl(coverPath);

    // ── Upload PDF to the PRIVATE bucket (no public URL exists) ──
    const { error: pdfErr } = await supabase.storage
      .from(BUCKETS.pdfs)
      .upload(pdfPath, pdfFile.buffer, {
        contentType: 'application/pdf',
        upsert: false,
      });
    if (pdfErr) {
      // roll back the cover so storage stays tidy
      await supabase.storage.from(BUCKETS.covers).remove([coverPath]);
      throw new Error('PDF upload failed: ' + pdfErr.message);
    }

    // ── Insert the book row (pdf_path saved but NEVER sent to clients) ──
    const rows = await query(
      `INSERT INTO books
         (title, author, description, price, category, language, pages, publish_date, cover_url, pdf_path)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING id, title, author, cover_url`,
      [
        title.trim(),
        author.trim(),
        description ? description.trim() : null,
        parsedPrice,
        category ? category.trim() : 'General',
        language ? language.trim() : 'English',
        pages ? parseInt(pages, 10) : null,
        publish_date || null,
        pub.publicUrl,
        pdfPath, // stored for server-side signed URL generation only
      ]
    );

    res.status(201).json({ message: 'Book uploaded successfully.', book: rows[0] });
  } catch (err) {
    console.error('createBook error:', err.message);
    res.status(500).json({ error: err.message || 'Could not upload the book.' });
  }
}

// ─── GET /api/my-books (auth) ────────────────────────────────
async function myBooks(req, res) {
  try {
    const rows = await query(
      `SELECT b.id, b.title, b.author, b.description, b.price, b.category,
              b.language, b.pages, b.publish_date, b.cover_url,
              p.created_at AS purchased_at
       FROM purchases p
       JOIN books b ON b.id = p.book_id
       WHERE p.user_id = $1 AND p.status = 'paid'
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json({ books: rows });
  } catch (err) {
    console.error('myBooks error:', err.message);
    res.status(500).json({ error: 'Could not load your library.' });
  }
}

// ─── GET /api/books/:id/download (auth + paid purchase) ─────
// Returns a SHORT-LIVED (60 s) signed URL to the private PDF.
async function downloadBook(req, res) {
  try {
    const bookId = req.params.id;
    const userId = req.user.id;

    // 1. Fetch the book's private storage path
    const bookRows = await query('SELECT id, title, pdf_path FROM books WHERE id = $1', [bookId]);
    const book = bookRows[0];
    if (!book) return res.status(404).json({ error: 'Book not found.' });

    // 2. Confirm the calling user has a PAID purchase for this book
    const purchaseRows = await query(
      `SELECT id FROM purchases
       WHERE user_id = $1 AND book_id = $2 AND status = 'paid'`,
      [userId, bookId]
    );
    if (purchaseRows.length === 0) {
      return res.status(403).json({ error: 'You have not purchased this book.' });
    }

    // 3. Create a 60-second signed URL from the PRIVATE bucket
    const { data, error } = await supabase.storage
      .from(BUCKETS.pdfs)
      .createSignedUrl(book.pdf_path, 60, { download: true });

    if (error || !data) {
      console.error('signedUrl error:', error && error.message);
      return res.status(500).json({ error: 'Could not generate the download link.' });
    }

    // 4. Hand the temporary URL to the client – it expires in 60 s
    res.json({ url: data.signedUrl, expiresIn: 60 });
  } catch (err) {
    console.error('downloadBook error:', err.message);
    res.status(500).json({ error: 'Download failed. Please try again.' });
  }
}

// Helper: filesystem-safe filename fragment
function sanitize(str) {
  return String(str).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
}

module.exports = { listBooks, getBook, createBook, myBooks, downloadBook };
