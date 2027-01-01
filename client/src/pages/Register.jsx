// =============================================================
//  Register page – name + email + password
// =============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register, loginWithGoogle, googleReady } = useAuth();
  const toast    = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy]   = useState(false);
  const [gBusy, setGBusy] = useState(false);

  async function handleGoogle() {
    setGBusy(true);
    setError('');
    const result = await loginWithGoogle();
    if (!result.ok) {
      setError(result.error);
      setGBusy(false);
    }
  }

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // client-side validation (mirrors the server rules)
    if (form.name.trim().length < 2)    return setError('Name must be at least 2 characters.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Please enter a valid email address.');
    if (form.password.length < 6)       return setError('Password must be at least 6 characters.');

    setBusy(true);
    const result = await register(form.name, form.email, form.password);
    setBusy(false);

    if (result.ok) {
      toast.success('Account created – happy reading!');
      navigate('/');
    } else {
      setError(result.error);
    }
  }

  return (
    <div>
      <main className="section">
        <div className="container">
          <div className="panel-head" style={{ maxWidth: '26rem' }}>
            <p className="eyebrow">Account</p>
            <h1 className="panel-title">Create your account.</h1>
            <p className="panel-sub">Join Bharty Reads to buy and keep ebooks.</p>
          </div>
          <div className="auth-card">

        {error && <div className="form-error" role="alert">{error}</div>}

        {googleReady && (
          <>
            <button type="button" className="btn btn-outline" style={{ width: '100%' }}
                    onClick={handleGoogle} disabled={gBusy}>
              {gBusy ? 'Redirecting to Google…' : 'Continue with Google'}
            </button>
            <p className="form-hint" style={{ textAlign: 'center', margin: '0.9rem 0 1rem' }}>
              or sign up with your email
            </p>
          </>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" type="text" autoComplete="name"
                   value={form.name} onChange={onChange} placeholder="Bharty" />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="email"
                   value={form.email} onChange={onChange} placeholder="you@example.com" />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="new-password"
                   value={form.password} onChange={onChange} placeholder="At least 6 characters" />
            <span className="form-hint">Minimum 6 characters.</span>
          </div>

          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? 'Creating account…' : 'Sign up'}
          </button>
        </form>

        <p className="form-hint" style={{ marginTop: '1rem' }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
