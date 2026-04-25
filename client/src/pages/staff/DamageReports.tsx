import { useState, useEffect } from 'react';
import { bookingAPI, damageAPI } from '../../services/api';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Camera, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DamageReports() {
  const [activeTab, setActiveTab] = useState<'list' | 'new'>('list');
  const [reports, setReports] = useState<any[]>([]);
  const [activeRentals, setActiveRentals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    bookingId: '',
    vehicleId: '',
    description: '',
    depositDeducted: 0,
  });
  const [photos, setPhotos] = useState<FileList | null>(null);

  useEffect(() => {
    Promise.all([
      damageAPI.getReports(),
      bookingAPI.getBookings({ status: 'active', limit: 50 })
    ]).then(([dRes, bRes]) => {
      setReports(dRes.data.data.reports || []);
      setActiveRentals(bRes.data.data.bookings || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleBookingSelect = (bookingId: string) => {
    const b = activeRentals.find(r => r._id === bookingId);
    setForm(f => ({ ...f, bookingId, vehicleId: b?.vehicleId?._id || '' }));
  };

  const handleSubmit = async () => {
    if (!form.bookingId || !form.description.trim()) {
      toast.error('Please select a booking and describe the damage');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('bookingId', form.bookingId);
      fd.append('vehicleId', form.vehicleId);
      fd.append('description', form.description);
      fd.append('depositDeducted', form.depositDeducted.toString());
      if (photos) {
        Array.from(photos).forEach(f => fd.append('photosBefore', f));
      }
      const res = await damageAPI.createReport(fd);
      toast.success('Damage report filed successfully');
      setReports(prev => [res.data.data.report, ...prev]);
      setForm({ bookingId: '', vehicleId: '', description: '', depositDeducted: 0 });
      setPhotos(null);
      setActiveTab('list');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    }
    setSubmitting(false);
  };

  const handleResolve = async (reportId: string) => {
    try {
      await damageAPI.resolveReport(reportId);
      setReports(prev => prev.map(r => r._id === reportId ? { ...r, resolvedAt: new Date() } : r));
      toast.success('Report marked as resolved');
    } catch {
      toast.error('Failed to resolve report');
    }
  };

  if (loading) return <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-xl)' }} />;

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={22} color="var(--color-error)" /> Damage Reports
          </h1>
          <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>{reports.length} report{reports.length !== 1 ? 's' : ''} total</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(['list', 'new'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
              {tab === 'list' ? '📋 All Reports' : '➕ File Report'}
            </button>
          ))}
        </div>
      </div>

      {/* ── File New Report ── */}
      {activeTab === 'new' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>File a Damage Report</h3>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>
              Active Rental *
            </label>
            <select className="input" value={form.bookingId} onChange={e => handleBookingSelect(e.target.value)}>
              <option value="">Select an active rental...</option>
              {activeRentals.map(b => (
                <option key={b._id} value={b._id}>
                  {b.vehicleId?.make} {b.vehicleId?.model} — {b.customerId?.name} ({b._id.slice(-6).toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>
              <FileText size={14} style={{ display: 'inline', marginRight: 4 }} />
              Damage Description *
            </label>
            <textarea className="input" rows={4} placeholder="Describe the damage in detail — location, type, severity..."
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              style={{ resize: 'vertical' }} />
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>
              Deposit Deducted (₹)
            </label>
            <input className="input" type="number" placeholder="0" min={0}
              value={form.depositDeducted || ''} onChange={e => setForm(f => ({ ...f, depositDeducted: Number(e.target.value) }))} />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>
              <Camera size={14} style={{ display: 'inline', marginRight: 4 }} />
              Photos (optional)
            </label>
            <input type="file" multiple accept="image/*"
              onChange={e => setPhotos(e.target.files)}
              style={{ fontSize: '0.85rem', color: 'var(--color-gray-300)' }} />
            {photos && photos.length > 0 && (
              <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginTop: '0.375rem' }}>
                {photos.length} photo{photos.length > 1 ? 's' : ''} selected
              </div>
            )}
          </div>

          <button className="btn-primary" onClick={handleSubmit} disabled={submitting}
            style={{ width: '100%', justifyContent: 'center' }}>
            {submitting ? 'Filing Report...' : '🚨 File Damage Report'}
          </button>
        </motion.div>
      )}

      {/* ── Reports List ── */}
      {activeTab === 'list' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reports.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <CheckCircle size={40} color="var(--color-success)" style={{ margin: '0 auto 1rem' }} />
              <h3>No Damage Reports</h3>
              <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>All vehicles are in good condition.</p>
            </div>
          ) : (
            reports.map((r, i) => (
              <motion.div key={r._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="card" style={{ borderLeft: `4px solid ${r.resolvedAt ? 'var(--color-success)' : 'var(--color-error)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                      {r.vehicleId?.make} {r.vehicleId?.model} <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>({r.vehicleId?.year})</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-gray-400)', marginTop: 2 }}>
                      Customer: {r.bookingId?.customerId?.name || 'N/A'} · Booking #{r.bookingId?._id?.slice(-6).toUpperCase()}
                    </div>
                  </div>
                  <span className={`badge badge-${r.resolvedAt ? 'success' : 'error'}`}>
                    {r.resolvedAt ? '✅ Resolved' : '🔴 Open'}
                  </span>
                </div>

                <p style={{ color: 'var(--color-gray-300)', fontSize: '0.875rem', marginBottom: '0.75rem', lineHeight: 1.6 }}>
                  {r.description}
                </p>

                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--color-gray-500)', marginBottom: '1rem' }}>
                  <span>📅 {new Date(r.reportedAt).toLocaleDateString('en-IN')}</span>
                  {r.depositDeducted > 0 && <span>💰 Deposit deducted: ₹{r.depositDeducted}</span>}
                  {r.photosBefore?.length > 0 && <span>📸 {r.photosBefore.length} photo{r.photosBefore.length > 1 ? 's' : ''}</span>}
                </div>

                {r.photosBefore?.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    {r.photosBefore.map((img: string, idx: number) => (
                      <div key={idx} style={{ width: '80px', height: '60px', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--color-navy-700)', cursor: 'pointer' }}
                        onClick={() => window.open(img, '_blank')}>
                        <img src={img} alt="Damage" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ))}
                  </div>
                )}

                {!r.resolvedAt && (
                  <button className="btn-secondary" onClick={() => handleResolve(r._id)}
                    style={{ fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}>
                    Mark as Resolved
                  </button>
                )}
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
