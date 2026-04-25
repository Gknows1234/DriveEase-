import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { Plus, Edit, Trash2, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BranchManagement() {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', address: '', city: '', phone: '' });

  const fetchBranches = async () => {
    try { const res = await adminAPI.getBranches(); setBranches(res.data.data.branches); } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchBranches(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) { await adminAPI.updateBranch(editing._id, form); toast.success('Branch updated'); }
      else { await adminAPI.createBranch(form); toast.success('Branch created'); }
      setShowForm(false); setEditing(null); setForm({ name: '', address: '', city: '', phone: '' }); fetchBranches();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this branch?')) return;
    try { await adminAPI.deleteBranch(id); toast.success('Branch deleted'); fetchBranches(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const startEdit = (b: any) => { setEditing(b); setForm({ name: b.name, address: b.address, city: b.city, phone: b.phone }); setShowForm(true); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem' }}>Branch <span style={{ color: 'var(--color-orange-400)' }}>Management</span></h1>
        <button className="btn-primary" onClick={() => { setShowForm(!showForm); setEditing(null); setForm({ name: '', address: '', city: '', phone: '' }); }}>
          <Plus size={16} /> New Branch
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>{editing ? 'Edit' : 'Create'} Branch</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div><label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div><label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>City</label>
              <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required /></div>
            <div><label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Address</label>
              <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required /></div>
            <div><label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="submit" className="btn-primary">{editing ? 'Update' : 'Create'}</button>
            <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? <div className="skeleton" style={{ height: '200px' }} /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1rem' }}>
          {branches.map(b => (
            <div key={b._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ background: 'rgba(249,115,22,0.15)', borderRadius: 'var(--radius-lg)', padding: '0.625rem' }}>
                    <Building2 size={20} color="var(--color-orange-400)" />
                  </div>
                  <h3 style={{ fontSize: '1.05rem' }}>{b.name}</h3>
                </div>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button className="btn-ghost" onClick={() => startEdit(b)} style={{ padding: '0.375rem' }}><Edit size={16} /></button>
                  <button className="btn-ghost" onClick={() => handleDelete(b._id)} style={{ padding: '0.375rem', color: 'var(--color-error)' }}><Trash2 size={16} /></button>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-gray-400)' }}>{b.address}, {b.city}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-gray-500)' }}>{b.phone}</p>
              {b.managerId && <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginTop: '0.5rem' }}>Manager: {b.managerId.name}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
