// =============================================================
//  App – routing + global layout
// =============================================================
import { Routes, Route, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import BookDetail from './pages/BookDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import MyLibrary from './pages/MyLibrary';
import AdminUpload from './pages/AdminUpload';
import AdminDashboard from './pages/AdminDashboard';
import AdminPurchases from './pages/AdminPurchases';
import AdminEditBook from './pages/AdminEditBook';

import { useAuth } from './context/AuthContext';

// Blocks logged-out users (and non-admins where needed)
function RequireAuth({ children, adminOnly = false }) {
  const { isLoggedIn, isAdmin, loading } = useAuth();

  if (loading) return <div className="loading">Loading…</div>;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) {
    return (
      <div className="page"><div className="container">
        <div className="empty-state"><p>Admin access only.</p></div>
      </div></div>
    );
  }
  return children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/library"
            element={<RequireAuth><MyLibrary /></RequireAuth>}
          />
          <Route
            path="/admin"
            element={<RequireAuth adminOnly><AdminDashboard /></RequireAuth>}
          />
          <Route
            path="/admin/purchases"
            element={<RequireAuth adminOnly><AdminPurchases /></RequireAuth>}
          />
          <Route
            path="/admin/edit/:id"
            element={<RequireAuth adminOnly><AdminEditBook /></RequireAuth>}
          />
          <Route
            path="/admin/upload"
            element={<RequireAuth adminOnly><AdminUpload /></RequireAuth>}
          />
          {/* fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNav />
    </>
  );
}
