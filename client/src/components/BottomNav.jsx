// =============================================================
//  BottomNav – mobile-only bottom navigation bar
//  Shows on screens < 640px. Hidden on desktop.
// =============================================================
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function HomeIcon()    { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>; }
function LibraryIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>; }
function DashIcon()    { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>; }
function UploadIcon()  { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>; }
function UserIcon()    { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }

export default function BottomNav() {
  const { isLoggedIn, isAdmin } = useAuth();
  const { pathname } = useLocation();

  function isActive(path) {
    return pathname === path || pathname.startsWith(path + '/');
  }

  return (
    <nav className="bottom-nav" aria-label="Bottom navigation">

      <Link className={`bottom-nav-item ${isActive('/') && pathname === '/' ? 'active' : ''}`} to="/">
        <HomeIcon />
        <span>Home</span>
      </Link>

      {isLoggedIn && (
        <Link className={`bottom-nav-item ${isActive('/library') ? 'active' : ''}`} to="/library">
          <LibraryIcon />
          <span>Library</span>
        </Link>
      )}

      {isAdmin && (
        <Link className={`bottom-nav-item ${isActive('/admin') ? 'active' : ''}`} to="/admin">
          <DashIcon />
          <span>Dashboard</span>
        </Link>
      )}

      {isAdmin && (
        <Link className={`bottom-nav-item ${isActive('/admin/upload') ? 'active' : ''}`} to="/admin/upload">
          <UploadIcon />
          <span>Upload</span>
        </Link>
      )}

      {!isLoggedIn && (
        <Link className={`bottom-nav-item ${isActive('/login') ? 'active' : ''}`} to="/login">
          <UserIcon />
          <span>Login</span>
        </Link>
      )}

    </nav>
  );
}
