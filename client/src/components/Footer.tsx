import { Link } from 'react-router-dom';
import { Car, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--color-navy-900)',
      borderTop: '1px solid var(--color-navy-700)',
      padding: '3rem 0 1.5rem'
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
          {/* Brand */}
          <div>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'white' }}>
              <div style={{ background: 'linear-gradient(135deg, var(--color-orange-500), var(--color-orange-600))', borderRadius: '10px', padding: '8px', display: 'flex' }}>
                <Car size={20} color="white" />
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>Drive<span style={{ color: 'var(--color-orange-400)' }}>Ease</span></span>
            </Link>
            <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem', lineHeight: 1.7 }}>
              Smart vehicle rental platform offering premium cars at competitive prices across multiple cities.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-gray-300)', marginBottom: '1rem' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/vehicles" style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>Browse Vehicles</Link>
              <Link to="/register" style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>Create Account</Link>
              <Link to="/login" style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>Sign In</Link>
            </div>
          </div>

          {/* Vehicle Types */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-gray-300)', marginBottom: '1rem' }}>Vehicle Types</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {['Sedans', 'SUVs', 'Trucks', 'Vans', 'Luxury'].map(t => (
                <Link key={t} to={`/vehicles?type=${t.toLowerCase()}`} style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>{t}</Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-gray-300)', marginBottom: '1rem' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>
                <Mail size={16} /> contact@driveease.com
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>
                <Phone size={16} /> (800) 555-DRIVE
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>
                <MapPin size={16} /> New York, LA, Chicago
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid var(--color-navy-700)',
          paddingTop: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem'
        }}>
          <p style={{ color: 'var(--color-gray-500)', fontSize: '0.8rem' }}>
            © {new Date().getFullYear()} DriveEase. All rights reserved.
          </p>
          <p style={{ color: 'var(--color-gray-500)', fontSize: '0.8rem' }}>
            Built with ❤️ for academic excellence
          </p>
        </div>
      </div>
    </footer>
  );
}
