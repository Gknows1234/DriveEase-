import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingAPI, damageAPI } from '../../services/api';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VehicleReturn() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [damageDesc, setDamageDesc] = useState('');
  const [depositDeducted, setDepositDeducted] = useState(0);
  const [hasDamage, setHasDamage] = useState(false);
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    bookingAPI.getBooking(bookingId!).then(res => {
      setBooking(res.data.data.booking);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [bookingId]);

  const handleReturn = async () => {
    if (hasDamage && !damageDesc.trim()) {
      toast.error('Please describe the damage before completing return');
      return;
    }
    setSubmitting(true);
    try {
      // 1. If damage reported — file a damage report first
      if (hasDamage) {
        const fd = new FormData();
        fd.append('bookingId', bookingId!);
        fd.append('vehicleId', booking.vehicleId?._id);
        fd.append('description', damageDesc);
        fd.append('depositDeducted', depositDeducted.toString());
        if (photos) {
          Array.from(photos).forEach(f => fd.append('photosBefore', f));
        }
        await damageAPI.createReport(fd);
        toast.success('Damage report filed ✅');
      }

      // 2. Complete the booking return
      await bookingAPI.updateStatus(bookingId!, {
        status: 'completed',
        returnNotes: notes || undefined,
      });

      toast.success('Vehicle returned successfully!');
      navigate('/staff/rentals');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to complete return');
    }
    setSubmitting(false);
  };

  if (loading) return <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-xl)' }} />;
  if (!booking) return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Booking not found</h2></div>;

  return (
    <div style={{ maxWidth: '600px' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
        Vehicle <span style={{ color: 'var(--color-orange-400)' }}>Return</span>
      </h1>
      <p style={{ color: 'var(--color-gray-400)', marginBottom: '2rem' }}>
        Booking #{booking._id.slice(-8).toUpperCase()}
      </p>

      {/* Vehicle card */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.25rem' }}>{booking.vehicleId?.make} {booking.vehicleId?.model}</h3>
        <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>Customer: {booking.customerId?.name}</p>
        <div style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
          Total: <strong style={{ color: 'var(--color-orange-400)' }}>₹{booking.totalPrice?.toFixed(2)}</strong>
        </div>
      </div>

      <div className="card">
        {/* Return Notes */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>
            Return Notes
          </label>
          <textarea className="input" rows={3} value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Fuel level, cleanliness, general condition..." style={{ resize: 'vertical' }} />
        </div>

        {/* Damage Toggle */}
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', cursor: 'pointer',
          padding: '0.75rem', borderRadius: 'var(--radius-lg)',
          background: hasDamage ? 'rgba(239,68,68,0.08)' : 'var(--color-navy-900)',
          border: `1px solid ${hasDamage ? 'rgba(239,68,68,0.4)' : 'var(--color-navy-700)'}`,
          transition: 'all 0.2s'
        }}>
          <input type="checkbox" checked={hasDamage} onChange={e => setHasDamage(e.target.checked)}
            style={{ width: '18px', height: '18px', accentColor: 'var(--color-error)' }} />
          <AlertTriangle size={18} color={hasDamage ? 'var(--color-error)' : 'var(--color-gray-500)'} />
          <span style={{ fontWeight: 600, color: hasDamage ? 'var(--color-error)' : 'inherit' }}>
            Report Damage
          </span>
          {hasDamage && (
            <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--color-error)' }}>
              Will be filed to Damage Reports
            </span>
          )}
        </label>

        {/* Damage details (shown when checked) */}
        {hasDamage && (
          <div style={{ marginBottom: '1.25rem', padding: '1rem', background: 'rgba(239,68,68,0.05)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-error)', display: 'block', marginBottom: '0.375rem' }}>
                Damage Description *
              </label>
              <textarea className="input" rows={3} value={damageDesc} onChange={e => setDamageDesc(e.target.value)}
                placeholder="Describe the damage in detail — location, type, severity..."
                style={{ resize: 'vertical', borderColor: 'var(--color-error)' }} />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>
                Deposit Deducted (₹)
              </label>
              <input className="input" type="number" min={0} placeholder="0"
                value={depositDeducted || ''} onChange={e => setDepositDeducted(Number(e.target.value))} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>
                📸 Photos (optional)
              </label>
              <input type="file" multiple accept="image/*" onChange={e => setPhotos(e.target.files)}
                style={{ fontSize: '0.85rem', color: 'var(--color-gray-300)' }} />
              {photos && photos.length > 0 && (
                <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginTop: '0.375rem' }}>
                  {photos.length} photo{photos.length > 1 ? 's' : ''} selected
                </div>
              )}
            </div>
          </div>
        )}

        {/* Summary of what will happen */}
        <div style={{ marginBottom: '1.25rem', fontSize: '0.8rem', color: 'var(--color-gray-500)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle size={14} color="var(--color-success)" />
            <span>Booking status → <strong>Completed</strong></span>
          </div>
          {hasDamage && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={14} color="var(--color-error)" />
              <span>Damage report will be <strong>filed & visible</strong> in Damage Reports</span>
            </div>
          )}
        </div>

        <button className="btn-primary" onClick={handleReturn} disabled={submitting}
          style={{ width: '100%', justifyContent: 'center', background: hasDamage ? 'var(--color-error)' : undefined }}>
          {submitting ? 'Processing...' : hasDamage ? '🚨 Complete Return & File Damage' : '✅ Complete Return'}
        </button>
      </div>
    </div>
  );
}
