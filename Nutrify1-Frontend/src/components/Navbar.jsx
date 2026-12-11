import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  ChevronDown,
  Home,
  Leaf,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMenuOpen(false);
    navigate('/login');
  };

  const initials = (user?.displayName || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/foods', label: 'Foods', icon: Utensils },
    { to: '/track', label: 'My Track', icon: PlusCircle },
    { to: '/history', label: 'View Track', icon: CalendarDays },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin', label: 'Admin', icon: ShieldCheck });
  }

  return (
    <header className="navbar-wrapper">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon-wrap">
            <Leaf size={18} />
          </span>
          <span className="brand-name">Nutrify</span>
        </NavLink>

        <nav className="navbar-links" aria-label="Primary navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <Icon size={15} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="navbar-actions">
          <div className="profile-dropdown-wrap">
            <button
              type="button"
              className="profile-trigger"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
            >
              <span className="profile-avatar">{initials}</span>
              <span className="profile-meta">
                <span className="profile-name">{user?.displayName}</span>
                <span className="profile-role">{user?.role}</span>
              </span>
              <ChevronDown size={15} />
            </button>

            {profileOpen && (
              <div className="profile-menu card">
                <div className="profile-menu-header">
                  <strong>{user?.displayName}</strong>
                  <span>{user?.email}</span>
                </div>
                <button type="button" className="profile-logout-btn" onClick={handleLogout}>
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-drawer">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
          <button type="button" className="mobile-logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </header>
  );
}
