import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import {
  Car, LayoutDashboard, CalendarDays, Users, Settings, LogOut,
  Truck, ClipboardList, Wrench, DollarSign, Tag, Bell, Search,
  User, BarChart3, Building2, Shield, Sun, Moon, Menu, X, ChevronLeft, AlertTriangle
} from 'lucide-react';
import { useState } from 'react';

const menuConfig: Record<string, { label: string; icon: any; path: string }[]> = {
  customer: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'My Bookings', icon: CalendarDays, path: '/my-bookings' },
    { label: 'Browse Vehicles', icon: Car, path: '/vehicles' },
    { label: 'Notifications', icon: Bell, path: '/notifications' },
    { label: 'Profile', icon: User, path: '/profile' },
  ],
  staff: [
    { label: 'Active Rentals', icon: Truck, path: '/staff/rentals' },
    { label: 'Fleet Schedule', icon: CalendarDays, path: '/staff/schedule' },
    { label: 'Customer Lookup', icon: Search, path: '/staff/lookup' },
    { label: 'Damage Reports', icon: AlertTriangle, path: '/staff/damage' },
    { label: 'Notifications', icon: Bell, path: '/notifications' },
    { label: 'Profile', icon: User, path: '/profile' },
  ],
  manager: [
    { label: 'Fleet Dashboard', icon: BarChart3, path: '/manager/fleet' },
    { label: 'Bookings', icon: ClipboardList, path: '/manager/bookings' },
    { label: 'Maintenance', icon: Wrench, path: '/manager/maintenance' },
    { label: 'Staff', icon: Users, path: '/manager/staff' },
    { label: 'Revenue', icon: DollarSign, path: '/manager/revenue' },
    { label: 'Active Rentals', icon: Truck, path: '/staff/rentals' },
    { label: 'Fleet Schedule', icon: CalendarDays, path: '/staff/schedule' },
    { label: 'Damage Reports', icon: AlertTriangle, path: '/staff/damage' },
    { label: 'Notifications', icon: Bell, path: '/notifications' },
    { label: 'Profile', icon: User, path: '/profile' },
  ],
  superadmin: [
    { label: 'Analytics', icon: BarChart3, path: '/admin/dashboard' },
    { label: 'Branches', icon: Building2, path: '/admin/branches' },
    { label: 'Vehicles', icon: Car, path: '/admin/vehicles' },
    { label: 'Users', icon: Users, path: '/admin/users' },
    { label: 'Promos', icon: Tag, path: '/admin/promos' },
    { label: 'Fleet Schedule', icon: CalendarDays, path: '/staff/schedule' },
    { label: 'Bookings', icon: ClipboardList, path: '/manager/bookings' },
    { label: 'Damage Reports', icon: AlertTriangle, path: '/staff/damage' },
    { label: 'Notifications', icon: Bell, path: '/admin/notifications' },
    { label: 'Profile', icon: User, path: '/profile' },
  ],
};

export default function DashboardLayout() {
  const { user, logout, darkMode, toggleDarkMode } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = user?.role || 'customer';
  const items = menuConfig[role] || menuConfig.customer;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarWidth = collapsed ? '72px' : '260px';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarWidth,
        background: 'var(--color-navy-900)',
        borderRight: '1px solid var(--color-navy-700)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 40,
        overflow: 'hidden'
      }} className="sidebar-desktop">
        {/* Logo */}
        <div style={{
          padding: '1.25rem',
          borderBottom: '1px solid var(--color-navy-700)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          justifyContent: collapsed ? 'center' : 'flex-start'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--color-orange-500), var(--color-orange-600))',
            borderRadius: '10px', padding: '8px', display: 'flex', flexShrink: 0
          }}>
            <Car size={20} color="white" />
          </div>
          {!collapsed && (
            <span style={{ fontSize: '1.25rem', fontWeight: 800, whiteSpace: 'nowrap' }}>
              Drive<span style={{ color: 'var(--color-orange-400)' }}>Ease</span>
            </span>
          )}
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)} style={{
          position: 'absolute', top: '1.25rem', right: '-12px',
          background: 'var(--color-navy-700)', border: '1px solid var(--color-navy-600)',
          borderRadius: '50%', width: '24px', height: '24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: 'var(--color-gray-400)', zIndex: 50
        }}>
          <ChevronLeft size={14} style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />
        </button>

        {/* Role badge */}
        {!collapsed && (
          <div style={{ padding: '1rem 1.25rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={14} color="var(--color-orange-400)" />
            <span style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-orange-400)' }}>
              {role}
            </span>
          </div>
        )}

        {/* Nav items */}
        <nav style={{ flex: 1, padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', overflowY: 'auto' }}>
          {items.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: collapsed ? '0.75rem' : '0.625rem 0.875rem',
                  borderRadius: 'var(--radius-lg)',
                  color: isActive ? 'white' : 'var(--color-gray-400)',
                  background: isActive ? 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(249,115,22,0.05))' : 'transparent',
                  borderLeft: isActive ? '3px solid var(--color-orange-500)' : '3px solid transparent',
                  fontSize: '0.875rem', fontWeight: isActive ? 600 : 400,
                  transition: 'all 0.2s', textDecoration: 'none',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  position: 'relative'
                }}>
                <Icon size={18} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{item.label}</span>}
                {item.label === 'Notifications' && unreadCount > 0 && (
                  <span style={{
                    position: collapsed ? 'absolute' : 'relative',
                    top: collapsed ? '4px' : 'auto',
                    right: collapsed ? '4px' : 'auto',
                    marginLeft: collapsed ? 0 : 'auto',
                    background: 'var(--color-error)', color: 'white',
                    fontSize: '0.625rem', fontWeight: 700,
                    borderRadius: '50%', width: '18px', height: '18px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div style={{ padding: '0.75rem', borderTop: '1px solid var(--color-navy-700)' }}>
          <button onClick={toggleDarkMode} style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.875rem',
            borderRadius: 'var(--radius-lg)', background: 'transparent', border: 'none',
            color: 'var(--color-gray-400)', cursor: 'pointer', fontSize: '0.875rem', width: '100%',
            justifyContent: collapsed ? 'center' : 'flex-start'
          }}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            {!collapsed && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.875rem',
            borderRadius: 'var(--radius-lg)', background: 'transparent', border: 'none',
            color: 'var(--color-error)', cursor: 'pointer', fontSize: '0.875rem', width: '100%',
            justifyContent: collapsed ? 'center' : 'flex-start'
          }}>
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile topbar */}
      <div className="mobile-topbar" style={{
        display: 'none', position: 'fixed', top: 0, left: 0, right: 0,
        background: 'var(--color-navy-900)', borderBottom: '1px solid var(--color-navy-700)',
        padding: '0.75rem 1rem', zIndex: 40, alignItems: 'center', justifyContent: 'space-between'
      }}>
        <button onClick={() => setMobileOpen(!mobileOpen)} style={{ background: 'none', border: 'none', color: 'var(--color-gray-300)', cursor: 'pointer' }}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <span style={{ fontWeight: 700 }}>Drive<span style={{ color: 'var(--color-orange-400)' }}>Ease</span></span>
        <button onClick={toggleDarkMode} style={{ background: 'none', border: 'none', color: 'var(--color-gray-300)', cursor: 'pointer' }}>
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      {/* Main content */}
      <main style={{
        flex: 1,
        marginLeft: sidebarWidth,
        padding: '2rem',
        transition: 'margin-left 0.3s ease',
        minHeight: '100vh'
      }}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Outlet />
        </motion.div>
      </main>

      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
          .mobile-topbar { display: flex !important; }
          main { margin-left: 0 !important; padding-top: 4rem !important; }
        }
      `}</style>
    </div>
  );
}
