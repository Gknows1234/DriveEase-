import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Download, X as CancelIcon } from 'lucide-react';
import { bookingAPI } from '../../services/api';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  pending: 'warning', confirmed: 'info', active: 'success', completed: 'success', cancelled: 'error'
};

export default function MyBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<any>({});

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (filter) params.status = filter;
      const res = await bookingAPI.getBookings(params);
      setBookings(res.data.data.bookings);
      setMeta(res.data.meta);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, [page, filter]);

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingAPI.cancelBooking(id);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const generateInvoice = (booking: any) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('DriveEase Invoice', 20, 25);
    doc.setFontSize(10);
    doc.text(`Booking #${booking._id.slice(-8).toUpperCase()}`, 20, 35);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 42);
    doc.line(20, 48, 190, 48);
    doc.setFontSize(12);
    doc.text('Vehicle:', 20, 58);
    doc.text(`${booking.vehicleId?.make} ${booking.vehicleId?.model}`, 80, 58);
    doc.text('Pickup:', 20, 68);
    doc.text(new Date(booking.startDate).toLocaleDateString(), 80, 68);
    doc.text('Return:', 20, 78);
    doc.text(new Date(booking.endDate).toLocaleDateString(), 80, 78);
    doc.text('Status:', 20, 88);
    doc.text(booking.status.toUpperCase(), 80, 88);
    doc.line(20, 95, 190, 95);
    let y = 105;
    if (booking.addOns?.length) {
      doc.text('Add-ons:', 20, y);
      booking.addOns.forEach((a: any) => { y += 8; doc.text(`  ${a.name}: ₹${a.price?.toFixed(2)}`, 20, y); });
      y += 10;
    }
    if (booking.discountAmount > 0) { doc.text(`Discount: -₹${booking.discountAmount.toFixed(2)}`, 20, y); y += 10; }
    doc.setFontSize(14);
    doc.text(`Total: ₹${booking.totalPrice.toFixed(2)}`, 20, y + 5);
    doc.save(`DriveEase_Invoice_${booking._id.slice(-8)}.pdf`);
    toast.success('Invoice downloaded!');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem' }}>My <span style={{ color: 'var(--color-orange-400)' }}>Bookings</span></h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['', 'confirmed', 'active', 'completed', 'cancelled'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={filter === s ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '0.375rem 0.875rem', fontSize: '0.8rem' }}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '100px', borderRadius: 'var(--radius-xl)' }} />)}
        </div>
      ) : bookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem' }} className="card">
          <Calendar size={48} color="var(--color-gray-600)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>No Bookings Found</h3>
          <p style={{ color: 'var(--color-gray-400)', marginBottom: '1.5rem' }}>Start your journey today!</p>
          <Link to="/vehicles" className="btn-primary">Browse Vehicles</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {bookings.map((b, i) => (
            <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-lg)', background: 'var(--color-navy-900)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🚗</div>
                <div>
                  <Link to={`/my-bookings/${b._id}`} style={{ fontWeight: 600, fontSize: '1rem', color: 'inherit' }}>
                    {b.vehicleId?.make} {b.vehicleId?.model}
                  </Link>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-gray-400)' }}>
                    {new Date(b.startDate).toLocaleDateString()} — {new Date(b.endDate).toLocaleDateString()}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.375rem' }}>
                    <span className={`badge badge-${statusColors[b.status]}`}>{b.status}</span>
                    {b.branchId && <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>{b.branchId.name}</span>}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-orange-400)' }}>₹{b.totalPrice?.toFixed(2)}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-ghost" onClick={() => generateInvoice(b)} title="Download Invoice" style={{ padding: '0.5rem' }}>
                    <Download size={16} />
                  </button>
                  {['pending', 'confirmed'].includes(b.status) && (
                    <button className="btn-ghost" onClick={() => handleCancel(b._id)} title="Cancel" style={{ padding: '0.5rem', color: 'var(--color-error)' }}>
                      <CancelIcon size={16} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
