// =============================================================
//  Admin Upload page – multipart form posting the cover image
//  and the PDF straight to the backend, which stores them in
//  Supabase buckets (covers = public, pdfs = private).
// =============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../utils/api';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminUpload() {
  const { isAdmin, loading } = useAuth();
  const toast   = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '', author: '', description: '', price: '',
    category: '', language: 'English', pages: '', publish_date: '',
  });
  const [cover, setCover] = useState(null); // File
  const [pdf, setPdf]     = useState(null); // File
  const [error, setError] = useState('');
  const [busy, setBusy]   = useState(false);

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Client-side file guards (the server re-validates with Multer)
  function onCoverChange(e) {
    const file = e.target.files[0];
    if (file && !['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      setError('Cover must be a JPG or PNG image.');
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setError('Cover image must be under 5 MB.');
      return;
    }
    setError('');
    setCover(file);
  }

  function onPdfChange(e) {
    const file = e.target.files[0];
    if (file && file.type !== 'application/pdf') {
      setError('Only PDF files are allowed.');
      return;
    }
    if (file && file.size > 50 * 1024 * 1024) {
      setError('PDF must be under 50 MB.');
      return;
    }
    setError('');
    setPdf(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // form validation before uploading anything
    if (!form.title.trim() || !form.author.trim()) return setError('Title and author are required.');
    if (!form.price || Number(form.price) < 0)     return setError('Enter a valid price.');
    if (!cover) return setError('Please choose a cover image (JPG/PNG).');
    if (!pdf)   return setError('Please choose the book PDF.');

    // build multipart/form-data
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v !== '') data.append(k, v); });
    data.append('cover', cover);
    data.append('pdf', pdf);

    setBusy(true);
    try {
      await api.post('/api/books', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Ebook uploaded successfully!');
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err, 'Upload failed.'));
      toast.error(getErrorMessage(err, 'Upload failed.'));
    } finally {
      setBusy(false);
    }
  }

  // gate while auth restores, and block non-admins
  if (loading) return <div className="loading">Checking access…</div>;

  if (!isAdmin) {
    return (
      <div className="page"><div className="container">
        <div className="empty-state">
          <p>Admin access only. Log in with an admin account.</p>
        </div>
      </div></div>
    );
  }

  return (
    <div>
      <main className="section">
        <div className="container">
          <div className="panel-head">
            <p className="eyebrow">Owner tools</p>
            <h1 className="panel-title">Publish carefully. Sell securely.</h1>
            <p className="panel-sub">
              Upload a new ebook with its cover and PDF. Files go straight to private Supabase storage.
            </p>
          </div>
          <div className="upload-card">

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
              <label htmlFor="price">Price (₹) *</label>
              <input id="price" name="price" type="number" min="0" step="0.01"
                     value={form.price} onChange={onChange} required />
            </div>

            <div className="field">
              <label htmlFor="category">Category</label>
              <input id="category" name="category" placeholder="e.g. Technology, Self Help"
                     value={form.category} onChange={onChange} />
            </div>

            <div className="field">
              <label htmlFor="language">Language</label>
              <input id="language" name="language" value={form.language} onChange={onChange} />
            </div>

            <div className="field">
              <label htmlFor="pages">Page count</label>
              <input id="pages" name="pages" type="number" min="1"
                     value={form.pages} onChange={onChange} />
            </div>

            <div className="field">
              <label htmlFor="publish_date">Publish date</label>
              <input id="publish_date" name="publish_date" type="date"
                     value={form.publish_date} onChange={onChange} />
            </div>

            <div className="field">
              <label htmlFor="cover">Cover image (JPG/PNG, max 5 MB) *</label>
              <input id="cover" name="cover" type="file" accept="image/jpeg,image/png"
                     onChange={onCoverChange} required />
              <span className="form-hint">Stored in the public “covers” bucket.</span>
            </div>

            <div className="field">
              <label htmlFor="pdf">Book PDF (PDF only, max 50 MB) *</label>
              <input id="pdf" name="pdf" type="file" accept="application/pdf"
                     onChange={onPdfChange} required />
              <span className="form-hint">Stored in the private “pdfs” bucket – only buyers get signed links.</span>
            </div>

            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? 'Uploading…' : 'Upload ebook'}
            </button>
          </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
