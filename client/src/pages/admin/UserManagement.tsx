import { useState, useEffect } from 'react';
import { userAPI } from '../../services/api';
import { Shield, Ban, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params: any = { limit: 100 };
      if (filterRole) params.role = filterRole;
      const res = await userAPI.getUsers(params);
      setUsers(res.data.data.users);
    } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchUsers(); }, [filterRole]);

  const updateRole = async (id: string, role: string) => {
    try { await userAPI.updateRole(id, { role }); toast.success('Role updated'); fetchUsers(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const toggleStatus = async (id: string) => {
    try { await userAPI.toggleStatus(id); toast.success('Status toggled'); fetchUsers(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const roleColors: Record<string, string> = { superadmin: 'error', manager: 'warning', staff: 'info', customer: 'success' };

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>User <span style={{ color: 'var(--color-orange-400)' }}>Management</span></h1>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {['', 'superadmin', 'manager', 'staff', 'customer'].map(r => (
          <button key={r} onClick={() => setFilterRole(r)} className={filterRole === r ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '0.375rem 0.875rem', fontSize: '0.8rem', textTransform: 'capitalize' }}>
            {r || 'All Roles'}
          </button>
        ))}
      </div>

      {loading ? <div className="skeleton" style={{ height: '300px' }} /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>User</th><th>Role</th><th>Loyalty</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong><br/><span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>{u.email}</span></td>
                  <td><span className={`badge badge-${roleColors[u.role]}`}><Shield size={10} /> {u.role}</span></td>
                  <td>{u.loyaltyPoints}</td>
                  <td><span className={`badge badge-${u.isActive ? 'success' : 'error'}`}>{u.isActive ? 'Active' : 'Suspended'}</span></td>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <select className="input" value={u.role} onChange={(e) => updateRole(u._id, e.target.value)}
                        style={{ width: '120px', padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                        <option value="customer">Customer</option>
                        <option value="staff">Staff</option>
                        <option value="manager">Manager</option>
                        <option value="superadmin">Admin</option>
                      </select>
                      <button onClick={() => toggleStatus(u._id)} className="btn-ghost" style={{ padding: '0.375rem' }}
                        title={u.isActive ? 'Suspend' : 'Activate'}>
                        {u.isActive ? <Ban size={16} color="var(--color-error)" /> : <CheckCircle size={16} color="var(--color-success)" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
