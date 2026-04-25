import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingAPI } from '../../services/api';
import { Truck, ArrowRight } from 'lucide-react';

export default function ActiveRentals() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingAPI.getBookings({ status: 'active', limit: 50 }).then(res => {
      setBookings(res.data.data.bookings);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Active <span style={{ color: 'var(--color-orange-400)' }}>Rentals</span></h1>
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '90px' }} />)}
        </div>
      ) : bookings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
          <Truck size={48} color="var(--color-gray-600)" style={{ margin: '0 auto 1rem' }} />
          <h3>No Active Rentals</h3>
          <p style={{ color: 'var(--color-gray-400)' }}>All vehicles are available or in maintenance</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Customer</th>
                <th>Dates</th>
                <th>Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b._id}>
                  <td style={{ fontWeight: 600 }}>{b.vehicleId?.make} {b.vehicleId?.model}</td>
                  <td>{b.customerId?.name}<br/><span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>{b.customerId?.email}</span></td>
                  <td>{new Date(b.startDate).toLocaleDateString()} — {new Date(b.endDate).toLocaleDateString()}</td>
                  <td style={{ fontWeight: 600, color: 'var(--color-orange-400)' }}>₹{b.totalPrice?.toFixed(2)}</td>
                  <td>
                    <Link to={`/staff/return/${b._id}`} className="btn-primary" style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}>
                      Process Return <ArrowRight size={14} />
                    </Link>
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
