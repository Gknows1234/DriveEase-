import { useState, useEffect } from 'react';
import { vehicleAPI, adminAPI } from '../../services/api';
import { Plus, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VehicleManagement() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<any>({});
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({ make: '', model: '', year: 2024, type: 'sedan', fuelType: 'petrol', transmission: 'automatic', seats: 5, pricePerDay: '', mileage: 0, description: '', features: '', branchId: '', status: 'available' });
  const [photos, setPhotos] = useState<FileList | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [vRes, bRes] = await Promise.all([vehicleAPI.getVehicles({ page, limit: 20 }), adminAPI.getBranches()]);
      setVehicles(vRes.data.data.vehicles); setMeta(vRes.data.meta); setBranches(bRes.data.data.branches);
    } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchAll(); }, [page]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, val]: any) => {
      if (key === 'features') { (val as string).split(',').map((f: string) => f.trim()).filter(Boolean).forEach((f: string) => formData.append('features', f)); }
      else if (key !== 'images') { formData.append(key, val); }
    });
    if (photos) {
      Array.from(photos).forEach(f => formData.append('images', f));
    }
    try {
      if (editing) { await vehicleAPI.updateVehicle(editing._id, formData); toast.success('Vehicle updated'); }
      else { await vehicleAPI.createVehicle(formData); toast.success('Vehicle created'); }
      setShowForm(false); setEditing(null); setPhotos(null); fetchAll();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this vehicle?')) return;
    try { await vehicleAPI.deleteVehicle(id); toast.success('Vehicle deleted'); fetchAll(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const startEdit = (v: any) => {
    setEditing(v);
    setForm({ make: v.make, model: v.model, year: v.year, type: v.type, fuelType: v.fuelType, transmission: v.transmission, seats: v.seats, pricePerDay: v.pricePerDay, mileage: v.mileage, description: v.description, features: v.features?.join(', '), branchId: v.branchId?._id || '', status: v.status });
    setPhotos(null);
    setShowForm(true);
  };

  const statusColors: Record<string, string> = { available: 'success', rented: 'warning', maintenance: 'error' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem' }}>Vehicle <span style={{ color: 'var(--color-orange-400)' }}>Management</span></h1>
        <button className="btn-primary" onClick={() => { setShowForm(!showForm); setEditing(null); }}><Plus size={16} /> Add Vehicle</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>{editing ? 'Edit' : 'New'} Vehicle</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            {[
              { key: 'make', label: 'Make', type: 'text' }, { key: 'model', label: 'Model', type: 'text' }, { key: 'year', label: 'Year', type: 'number' },
              { key: 'pricePerDay', label: 'Price/Day (₹)', type: 'number' }, { key: 'seats', label: 'Seats', type: 'number' }, { key: 'mileage', label: 'Mileage (km)', type: 'number' }
            ].map(f => (
              <div key={f.key}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>{f.label}</label>
                <input type={f.type} className="input" value={(form as any)[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required />
              </div>
            ))}
            {[
              { key: 'type', label: 'Type', options: ['sedan', 'SUV', 'truck', 'van', 'luxury'] },
              { key: 'fuelType', label: 'Fuel', options: ['petrol', 'diesel', 'electric', 'hybrid'] },
              { key: 'transmission', label: 'Transmission', options: ['manual', 'automatic'] },
              { key: 'branchId', label: 'Branch', options: branches.map(b => ({ value: b._id, label: b.name })) },
              { key: 'status', label: 'Status', options: ['available', 'rented', 'maintenance'] },
            ].map(s => (
              <div key={s.key}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>{s.label}</label>
                <select className="input" value={(form as any)[s.key]} onChange={(e) => setForm({ ...form, [s.key]: e.target.value })} required>
                  <option value="">Select</option>
                  {s.options.map((o: any) => typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            ))}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Description</label>
              <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Features (comma-separated)</label>
              <input className="input" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder="GPS, Leather, Bluetooth" />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Vehicle Photos {editing && '(leave empty to keep current)'}</label>
              <input type="file" multiple accept="image/*" onChange={(e) => setPhotos(e.target.files)} style={{ fontSize: '0.85rem' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="submit" className="btn-primary">{editing ? 'Update' : 'Create'}</button>
            <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? <div className="skeleton" style={{ height: '400px' }} /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>Vehicle</th><th>Type</th><th>Branch</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {vehicles.map(v => (
                <tr key={v._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '48px', height: '32px', borderRadius: '4px', overflow: 'hidden', background: 'var(--color-navy-900)' }}>
                        {v.images?.[0] ? <img src={v.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>🚗</div>}
                      </div>
                      <div>
                        <strong>{v.make} {v.model}</strong><br/>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>{v.year} · {v.fuelType}</span>
                      </div>
                    </div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{v.type}</td>
                  <td>{v.branchId?.name || '—'}</td>
                  <td style={{ fontWeight: 600, color: 'var(--color-orange-400)' }}>₹{v.pricePerDay}</td>
                  <td><span className={`badge badge-${statusColors[v.status]}`}>{v.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn-ghost" onClick={() => startEdit(v)} style={{ padding: '0.375rem' }}><Edit size={16} /></button>
                      <button className="btn-ghost" onClick={() => handleDelete(v._id)} style={{ padding: '0.375rem', color: 'var(--color-error)' }}><Trash2 size={16} /></button>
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
