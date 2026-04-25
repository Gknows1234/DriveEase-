import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, Star, Car, Gift, TrendingUp, ChevronRight } from 'lucide-react';
import { bookingAPI } from '../../services/api';
import { useAuthStore } from '../../store/authStore';

export default function CustomerDashboard() {
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingAPI.getBookings({ limit: 5 }).then(res => {
      setBookings(res.data.data.bookings);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const upcomingBookings = bookings.filter(b => ['confirmed', 'active'].includes(b.status));

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Welcome back, <span style={{ color: 'var(--color-orange-400)' }}>{user?.name?.split(' ')[0]}</span>!</h1>
        <p style={{ color: 'var(--color-gray-400)' }}>Here's your rental overview</p>
      </div>

      {/* KPI Cards */}
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {[
          { icon: CalendarDays, label: 'Active Bookings', value: upcomingBookings.length, color: '#3b82f6' },
          { icon: Car, label: 'Total Rentals', value: bookings.length, color: '#22c55e' },
          { icon: Gift, label: 'Loyalty Points', value: user?.loyaltyPoints || 0, color: '#f97316' },
          { icon: TrendingUp, label: 'Points Value', value: `₹${Math.floor((user?.loyaltyPoints || 0) / 100) * 500}`, color: '#a855f7' },
        ].map((kpi, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="kpi-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', fontWeight: 600, marginBottom: '0.5rem' }}>{kpi.label}</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{kpi.value}</div>
              </div>
              <div style={{ background: `${kpi.color}20`, borderRadius: 'var(--radius-lg)', padding: '0.625rem' }}>
                <kpi.icon size={20} color={kpi.color} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <Link to="/vehicles" className="card" style={{ textAlign: 'center', padding: '2rem', textDecoration: 'none', color: 'inherit' }}>
          <Car size={32} color="var(--color-orange-400)" style={{ marginBottom: '0.75rem' }} />
          <h4 style={{ marginBottom: '0.25rem' }}>Browse Vehicles</h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-gray-400)' }}>Find your next ride</p>
        </Link>
        <Link to="/my-bookings" className="card" style={{ textAlign: 'center', padding: '2rem', textDecoration: 'none', color: 'inherit' }}>
          <CalendarDays size={32} color="var(--color-info)" style={{ marginBottom: '0.75rem' }} />
          <h4 style={{ marginBottom: '0.25rem' }}>My Bookings</h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-gray-400)' }}>View all bookings</p>
        </Link>
        <Link to="/profile" className="card" style={{ textAlign: 'center', padding: '2rem', textDecoration: 'none', color: 'inherit' }}>
          <Star size={32} color="var(--color-warning)" style={{ marginBottom: '0.75rem' }} />
          <h4 style={{ marginBottom: '0.25rem' }}>Loyalty Program</h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-gray-400)' }}>{user?.loyaltyPoints} pts available</p>
        </Link>
      </div>

      {/* Upcoming Bookings */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3>Upcoming Bookings</h3>
          <Link to="/my-bookings" style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>View All <ChevronRight size={16} /></Link>
        </div>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '60px' }} />)}
          </div>
        ) : upcomingBookings.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {upcomingBookings.map(b => (
              <Link key={b._id} to={`/my-bookings/${b._id}`} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '0.875rem', background: 'var(--color-navy-900)', borderRadius: 'var(--radius-lg)',
                textDecoration: 'none', color: 'inherit', transition: 'background 0.2s'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>🚗</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{b.vehicleId?.make} {b.vehicleId?.model}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-gray-400)' }}>
                      {new Date(b.startDate).toLocaleDateString()} — {new Date(b.endDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge badge-${b.status === 'active' ? 'success' : 'info'}`}>{b.status}</span>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-orange-400)', marginTop: '0.25rem' }}>₹{b.totalPrice}</div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: 'var(--color-gray-500)', marginBottom: '1rem' }}>No upcoming bookings</p>
            <Link to="/vehicles" className="btn-primary">Book a Vehicle</Link>
          </div>
        )}
      </div>
    </div>
  );
}
