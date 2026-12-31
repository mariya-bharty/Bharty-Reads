// =============================================================
//  Navbar – brand, search bar and auth-dependent links
// =============================================================
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, isLoggedIn, logout } = useAuth();
  const [term, setTerm] = useState('');
  const navigate  = useNavigate();
  const location  = useLocation();

  // Submitting the search navigates to the home grid filtered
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
        <Link to="/" className="brand">📚 Bharty Reads</Link>

        {/* search bar – filters by title / author / category */}
        <form className="nav-search" onSubmit={handleSearch} role="search">
          <input
            type="search"
            placeholder="Search title, author or category…"
            aria-label="Search ebooks"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">Search</button>
        </form>

        <nav className="nav-links" aria-label="Main">
          <Link to="/">Home</Link>
          {isLoggedIn && <Link to="/library">My Library</Link>}
          {isAdmin && <Link to="/admin/upload">Upload</Link>}

          {isLoggedIn ? (
            <>
              <span className="form-hint" style={{ margin: 0 }}>
                Hi, {user.name}
              </span>
              <button className="btn btn-soft" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
