import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Car, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success('Welcome back!');
      const user = JSON.parse(localStorage.getItem('driveease_user') || '{}');
      switch (user.role) {
        case 'superadmin': navigate('/admin/dashboard'); break;
        case 'manager': navigate('/manager/fleet'); break;
        case 'staff': navigate('/staff/rentals'); break;
        default: navigate('/dashboard');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={{ minHeight: '85vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: 'linear-gradient(135deg, var(--color-orange-500), var(--color-orange-600))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <Car size={28} color="white" />
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Welcome Back</h1>
          <p style={{ color: 'var(--color-gray-400)' }}>Sign in to your DriveEase account</p>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-300)', display: 'block', marginBottom: '0.5rem' }}>Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-500)' }} />
              <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com" required style={{ paddingLeft: '2.75rem' }} />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-300)', display: 'block', marginBottom: '0.5rem' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-500)' }} />
              <input type={showPw ? 'text' : 'password'} className="input" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" required style={{ paddingLeft: '2.75rem', paddingRight: '2.75rem' }} />
              <button type="button" onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-gray-500)' }}>
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={isLoading}
            style={{ width: '100%', justifyContent: 'center', padding: '0.875rem', fontSize: '0.95rem' }}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--color-gray-400)' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--color-orange-400)', fontWeight: 600 }}>Sign Up</Link>
          </p>
        </form>

        {/* Quick login hint */}
        <div className="card" style={{ marginTop: '1rem', padding: '1rem' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', textAlign: 'center', marginBottom: '0.5rem' }}>Demo Accounts (password: password123)</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
            {[
              { label: 'Admin', email: 'admin@driveease.com' },
              { label: 'Manager', email: 'manager1@driveease.com' },
              { label: 'Staff', email: 'staff1@driveease.com' },
              { label: 'Customer', email: 'aarav@example.com' },
              { label: 'VIP (Yajnesh)', email: 'yajnesh@example.com' },
            ].map(demo => (
              <button key={demo.email} onClick={() => { setEmail(demo.email); setPassword('password123'); }}
                style={{
                  padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-full)', fontSize: '0.7rem',
                  background: 'var(--color-navy-700)', border: '1px solid var(--color-navy-600)',
                  color: 'var(--color-gray-300)', cursor: 'pointer'
                }}>{demo.label}</button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
