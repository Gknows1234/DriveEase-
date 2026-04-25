import { useState, useEffect } from 'react';
import { bookingAPI } from '../../services/api';
import { Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BookingManagement() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params: any = { limit: 50 };
      if (filter) params.status = filter;
      const res = await bookingAPI.getBookings(params);
      setBookings(res.data.data.bookings);
    } catch (err) { console.error(err); }
    setLoading(false);
  };
  useEffect(() => { fetchBookings(); }, [filter]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await bookingAPI.updateStatus(id, { status });
      toast.success(`Booking ${status}`);
      fetchBookings();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const statusColors: Record<string, string> = { pending: 'warning', confirmed: 'info', active: 'success', completed: 'success', cancelled: 'error' };

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Booking <span style={{ color: 'var(--color-orange-400)' }}>Management</span></h1>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {['', 'pending', 'confirmed', 'active', 'completed', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={filter === s ? 'btn-primary' : 'btn-secondary'} style={{ padding: '0.375rem 0.875rem', fontSize: '0.8rem' }}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? <div className="skeleton" style={{ height: '300px' }} /> : (
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Customer</th><th>Vehicle</th><th>Dates</th><th>Total</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b._id}>
                  <td>{b.customerId?.name}<br/><span style={{ fontSize: '0.7rem', color: 'var(--color-gray-500)' }}>{b.customerId?.email}</span></td>
                  <td style={{ fontWeight: 600 }}>{b.vehicleId?.make} {b.vehicleId?.model}</td>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(b.startDate).toLocaleDateString()} — {new Date(b.endDate).toLocaleDateString()}</td>
                  <td style={{ fontWeight: 600, color: 'var(--color-orange-400)' }}>₹{b.totalPrice?.toFixed(2)}</td>
                  <td><span className={`badge badge-${statusColors[b.status]}`}>{b.status}</span></td>
                  <td>
                    {b.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        <button onClick={() => updateStatus(b._id, 'confirmed')} className="btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}><Check size={14} /></button>
                        <button onClick={() => updateStatus(b._id, 'cancelled')} className="btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}><X size={14} /></button>
                      </div>
                    )}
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
