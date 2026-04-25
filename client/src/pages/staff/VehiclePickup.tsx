import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingAPI } from '../../services/api';
import { Camera } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VehiclePickup() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [mileage, setMileage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    bookingAPI.getBooking(bookingId!).then(res => {
      setBooking(res.data.data.booking);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [bookingId]);

  const handlePickup = async () => {
    setSubmitting(true);
    try {
      await bookingAPI.updateStatus(bookingId!, { status: 'active', pickupNotes: `Mileage: ${mileage}. ${notes}` });
      toast.success('Vehicle picked up successfully!');
      navigate('/staff/rentals');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
    setSubmitting(false);
  };

  if (loading) return <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-xl)' }} />;
  if (!booking) return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Booking not found</h2></div>;

  return (
    <div style={{ maxWidth: '600px' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Vehicle <span style={{ color: 'var(--color-orange-400)' }}>Pickup</span></h1>
      <p style={{ color: 'var(--color-gray-400)', marginBottom: '2rem' }}>Booking #{booking._id.slice(-8).toUpperCase()}</p>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>{booking.vehicleId?.make} {booking.vehicleId?.model}</h3>
        <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>Customer: {booking.customerId?.name} ({booking.customerId?.email})</p>
      </div>

      <div className="card">
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Current Mileage</label>
          <input type="number" className="input" value={mileage} onChange={(e) => setMileage(e.target.value)} placeholder="e.g. 12500" />
        </div>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Pickup Notes</label>
          <textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
            placeholder="Vehicle condition, scratches, fuel level..." style={{ resize: 'vertical' }} />
        </div>
        <button className="btn-primary" onClick={handlePickup} disabled={submitting || !mileage}
          style={{ width: '100%', justifyContent: 'center' }}>
          {submitting ? 'Processing...' : 'Confirm Pickup'}
        </button>
      </div>
    </div>
  );
}
