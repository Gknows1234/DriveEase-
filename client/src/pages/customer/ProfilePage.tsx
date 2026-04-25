import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { userAPI, authAPI } from '../../services/api';
import { User, Mail, CreditCard, Shield, Gift } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [form, setForm] = useState({ name: user?.name || '', licenseNumber: user?.licenseNumber || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userAPI.updateUser(user!._id, form);
      setUser(res.data.data.user);
      toast.success('Profile updated!');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Update failed'); }
    setSaving(false);
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    try {
      await authAPI.updatePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) { toast.error(err.response?.data?.message || 'Password change failed'); }
  };

  return (
    <div style={{ maxWidth: '700px' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>My <span style={{ color: 'var(--color-orange-400)' }}>Profile</span></h1>

      {/* Profile Card */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-orange-500), var(--color-orange-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: 800, color: 'white' }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <h3>{user?.name}</h3>
          <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>{user?.email}</p>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <span className="badge badge-orange" style={{ textTransform: 'capitalize' }}><Shield size={12} /> {user?.role}</span>
            <span className="badge badge-info"><Gift size={12} /> {user?.loyaltyPoints} pts</span>
          </div>
        </div>
      </div>

      {/* Edit Profile */}
      <form onSubmit={updateProfile} className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.25rem', fontSize: '1.1rem' }}>Edit Profile</h3>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Full Name</label>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Email</label>
          <input className="input" value={user?.email} disabled style={{ opacity: 0.5 }} />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Phone Number</label>
          <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 XXXXX XXXXX" />
        </div>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>License Number</label>
          <input className="input" value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} placeholder="DL-XXX-XXX" />
        </div>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
      </form>

      {/* Change Password */}
      <form onSubmit={changePassword} className="card">
        <h3 style={{ marginBottom: '1.25rem', fontSize: '1.1rem' }}>Change Password</h3>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Current Password</label>
          <input type="password" className="input" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>New Password</label>
          <input type="password" className="input" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
        </div>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Confirm New Password</label>
          <input type="password" className="input" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />
        </div>
        <button type="submit" className="btn-secondary">Update Password</button>
      </form>
    </div>
  );
}
