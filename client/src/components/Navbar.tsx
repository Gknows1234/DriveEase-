import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, Menu, X, Sun, Moon, Bell, User, LogOut, ChevronDown } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { notificationAPI } from '../services/api';

export default function Navbar() {
  const { user, isAuthenticated, logout, darkMode, toggleDarkMode } = useAuthStore();
  const { unreadCount, setUnreadCount } = useNotificationStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      notificationAPI.getNotifications({ limit: 1 }).then(res => {
        setUnreadCount(res.data.data.unreadCount);
      }).catch(() => {});
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'superadmin': return '/admin/dashboard';
      case 'manager': return '/manager/fleet';
      case 'staff': return '/staff/rentals';
      case 'customer': return '/dashboard';
      default: return '/';
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass' : ''}`}
      style={{ padding: '0.75rem 0' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white', textDecoration: 'none' }}>
          <div style={{ background: 'linear-gradient(135deg, var(--color-orange-500), var(--color-orange-600))', borderRadius: '10px', padding: '8px', display: 'flex' }}>
            <Car size={22} color="white" />
          </div>
          <span style={{ fontSize: '1.375rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Drive<span style={{ color: 'var(--color-orange-400)' }}>Ease</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="desktop-nav">
          <Link to="/vehicles" className="btn-ghost">Browse Vehicles</Link>

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Link to={getDashboardLink()} className="btn-ghost">Dashboard</Link>

              {/* Notification Bell */}
              <Link to="/notifications" style={{ position: 'relative', color: 'var(--color-gray-300)', padding: '0.5rem' }}>
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute', top: 0, right: 0,
                    background: 'var(--color-error)', color: 'white',
                    fontSize: '0.625rem', fontWeight: 700,
                    borderRadius: '50%', width: '18px', height: '18px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </Link>

              {/* Dark mode toggle */}
              <button onClick={toggleDarkMode} className="btn-ghost" style={{ padding: '0.5rem' }}>
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              {/* User menu */}
              <div style={{ position: 'relative' }} ref={menuRef}>
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    background: 'var(--color-navy-700)', border: '1px solid var(--color-navy-600)',
                    borderRadius: 'var(--radius-full)', padding: '0.375rem 0.875rem 0.375rem 0.375rem',
                    color: 'var(--color-gray-200)', cursor: 'pointer', fontSize: '0.875rem'
                  }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--color-orange-500), var(--color-orange-600))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: 700, fontSize: '0.75rem'
                  }}>{user?.name?.charAt(0).toUpperCase()}</div>
                  <span>{user?.name?.split(' ')[0]}</span>
                  <ChevronDown size={14} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem',
                        background: 'var(--color-navy-800)', border: '1px solid var(--color-navy-600)',
                        borderRadius: 'var(--radius-lg)', padding: '0.5rem',
                        minWidth: '180px', boxShadow: '0 20px 50px rgba(0,0,0,0.4)'
                      }}>
                      <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--color-navy-700)', marginBottom: '0.25rem' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user?.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>{user?.role}</div>
                      </div>
                      <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="btn-ghost"
                        style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 'var(--radius-md)' }}>
                        <User size={16} /> Profile
                      </Link>
                      <button onClick={handleLogout} className="btn-ghost"
                        style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 'var(--radius-md)', color: 'var(--color-error)' }}>
                        <LogOut size={16} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button onClick={toggleDarkMode} className="btn-ghost" style={{ padding: '0.5rem' }}>
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <Link to="/login" className="btn-ghost">Sign In</Link>
              <Link to="/register" className="btn-primary">Get Started</Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="btn-ghost mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}
          style={{ display: 'none', padding: '0.5rem' }}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', background: 'var(--color-navy-900)', borderTop: '1px solid var(--color-navy-700)' }}>
            <div className="container" style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/vehicles" className="btn-ghost" onClick={() => setMobileOpen(false)}>Browse Vehicles</Link>
              {isAuthenticated ? (
                <>
                  <Link to={getDashboardLink()} className="btn-ghost" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                  <Link to="/profile" className="btn-ghost" onClick={() => setMobileOpen(false)}>Profile</Link>
                  <button onClick={handleLogout} className="btn-ghost" style={{ color: 'var(--color-error)' }}>Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost" onClick={() => setMobileOpen(false)}>Sign In</Link>
                  <Link to="/register" className="btn-primary" onClick={() => setMobileOpen(false)} style={{ justifyContent: 'center' }}>Get Started</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
