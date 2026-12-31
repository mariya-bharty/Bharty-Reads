// =============================================================
//  Login page – email + password, front-end validation
// =============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login }  = useAuth();
  const toast     = useToast();
  const navigate  = useNavigate();

  const [form, setForm]   = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy]   = useState(false);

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
    <div className="page">
      <div className="auth-card">
        <h2>Log in</h2>

        {error && <div className="form-error" role="alert">{error}</div>}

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
  );
}
