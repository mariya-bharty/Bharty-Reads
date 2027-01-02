// =============================================================
//  Navbar
//
//  MOBILE  (<640px):
//    Top strip: brand (left) + avatar chip (right, opens sidebar)
//    Full-width search below
//
//  DESKTOP (≥640px):
//    Row 1: brand | search pill (flex-1) | avatar chip far-right
//    Separator
//    Row 2: nav links
//
//  Clicking the avatar chip opens ProfileSidebar (slide-in panel).
// =============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from './Brand';
import ProfileSidebar from './ProfileSidebar';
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
  const { user, isAdmin, isLoggedIn } = useAuth();
  const [term, setTerm]         = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    const q = term.trim();
    navigate(q ? `/?search=${encodeURIComponent(q)}` : '/');
  }

  // Avatar chip – opens sidebar when clicked
  const AvatarChip = isLoggedIn ? (
    <button
      className="nav-user-chip"
      onClick={() => setSidebarOpen(true)}
      aria-label="Open profile menu"
      aria-haspopup="dialog"
    >
      <span className="nav-user-avatar" aria-hidden="true">
        {user.name.charAt(0).toUpperCase()}
      </span>
      <span className="nav-user-name">Hi, {user.name.split(' ')[0]}</span>
    </button>
  ) : (
    <div className="nav-auth-btns">
      <Link className="nav-link" to="/login">Login</Link>
      <Link className="btn btn-primary nav-btn-sm" to="/register">Sign up</Link>
    </div>
  );

  const SearchForm = (cls) => (
    <form className={cls} onSubmit={handleSearch} role="search">
      {/* wrapper gives relative positioning for the overlaid icon */}
      <div className={cls === 'nav-search' ? 'nav-search-wrap' : 'mobile-search-wrap'}>
        <SearchIcon />
        <input
          type="search"
          placeholder="Search by title, author or category…"
          aria-label="Search ebooks"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
      </div>
      <button className="btn btn-primary nav-search-btn" type="submit">
        Search
      </button>
    </form>
  );

  return (
    <>
      <header className="navbar">

        {/* ════ MOBILE top strip ════ */}
        <div className="mobile-top-strip">
          <div className="container mobile-top-inner">
            <Brand />
            {/* chip / auth btns pinned to right */}
            <div style={{ marginLeft: 'auto' }}>
              {AvatarChip}
            </div>
          </div>
          {/* full-width search below brand */}
          <div className="container" style={{ paddingBottom: '0.5rem' }}>
            {SearchForm('mobile-search')}
          </div>
        </div>

        {/* ════ DESKTOP Row 1 ════ */}
        <div className="navbar-top">
          <div className="container navbar-top-inner">
            <Brand />
            {/* search stretches to fill the centre */}
            {SearchForm('nav-search')}
            {/* chip pinned to far right via margin-left: auto */}
            <div className="navbar-top-right" style={{ marginLeft: 'auto' }}>
              {AvatarChip}
            </div>
          </div>
        </div>

        {/* ════ Separator ════ */}
        <div className="navbar-sep" aria-hidden="true" />

        {/* ════ DESKTOP Row 2 – nav links ════ */}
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

      {/* Profile sidebar – rendered outside <header> to avoid stacking issues */}
      {isLoggedIn && (
        <ProfileSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      )}
    </>
  );
}
