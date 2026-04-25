import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { Tag, Plus, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PromoManagement() {
  const [promos, setPromos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: '', discountPercent: '', expiresAt: '', usageLimit: '' });

  const fetchPromos = async () => {
    try { const res = await adminAPI.getPromos(); setPromos(res.data.data.promos); } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchPromos(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminAPI.createPromo({ ...form, discountPercent: parseInt(form.discountPercent), usageLimit: parseInt(form.usageLimit) });
      toast.success('Promo code created');
      setShowForm(false); setForm({ code: '', discountPercent: '', expiresAt: '', usageLimit: '' }); fetchPromos();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const togglePromo = async (id: string) => {
    try { await adminAPI.togglePromo(id); toast.success('Promo toggled'); fetchPromos(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem' }}>Promo <span style={{ color: 'var(--color-orange-400)' }}>Codes</span></h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}><Plus size={16} /> New Code</button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            <div><label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Code</label>
              <input className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="SUMMER20" required /></div>
            <div><label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Discount %</label>
              <input type="number" className="input" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} min="1" max="100" required /></div>
            <div><label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Expiry Date</label>
              <input type="date" className="input" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} required /></div>
            <div><label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Usage Limit</label>
              <input type="number" className="input" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} required /></div>
          </div>
          <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>Create Promo</button>
        </form>
      )}

      {loading ? <div className="skeleton" style={{ height: '200px' }} /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {promos.map(p => (
            <div key={p._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Tag size={18} color="var(--color-orange-400)" />
                  <h3 style={{ fontSize: '1.1rem', fontFamily: 'monospace' }}>{p.code}</h3>
                </div>
                <button onClick={() => togglePromo(p._id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  {p.isActive ? <ToggleRight size={28} color="var(--color-success)" /> : <ToggleLeft size={28} color="var(--color-gray-500)" />}
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.375rem' }}>
                <span style={{ color: 'var(--color-gray-400)' }}>Discount</span>
                <span style={{ fontWeight: 700, color: 'var(--color-orange-400)' }}>{p.discountPercent}%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.375rem' }}>
                <span style={{ color: 'var(--color-gray-400)' }}>Used</span>
                <span>{p.usedCount} / {p.usageLimit}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--color-gray-400)' }}>Expires</span>
                <span>{new Date(p.expiresAt).toLocaleDateString()}</span>
              </div>
              <div style={{ marginTop: '0.75rem' }}>
                <span className={`badge badge-${p.isActive ? 'success' : 'error'}`}>{p.isActive ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
