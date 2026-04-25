import { useState, useEffect } from 'react';
import { userAPI } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { Users } from 'lucide-react';

export default function StaffManagement() {
  const { user } = useAuthStore();
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getUsers({ role: 'staff', limit: 50 }).then(res => {
      setStaff(res.data.data.users.filter((u: any) => u.branchId?._id === user?.branchId || !u.branchId));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Staff <span style={{ color: 'var(--color-orange-400)' }}>Management</span></h1>
      {loading ? <div className="skeleton" style={{ height: '200px' }} /> : staff.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
          <Users size={48} color="var(--color-gray-600)" style={{ margin: '0 auto 1rem' }} />
          <h3>No Staff Found</h3>
          <p style={{ color: 'var(--color-gray-400)' }}>No staff members assigned to this branch</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {staff.map(s => (
            <div key={s._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-orange-500), var(--color-orange-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
                {s.name?.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{s.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-gray-400)' }}>{s.email}</div>
                <span className={`badge badge-${s.isActive ? 'success' : 'error'}`} style={{ marginTop: '0.25rem' }}>
                  {s.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
