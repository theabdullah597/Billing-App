import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import CategoryManager from './components/CategoryManager';
import MenuManager from './components/MenuManager';
import POSBilling from './components/POSBilling';
import SalesReport from './components/SalesReport';
import Settings from './components/Settings';

function Navigation() {
  const location = useLocation();
  const { user, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/pos" className="navbar-brand">
          Fast Food POS
        </Link>
        <ul className="navbar-menu">
          <li>
            <Link to="/pos" className={`nav-link ${isActive('/pos') ? 'active' : ''}`}>
              🛒 POS
            </Link>
          </li>
          <li>
            <Link to="/sales" className={`nav-link ${isActive('/sales') ? 'active' : ''}`}>
              📊 Sales
            </Link>
          </li>
          <li>
            <Link to="/menu" className={`nav-link ${isActive('/menu') ? 'active' : ''}`}>
              🍔 Menu
            </Link>
          </li>
          <li>
            <Link to="/categories" className={`nav-link ${isActive('/categories') ? 'active' : ''}`}>
              📁 Categories
            </Link>
          </li>
          <li>
            <Link to="/settings" className={`nav-link ${isActive('/settings') ? 'active' : ''}`}>
              ⚙️ Settings
            </Link>
          </li>
          <li>
            <button onClick={logout} className="btn btn-outline btn-sm">
              🚪 Logout ({user.name})
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

function AppContent() {
  return (
    <div className="app">
      <Navigation />
      <main className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/pos" replace />} />
          <Route
            path="/pos"
            element={
              <ProtectedRoute>
                <POSBilling />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sales"
            element={
              <ProtectedRoute>
                <SalesReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="/menu"
            element={
              <ProtectedRoute>
                <MenuManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <CategoryManager />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
