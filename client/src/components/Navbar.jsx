// =============================================================
//  Navbar – brand chip, pill search (desktop), auth links
//  Follows the demo header layout.
// =============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from './Brand';
import { useAuth } from '../context/AuthContext';

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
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

  // The navbar search navigates to the filtered home grid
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
      <div className="container navbar-inner">
        <Brand />

        {/* pill search – hidden on phones (hero search takes over) */}
        <form className="nav-search" onSubmit={handleSearch} role="search">
          <SearchIcon />
          <input
            type="search"
            placeholder="Title, author or category"
            aria-label="Search books by title, author or category"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">Search</button>
        </form>

        <nav className="nav-links" aria-label="Main">
          {isLoggedIn && <Link className="nav-link" to="/library">My Library</Link>}
          {isAdmin && <Link className="nav-link" to="/admin">Dashboard</Link>}
          {isAdmin && <Link className="nav-link" to="/admin/purchases">Purchases</Link>}
          {isAdmin && <Link className="nav-link" to="/admin/upload">Upload</Link>}

          {isLoggedIn ? (
            <>
              <span className="nav-hello">Hi, {user.name}</span>
              <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link className="nav-link" to="/login">Login</Link>
              <Link className="btn btn-primary" to="/register">Login / Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
