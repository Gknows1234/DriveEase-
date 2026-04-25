import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, Mail, Lock, User, CreditCard, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPw: '', licenseNumber: '' });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const validate = () => {
    const e: any = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPw) e.confirmPw = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register({ name: form.name, email: form.email, password: form.password, licenseNumber: form.licenseNumber });
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const update = (key: string, val: string) => setForm({ ...form, [key]: val });

  return (
    <div style={{ minHeight: '85vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'linear-gradient(135deg, var(--color-orange-500), var(--color-orange-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <UserPlus size={28} color="white" />
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Create Account</h1>
          <p style={{ color: 'var(--color-gray-400)' }}>Join DriveEase and start booking today</p>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-300)', display: 'block', marginBottom: '0.375rem' }}>Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-500)' }} />
              <input className={`input ${errors.name ? 'input-error' : ''}`} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="John Doe" style={{ paddingLeft: '2.75rem' }} />
            </div>
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-300)', display: 'block', marginBottom: '0.375rem' }}>Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-500)' }} />
              <input type="email" className={`input ${errors.email ? 'input-error' : ''}`} value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" style={{ paddingLeft: '2.75rem' }} />
            </div>
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-300)', display: 'block', marginBottom: '0.375rem' }}>License Number (Optional)</label>
            <div style={{ position: 'relative' }}>
              <CreditCard size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-500)' }} />
              <input className="input" value={form.licenseNumber} onChange={(e) => update('licenseNumber', e.target.value)} placeholder="DL-XXX-XXX" style={{ paddingLeft: '2.75rem' }} />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-300)', display: 'block', marginBottom: '0.375rem' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-500)' }} />
              <input type={showPw ? 'text' : 'password'} className={`input ${errors.password ? 'input-error' : ''}`} value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="Min. 6 characters" style={{ paddingLeft: '2.75rem', paddingRight: '2.75rem' }} />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-gray-500)' }}>
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-300)', display: 'block', marginBottom: '0.375rem' }}>Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-500)' }} />
              <input type="password" className={`input ${errors.confirmPw ? 'input-error' : ''}`} value={form.confirmPw} onChange={(e) => update('confirmPw', e.target.value)} placeholder="Re-enter password" style={{ paddingLeft: '2.75rem' }} />
            </div>
            {errors.confirmPw && <span className="error-text">{errors.confirmPw}</span>}
          </div>

          <button type="submit" className="btn-primary" disabled={isLoading} style={{ width: '100%', justifyContent: 'center', padding: '0.875rem', fontSize: '0.95rem' }}>
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--color-gray-400)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--color-orange-400)', fontWeight: 600 }}>Sign In</Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}
