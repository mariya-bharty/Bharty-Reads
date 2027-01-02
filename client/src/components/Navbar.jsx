// =============================================================
//  Navbar
//
//  MOBILE  (<640px):
//    - Top strip: brand left, Hi,User chip right
//    - Search bar full-width below
//    - Navigation handled by BottomNav component
//
//  DESKTOP (≥640px):
//    - Row 1: brand | search pill (flex-1) | Hi,User + Logout
//    - Separator
//    - Row 2: nav links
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

  const UserChip = isLoggedIn ? (
    <span className="nav-user-chip">
      <span className="nav-user-avatar" aria-hidden="true">
        {user.name.charAt(0).toUpperCase()}
      </span>
      <span className="nav-user-name">Hi, {user.name.split(' ')[0]}</span>
    </span>
  ) : null;

  return (
    <header className="navbar">

      {/* ════ MOBILE top strip (brand + chip) ════ */}
      <div className="mobile-top-strip">
        <div className="container mobile-top-inner">
          <Brand />
          {UserChip}
          {!isLoggedIn && (
            <div style={{ display: 'flex', gap: '0.4rem', marginLeft: 'auto' }}>
              <Link className="nav-link" to="/login">Login</Link>
              <Link className="btn btn-primary nav-btn-sm" to="/register">Sign up</Link>
            </div>
          )}
        </div>
        {/* mobile search bar – full width below brand */}
        <div className="container" style={{ paddingBottom: '0.5rem' }}>
          <form className="mobile-search" onSubmit={handleSearch} role="search">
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
        </div>
      </div>

      {/* ════ DESKTOP Row 1 (brand | search | chip + logout) ════ */}
      <div className="navbar-top">
        <div className="container navbar-top-inner">
          <Brand />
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
          <div className="navbar-top-right">
            {isLoggedIn ? (
              <>
                {UserChip}
                <button className="btn nav-btn-logout" onClick={handleLogout}>Logout</button>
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

      {/* ════ Separator ════ */}
      <div className="navbar-sep" aria-hidden="true" />

      {/* ════ DESKTOP Row 2 (nav links) ════ */}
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
