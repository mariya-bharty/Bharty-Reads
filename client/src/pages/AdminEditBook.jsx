// =============================================================
//  AdminEditBook – pre-filled edit form for an uploaded ebook.
//  Every field is optional; only what changes is sent (PATCH).
//  The admin can replace the cover image and/or the PDF too.
// =============================================================
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import BookJacket from '../components/BookJacket';
import Footer from '../components/Footer';
import { useToast } from '../context/ToastContext';

export default function AdminEditBook() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const toast    = useToast();

  const [original, setOriginal] = useState(null);
  const [form, setForm] = useState({
    title: '', author: '', description: '', price: '',
    category: '', language: '', pages: '', publish_date: '',
  });
  const [cover, setCover] = useState(null); // new File | null
  const [pdf, setPdf]     = useState(null); // new File | null
  const [coverPreview, setCoverPreview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy]   = useState(false);
  const [loading, setLoading] = useState(true);

  // Load the existing book data to pre-fill the form
  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get(`/api/books/${id}`);
        const b = data.book;
        setOriginal(b);
        setForm({
          title:        b.title         || '',
          author:       b.author        || '',
          description:  b.description   || '',
          price:        b.price         != null ? String(b.price) : '',
          category:     b.category      || '',
          language:     b.language      || 'English',
          pages:        b.pages         != null ? String(b.pages) : '',
          publish_date: b.publish_date
            ? new Date(b.publish_date).toISOString().slice(0, 10)
            : '',
        });
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not load the book.'));
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function onCoverChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      return setError('Cover must be a JPG or PNG image.');
    }
    if (file.size > 5 * 1024 * 1024) {
      return setError('Cover image must be under 5 MB.');
    }
    setError('');
    setCover(file);
    // show instant preview
    const reader = new FileReader();
    reader.onload = (ev) => setCoverPreview(ev.target.result);
    reader.readAsDataURL(file);
  }

  function onPdfChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      return setError('Only PDF files are allowed.');
    }
    if (file.size > 50 * 1024 * 1024) {
      return setError('PDF must be under 50 MB.');
    }
    setError('');
    setPdf(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.author.trim()) {
      return setError('Title and author are required.');
    }
    if (form.price !== '' && Number(form.price) < 0) {
      return setError('Price must be a positive number.');
    }

    // Only send changed fields by diffing against original
    const data = new FormData();
    const b = original || {};

    if (form.title       !== (b.title || ''))       data.append('title',        form.title);
    if (form.author      !== (b.author || ''))       data.append('author',       form.author);
    if (form.description !== (b.description || ''))  data.append('description',  form.description);
    if (form.price       !== String(b.price ?? ''))  data.append('price',        form.price);
    if (form.category    !== (b.category || ''))     data.append('category',     form.category);
    if (form.language    !== (b.language || ''))     data.append('language',     form.language);
    if (form.pages       !== String(b.pages ?? ''))  data.append('pages',        form.pages);
    const origDate = b.publish_date
      ? new Date(b.publish_date).toISOString().slice(0, 10) : '';
    if (form.publish_date !== origDate)              data.append('publish_date', form.publish_date);
    if (cover) data.append('cover', cover);
    if (pdf)   data.append('pdf',   pdf);

    // Check if anything actually changed
    if ([...data.keys()].length === 0) {
      return setError('No changes detected.');
    }

    setBusy(true);
    try {
      await api.patch(`/api/books/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Book updated successfully!');
      navigate(`/books/${id}`);
    } catch (err) {
      const msg = getErrorMessage(err, 'Update failed.');
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="loading">Loading book…</div>;
  }

  // Jacket preview: show new cover if chosen, otherwise existing book
  const previewBook = coverPreview
    ? { ...original, cover_url: coverPreview }
    : original;

  return (
    <div>
      <main className="section" aria-label="Edit book">
        <div className="container">
          <div className="panel-head">
            <p className="eyebrow">Owner tools</p>
            <h1 className="panel-title">Edit ebook</h1>
            <p className="panel-sub">
              Change any field. Only what you edit will be updated.
              Replace the cover or PDF only if needed.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', margin: '1.75rem 0 2rem', flexWrap: 'wrap' }}>
            <Link className="btn btn-outline" to="/admin">← Dashboard</Link>
            <Link className="btn btn-outline" to={`/books/${id}`}>View book page</Link>
          </div>

          <div style={{ display: 'grid', gap: '2.5rem', alignItems: 'start',
                        gridTemplateColumns: 'min(280px, 100%) 1fr' }}>

            {/* live jacket preview */}
            <div>
              <p className="eyebrow" style={{ marginBottom: '0.75rem' }}>Cover preview</p>
              {previewBook && <BookJacket book={previewBook} large />}
              {coverPreview && (
                <p className="form-hint" style={{ marginTop: '0.5rem' }}>
                  New cover selected — not saved yet.
                </p>
              )}
            </div>

            {/* edit form */}
            <div className="upload-card" style={{ margin: 0 }}>
              {error && <div className="form-error" role="alert">{error}</div>}

              <form onSubmit={handleSubmit} noValidate>
                <div className="field">
                  <label htmlFor="title">Title *</label>
                  <input id="title" name="title" value={form.title} onChange={onChange} required />
                </div>

                <div className="field">
                  <label htmlFor="author">Author *</label>
                  <input id="author" name="author" value={form.author} onChange={onChange} required />
                </div>

                <div className="field">
                  <label htmlFor="description">Description</label>
                  <textarea id="description" name="description" rows="4"
                            value={form.description} onChange={onChange} />
                </div>

                <div className="field">
                  <label htmlFor="price">Price (₹)</label>
                  <input id="price" name="price" type="number" min="0" step="0.01"
                         value={form.price} onChange={onChange} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="field">
                    <label htmlFor="category">Category</label>
                    <input id="category" name="category" value={form.category} onChange={onChange} />
                  </div>
                  <div className="field">
                    <label htmlFor="language">Language</label>
                    <input id="language" name="language" value={form.language} onChange={onChange} />
                  </div>
                  <div className="field">
                    <label htmlFor="pages">Pages</label>
                    <input id="pages" name="pages" type="number" min="1"
                           value={form.pages} onChange={onChange} />
                  </div>
                  <div className="field">
                    <label htmlFor="publish_date">Publish date</label>
                    <input id="publish_date" name="publish_date" type="date"
                           value={form.publish_date} onChange={onChange} />
                  </div>
                </div>

                {/* optional file replacement */}
                <div className="detail-meta" style={{ marginTop: '1.5rem' }}>
                  <h2 style={{ fontSize: '1rem' }}>Replace files (optional)</h2>
                </div>

                <div className="field">
                  <label htmlFor="cover">
                    New cover image (JPG/PNG, max 5 MB)
                    {cover && <span className="form-hint"> · {cover.name}</span>}
                  </label>
                  <input id="cover" name="cover" type="file"
                         accept="image/jpeg,image/png" onChange={onCoverChange} />
                  <span className="form-hint">
                    Leave empty to keep the current cover. Old file will be deleted from storage.
                  </span>
                </div>

                <div className="field">
                  <label htmlFor="pdf">
                    New PDF (PDF only, max 50 MB)
                    {pdf && <span className="form-hint"> · {pdf.name}</span>}
                  </label>
                  <input id="pdf" name="pdf" type="file"
                         accept="application/pdf" onChange={onPdfChange} />
                  <span className="form-hint">
                    Leave empty to keep the existing PDF. Old file will be deleted from storage.
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" type="submit" disabled={busy}>
                    {busy ? 'Saving…' : 'Save changes'}
                  </button>
                  <Link className="btn btn-outline" to={`/books/${id}`}>Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
