// =============================================================
//  Navbar – two-row layout:
//
//  Row 1: 📚 Brand  |──── Search pill ────|  Hi, Name  Logout
//  ──────────────── separator ──────────────────────────────
//  Row 2: Home  My Library  Dashboard  Purchases  Upload  [Login / Sign up]
// =============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from './Brand';
import { useAuth } from '../context/AuthContext';

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export default function Navbar() {
  const { user, isAdmin, isLoggedIn, logout } = useAuth();
  const [term, setTerm] = useState('');
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    const q = term.trim();
    navigate(q ? `/?search=${encodeURIComponent(q)}` : '/');
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">

      {/* ════════ ROW 1 ════════ */}
      <div className="navbar-top">
        <div className="container navbar-top-inner">

          {/* left – brand */}
          <Brand />

          {/* centre – search pill (stretches to fill available space) */}
          <form className="nav-search" onSubmit={handleSearch} role="search">
            <SearchIcon />
            <input
              type="search"
              placeholder="Search by title, author or category…"
              aria-label="Search ebooks"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
            <button className="btn btn-primary nav-search-btn" type="submit">
              Search
            </button>
          </form>

          {/* right – Hi chip + Logout (or nothing when logged out) */}
          <div className="navbar-top-right">
            {isLoggedIn ? (
              <>
                <span className="nav-user-chip">
                  <span className="nav-user-avatar" aria-hidden="true">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="nav-user-name">Hi, {user.name.split(' ')[0]}</span>
                </span>
                <button className="btn nav-btn-logout" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <Link className="nav-link" to="/login">Login</Link>
                <Link className="btn btn-primary nav-btn-sm" to="/register">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ════════ SEPARATOR ════════ */}
      <div className="navbar-sep" aria-hidden="true" />

      {/* ════════ ROW 2 – nav links only ════════ */}
      <div className="navbar-bottom">
        <div className="container navbar-bottom-inner">
          <nav className="nav-links" aria-label="Main navigation">
            <Link className="nav-link" to="/">Home</Link>
            {isLoggedIn && <Link className="nav-link" to="/library">My Library</Link>}
            {isAdmin    && <Link className="nav-link" to="/admin">Dashboard</Link>}
            {isAdmin    && <Link className="nav-link" to="/admin/purchases">Purchases</Link>}
            {isAdmin    && <Link className="nav-link" to="/admin/upload">Upload</Link>}
          </nav>
        </div>
      </div>

    </header>
  );
}
