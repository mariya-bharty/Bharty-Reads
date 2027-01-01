// =============================================================
//  Navbar – two-row layout:
//   Row 1: Brand (left)  |  Hi, User chip (right)
//   ─────── separator ───────
//   Row 2: Nav links (left)  |  Search pill (right)
// =============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from './Brand';
import { useAuth } from '../context/AuthContext';

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" aria-hidden="true">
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
      {/* ── Row 1: Brand + Hi User ── */}
      <div className="navbar-top">
        <div className="container navbar-top-inner">
          <Brand />

          {/* Hi, User chip always on the far right of row 1 */}
          <div className="navbar-top-right">
            {isLoggedIn ? (
              <span className="nav-user-chip" aria-label={`Logged in as ${user.name}`}>
                <span className="nav-user-avatar" aria-hidden="true">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="nav-user-name">Hi, {user.name.split(' ')[0]}</span>
              </span>
            ) : (
              <span className="nav-user-name" style={{ color: 'var(--muted-foreground)' }}>
                Welcome to Bharty Reads
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Separator ── */}
      <div className="navbar-sep" aria-hidden="true" />

      {/* ── Row 2: Nav links + Search ── */}
      <div className="navbar-bottom">
        <div className="container navbar-bottom-inner">

          {/* left: nav links */}
          <nav className="nav-links" aria-label="Main navigation">
            <Link className="nav-link" to="/">Home</Link>
            {isLoggedIn && <Link className="nav-link" to="/library">My Library</Link>}
            {isAdmin    && <Link className="nav-link" to="/admin">Dashboard</Link>}
            {isAdmin    && <Link className="nav-link" to="/admin/purchases">Purchases</Link>}
            {isAdmin    && <Link className="nav-link" to="/admin/upload">Upload</Link>}
            {isLoggedIn ? (
              <button className="btn nav-btn-text" onClick={handleLogout}>Logout</button>
            ) : (
              <>
                <Link className="nav-link" to="/login">Login</Link>
                <Link className="btn btn-primary nav-btn-sm" to="/register">Sign up</Link>
              </>
            )}
          </nav>

          {/* right: search pill (hidden on phones) */}
          <form className="nav-search" onSubmit={handleSearch} role="search">
            <SearchIcon />
            <input
              type="search"
              placeholder="Title, author or category"
              aria-label="Search ebooks"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
            <button className="btn btn-primary" type="submit">Search</button>
          </form>
        </div>
      </div>
    </header>
  );
}
