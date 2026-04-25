import { useState, useEffect } from 'react';
import { maintenanceAPI, vehicleAPI } from '../../services/api';
import { Wrench, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MaintenanceScheduler() {
  const [logs, setLogs] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ vehicleId: '', description: '', cost: '', nextDueDate: '', setMaintenance: false });

  useEffect(() => {
    Promise.all([
      maintenanceAPI.getLogs({ limit: 50 }),
      vehicleAPI.getVehicles({ limit: 100 })
    ]).then(([logsRes, vehRes]) => {
      setLogs(logsRes.data.data.logs);
      setVehicles(vehRes.data.data.vehicles);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await maintenanceAPI.createLog({ ...form, cost: parseFloat(form.cost) });
      toast.success('Maintenance log created');
      setShowForm(false);
      const res = await maintenanceAPI.getLogs({ limit: 50 });
      setLogs(res.data.data.logs);
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem' }}>Maintenance <span style={{ color: 'var(--color-orange-400)' }}>Scheduler</span></h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}><Plus size={16} /> New Log</button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Vehicle</label>
              <select className="input" value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} required>
                <option value="">Select vehicle</option>
                {vehicles.map(v => <option key={v._id} value={v._id}>{v.make} {v.model} ({v.year})</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Cost ($)</label>
              <input type="number" className="input" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} required />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Description</label>
              <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required style={{ resize: 'vertical' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Next Due Date</label>
              <input type="date" className="input" value={form.nextDueDate} onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })} />
            </div>
            <div style={{ display: 'flex', alignItems: 'end' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.setMaintenance} onChange={(e) => setForm({ ...form, setMaintenance: e.target.checked })} style={{ accentColor: 'var(--color-orange-500)' }} />
                Set vehicle to maintenance
              </label>
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>Create Log</button>
        </form>
      )}

      {loading ? <div className="skeleton" style={{ height: '300px' }} /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>Vehicle</th><th>Description</th><th>Cost</th><th>Date</th><th>Next Due</th><th>By</th></tr></thead>
            <tbody>
              {logs.map(log => (
                <tr key={log._id}>
                  <td style={{ fontWeight: 600 }}>{log.vehicleId?.make} {log.vehicleId?.model}</td>
                  <td style={{ maxWidth: '250px' }}>{log.description}</td>
                  <td>₹{log.cost?.toFixed(2)}</td>
                  <td>{new Date(log.date).toLocaleDateString()}</td>
                  <td>{log.nextDueDate ? new Date(log.nextDueDate).toLocaleDateString() : '—'}</td>
                  <td>{log.completedBy?.name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
