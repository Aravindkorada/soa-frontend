import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { 
  Pill, 
  ShoppingCart, 
  User, 
  LogOut, 
  LayoutDashboard, 
  ShieldCheck, 
  Package, 
  Search 
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <Pill size={22} />
          </div>
          <span>Apothecary<span style={{ color: 'var(--secondary)' }}>Express</span></span>
        </Link>

        <nav>
          <ul className="nav-links">
            <li>
              <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/medicines" className={`nav-item ${isActive('/medicines') ? 'active' : ''}`}>
                <Search size={16} />
                Medicines
              </Link>
            </li>

            {isAuthenticated && !isAdmin && (
              <>
                <li>
                  <Link to="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
                    <LayoutDashboard size={16} />
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/orders" className={`nav-item ${isActive('/orders') ? 'active' : ''}`}>
                    <Package size={16} />
                    My Orders
                  </Link>
                </li>
              </>
            )}

            {isAdmin && (
              <li>
                <Link to="/admin" className={`nav-item ${location.pathname.startsWith('/admin') ? 'active' : ''}`} style={{ color: 'var(--accent)' }}>
                  <ShieldCheck size={16} />
                  Admin Console
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <div className="nav-actions">
          {!isAdmin && (
            <Link to="/cart" className="btn btn-secondary btn-sm" style={{ position: 'relative' }}>
              <ShoppingCart size={18} />
              <span>Cart</span>
              {totalItems > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-6px',
                  background: 'var(--primary)',
                  color: '#fff',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  fontSize: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700
                }}>
                  {totalItems}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link to="/profile" className="btn btn-secondary btn-sm" title="My Profile">
                <User size={16} />
                <span>{user?.name?.split(' ')[0]}</span>
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
