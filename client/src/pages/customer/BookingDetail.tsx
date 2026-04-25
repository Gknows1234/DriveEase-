import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingAPI, reviewAPI } from '../../services/api';
import { Star, MapPin, Calendar, Car, User, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BookingDetail() {
  const { id } = useParams();
  const [booking, setBooking] = useState<any>(null);
  const [payment, setPayment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [hoveredStar, setHoveredStar] = useState(0);

  useEffect(() => {
    bookingAPI.getBooking(id!).then(res => {
      setBooking(res.data.data.booking);
      setPayment(res.data.data.payment);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const submitReview = async () => {
    if (!review.comment.trim()) { toast.error('Please write a comment'); return; }
    setSubmittingReview(true);
    try {
      await reviewAPI.createReview({ bookingId: id, vehicleId: booking.vehicleId?._id, rating: review.rating, comment: review.comment });
      toast.success('Review submitted! Thank you 🙏');
      setReviewSubmitted(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
    setSubmittingReview(false);
  };

  if (loading) return <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-xl)' }} />;
  if (!booking) return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Booking not found</h2></div>;

  const tripLabels: any = { local: '🏙️ Local', outstation: '🛣️ Outstation', oneway: '↔️ One-Way' };
  const canReview = ['completed', 'confirmed'].includes(booking.status);

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Booking Details</h1>
          <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>
            #{booking._id.slice(-8).toUpperCase()}
          </p>
        </div>
        <span className={`badge badge-${booking.status === 'active' ? 'success' : booking.status === 'cancelled' ? 'error' : booking.status === 'completed' ? 'info' : 'warning'}`}
          style={{ fontSize: '0.9rem', padding: '0.375rem 1rem' }}>
          {booking.status.toUpperCase()}
        </span>
      </div>

      {/* Top Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: 'var(--color-orange-400)' }}>
            <Car size={16} /> <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)' }}>VEHICLE</span>
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{booking.vehicleId?.make} {booking.vehicleId?.model}</div>
          <div style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{booking.vehicleId?.year} · {booking.vehicleId?.type}</div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Calendar size={16} color="var(--color-orange-400)" /> <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)' }}>DATES</span>
          </div>
          <div style={{ fontWeight: 600 }}>
            {new Date(booking.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </div>
          <div style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>
            → {new Date(booking.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Trip & Add-ons */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: booking.driverRequired || booking.addOns?.length ? '1rem' : 0 }}>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-gray-500)', fontWeight: 600, marginBottom: '0.25rem' }}>TRIP TYPE</div>
            <div style={{ fontWeight: 600 }}>{tripLabels[booking.tripType] || '🏙️ Local'}</div>
          </div>
          {booking.driverRequired && (
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-gray-500)', fontWeight: 600, marginBottom: '0.25rem' }}>DRIVER</div>
              <div style={{ fontWeight: 600 }}>🧑‍✈️ Hired (₹{booking.driverCharge?.toFixed(0)})</div>
            </div>
          )}
          {booking.addOns?.length > 0 && (
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-gray-500)', fontWeight: 600, marginBottom: '0.25rem' }}>ADD-ONS</div>
              <div style={{ fontWeight: 600 }}>{booking.addOns.map((a: any) => a.name).join(', ')}</div>
            </div>
          )}
        </div>
      </div>

      {/* GST Payment Summary */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Shield size={16} color="var(--color-orange-400)" /> Payment Summary — GST Invoice
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {booking.addOns?.map((a: any) => (
            <div key={a.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--color-gray-400)' }}>+ {a.name}</span>
              <span>₹{a.price?.toFixed(2)}</span>
            </div>
          ))}
          {booking.discountAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--color-success)' }}>
              <span>Discount {booking.promoCode && `(${booking.promoCode})`}</span>
              <span>-₹{booking.discountAmount?.toFixed(2)}</span>
            </div>
          )}

          {/* GST Breakdown */}
          <div style={{ borderTop: '1px solid var(--color-navy-700)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-gray-400)', marginBottom: '0.4rem' }}>
              <span>Taxable Amount</span>
              <span>₹{(booking.baseAmount || booking.totalPrice)?.toFixed(2)}</span>
            </div>
            {booking.gstAmount > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-gray-500)', marginBottom: '0.3rem' }}>
                  <span>CGST @ 9%</span>
                  <span>₹{(booking.gstAmount / 2)?.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-gray-500)', marginBottom: '0.75rem' }}>
                  <span>SGST @ 9%</span>
                  <span>₹{(booking.gstAmount / 2)?.toFixed(2)}</span>
                </div>
              </>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', borderTop: '1px solid var(--color-navy-700)', paddingTop: '0.75rem' }}>
              <span>Total Paid (incl. GST)</span>
              <span style={{ color: 'var(--color-orange-400)' }}>₹{booking.totalPrice?.toFixed(2)}</span>
            </div>
            {payment && (
              <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginTop: '0.5rem' }}>
                Method: {payment.method?.toUpperCase()} · Status: {payment.status?.toUpperCase()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Branch Info */}
      {booking.branchId && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={16} color="var(--color-orange-400)" /> Pickup Location
          </h4>
          <div style={{ fontWeight: 600 }}>{booking.branchId.name}</div>
          <div style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>{booking.branchId.address}, {booking.branchId.city}</div>
          {booking.dropBranchId && booking.dropBranchId._id !== booking.branchId._id && (
            <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-navy-700)' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--color-gray-500)', marginBottom: '0.25rem' }}>DROP-OFF LOCATION</div>
              <div style={{ fontWeight: 600 }}>{booking.dropBranchId.name}</div>
              <div style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>{booking.dropBranchId.city}</div>
            </div>
          )}
        </div>
      )}

      {/* Review Form */}
      {canReview && !reviewSubmitted && (
        <div className="card">
          <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Star size={16} color="var(--color-orange-400)" /> Leave a Review
          </h4>
          <p style={{ color: 'var(--color-gray-500)', fontSize: '0.8rem', marginBottom: '1.25rem' }}>
            How was your experience with the {booking.vehicleId?.make} {booking.vehicleId?.model}?
          </p>

          {/* Star Rating */}
          <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.25rem' }}>
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n}
                onClick={() => setReview({ ...review, rating: n })}
                onMouseEnter={() => setHoveredStar(n)}
                onMouseLeave={() => setHoveredStar(0)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem', transition: 'transform 0.15s' }}
              >
                <Star
                  size={30}
                  fill={n <= (hoveredStar || review.rating) ? 'var(--color-orange-400)' : 'transparent'}
                  color="var(--color-orange-400)"
                  style={{ transform: n <= (hoveredStar || review.rating) ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.15s' }}
                />
              </button>
            ))}
            <span style={{ marginLeft: '0.5rem', alignSelf: 'center', fontSize: '0.85rem', color: 'var(--color-gray-400)' }}>
              {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][hoveredStar || review.rating]}
            </span>
          </div>

          <textarea className="input" rows={4}
            placeholder="Share your experience — was the car clean? Was pickup smooth? Would you recommend it?"
            value={review.comment}
            onChange={(e) => setReview({ ...review, comment: e.target.value })}
            style={{ marginBottom: '1rem', resize: 'vertical' }}
          />
          <button className="btn-primary" onClick={submitReview} disabled={submittingReview || !review.comment.trim()}>
            {submittingReview ? 'Submitting...' : '⭐ Submit Review'}
          </button>
        </div>
      )}

      {reviewSubmitted && (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🙏</div>
          <h4>Review Submitted!</h4>
          <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>Thank you for your feedback.</p>
        </div>
      )}
    </div>
  );
}
