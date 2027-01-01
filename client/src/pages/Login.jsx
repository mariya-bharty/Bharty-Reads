// =============================================================
//  Login page – email + password, front-end validation
// =============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login, loginWithGoogle, googleReady } = useAuth();
  const toast     = useToast();
  const navigate  = useNavigate();

  const [form, setForm]   = useState({ email: '', password: '' });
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

    // basic client-side checks (server re-validates too)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return setError('Please enter a valid email address.');
    }
    if (!form.password) {
      return setError('Password is required.');
    }

    setBusy(true);
    const result = await login(form.email, form.password);
    setBusy(false);

    if (result.ok) {
      toast.success('Welcome back!');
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
            <h1 className="panel-title">Welcome back.</h1>
            <p className="panel-sub">Log in to buy and download ebooks.</p>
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
              or log in with your email
            </p>
          </>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="email"
                   value={form.email} onChange={onChange} placeholder="you@example.com" />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password"
                   value={form.password} onChange={onChange} placeholder="••••••••" />
          </div>

          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="form-hint" style={{ marginTop: '1rem' }}>
          New here? <Link to="/register">Create an account</Link>
        </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
