// =============================================================
//  ProfileSidebar – slides in from the right when the user
//  clicks their avatar chip. Shows:
//    • Account info
//    • My Purchases (links to /library)
//    • Downloaded Books  (links to /library)
//    • Wishlist          (coming soon placeholder)
//    • Logout
// =============================================================
import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function LibraryIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function ProfileSidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const panelRef  = useRef(null);

  // Close on Escape key
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Trap focus inside the panel when open
  useEffect(() => {
    if (open && panelRef.current) panelRef.current.focus();
  }, [open]);

  function handleLogout() {
    logout();
    onClose();
    navigate('/');
  }

  function go(path) {
    onClose();
    navigate(path);
  }

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        className={`sidebar-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ── Slide-in panel ── */}
      <aside
        ref={panelRef}
        tabIndex={-1}
        className={`profile-sidebar ${open ? 'open' : ''}`}
        aria-label="Profile menu"
        aria-modal="true"
        role="dialog"
      >
        {/* header */}
        <div className="sidebar-header">
          <div className="sidebar-avatar">
            {user ? user.name.charAt(0).toUpperCase() : '?'}
          </div>
          <div className="sidebar-user-info">
            <p className="sidebar-name">{user ? user.name : '—'}</p>
            <p className="sidebar-email">{user ? user.email : ''}</p>
          </div>
          <button className="sidebar-close" onClick={onClose} aria-label="Close profile menu">
            <CloseIcon />
          </button>
        </div>

        <div className="sidebar-divider" />

        {/* menu items */}
        <nav className="sidebar-menu" aria-label="Profile options">

          <button className="sidebar-item" onClick={() => go('/library')}>
            <span className="sidebar-item-icon"><LibraryIcon /></span>
            <span>My Purchases</span>
            <span className="sidebar-item-arrow">›</span>
          </button>

          <button className="sidebar-item" onClick={() => go('/library')}>
            <span className="sidebar-item-icon"><DownloadIcon /></span>
            <span>Downloaded Books</span>
            <span className="sidebar-item-arrow">›</span>
          </button>

          <button className="sidebar-item sidebar-item-muted" disabled title="Coming soon">
            <span className="sidebar-item-icon"><HeartIcon /></span>
            <span>Wishlist</span>
            <span className="sidebar-coming">soon</span>
          </button>

        </nav>

        <div className="sidebar-divider" />

        {/* logout */}
        <button className="sidebar-item sidebar-logout" onClick={handleLogout}>
          <span className="sidebar-item-icon sidebar-logout-icon"><LogoutIcon /></span>
          <span>Logout</span>
        </button>

      </aside>
    </>
  );
}
