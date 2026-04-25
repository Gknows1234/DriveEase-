import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Fuel, Users, Settings, MapPin, Calendar, Shield, Zap, ChevronRight } from 'lucide-react';
import { vehicleAPI, reviewAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';

export default function VehicleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [vehicle, setVehicle] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalEstimate, setTotalEstimate] = useState(0);

  useEffect(() => {
    fetchVehicle();
  }, [id]);

  const fetchVehicle = async () => {
    try {
      const res = await vehicleAPI.getVehicle(id!);
      setVehicle(res.data.data.vehicle);
      const revRes = await reviewAPI.getVehicleReviews(id!, { limit: 5 });
      setReviews(revRes.data.data.reviews);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (startDate && endDate && vehicle) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      if (days > 0) {
        setTotalEstimate(days * (vehicle.adjustedPrice || vehicle.pricePerDay));
      }
    }
  }, [startDate, endDate, vehicle]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 0' }}>
        <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-xl)', marginBottom: '2rem' }} />
        <div className="skeleton" style={{ height: '30px', width: '50%', marginBottom: '1rem' }} />
        <div className="skeleton" style={{ height: '20px', width: '30%' }} />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Vehicle Not Found</h2>
        <Link to="/vehicles" className="btn-primary" style={{ marginTop: '1rem' }}>Browse Vehicles</Link>
      </div>
    );
  }

  const specs = [
    { icon: Calendar, label: 'Year', value: vehicle.year },
    { icon: Users, label: 'Seats', value: vehicle.seats },
    { icon: Fuel, label: 'Fuel', value: vehicle.fuelType },
    { icon: Settings, label: 'Transmission', value: vehicle.transmission },
    { icon: MapPin, label: 'Branch', value: vehicle.branchId?.name },
    { icon: Shield, label: 'Mileage', value: `${vehicle.mileage?.toLocaleString('en-IN')} km` },
  ];

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: 'var(--color-gray-400)' }}>
          <Link to="/vehicles" style={{ color: 'var(--color-gray-400)' }}>Vehicles</Link>
          <ChevronRight size={14} />
          <span style={{ color: 'var(--color-gray-200)' }}>{vehicle.make} {vehicle.model}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
          {/* Left: Images + Info */}
          <div>
            {/* Image Gallery */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{
                height: '400px', borderRadius: 'var(--radius-xl)',
                background: 'linear-gradient(135deg, var(--color-navy-800), var(--color-navy-700))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '2rem', overflow: 'hidden', position: 'relative', border: '1px solid var(--color-navy-600)'
              }}>
              {vehicle.images?.[0] ? (
                <img src={vehicle.images[0]} alt={`${vehicle.make} ${vehicle.model}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ fontSize: '6rem' }}>🚗</div>
              )}
              {vehicle.isHighDemand && (
                <span className="badge badge-orange" style={{ position: 'absolute', top: '1rem', left: '1rem', fontSize: '0.8rem', padding: '0.375rem 0.875rem' }}>
                  <Zap size={14} /> High Demand
                </span>
              )}
            </motion.div>

            {/* Vehicle Name & Type */}
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{vehicle.make} {vehicle.model}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{vehicle.type}</span>
              <span className={`badge badge-${vehicle.status === 'available' ? 'success' : 'warning'}`}>{vehicle.status}</span>
              {vehicle.averageRating > 0 && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem' }}>
                  <Star size={16} fill="var(--color-orange-400)" color="var(--color-orange-400)" />
                  {vehicle.averageRating} ({vehicle.totalReviews} reviews)
                </span>
              )}
            </div>

            {/* Description */}
            <p style={{ color: 'var(--color-gray-300)', lineHeight: 1.8, marginBottom: '2rem' }}>{vehicle.description}</p>

            {/* Specs Grid */}
            <h3 style={{ marginBottom: '1rem' }}>Specifications</h3>
            <div className="grid-3" style={{ marginBottom: '2rem' }}>
              {specs.map((s, i) => (
                <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem' }}>
                  <s.icon size={20} color="var(--color-orange-400)" />
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-gray-500)', textTransform: 'uppercase' }}>{s.label}</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', textTransform: 'capitalize' }}>{s.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Features */}
            {vehicle.features?.length > 0 && (
              <>
                <h3 style={{ marginBottom: '1rem' }}>Features</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
                  {vehicle.features.map((f: string, i: number) => (
                    <span key={i} className="badge badge-info">{f}</span>
                  ))}
                </div>
              </>
            )}

            {/* Reviews */}
            <h3 style={{ marginBottom: '1rem' }}>Customer Reviews ({vehicle.totalReviews})</h3>
            {reviews.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {reviews.map((r) => (
                  <div key={r._id} className="card" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 600 }}>{r.customerId?.name}</span>
                      <div style={{ display: 'flex', gap: '0.125rem' }}>
                        {Array.from({ length: r.rating }).map((_, j) => (
                          <Star key={j} size={14} fill="var(--color-orange-400)" color="var(--color-orange-400)" />
                        ))}
                      </div>
                    </div>
                    <p style={{ color: 'var(--color-gray-300)', fontSize: '0.9rem' }}>{r.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--color-gray-500)' }}>No reviews yet.</p>
            )}
          </div>

          {/* Right: Pricing Calculator & Book */}
          <div>
            <div className="card" style={{ position: 'sticky', top: '80px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-orange-400)' }}>₹{vehicle.adjustedPrice || vehicle.pricePerDay}</span>
                <span style={{ color: 'var(--color-gray-500)' }}>/day</span>
              </div>
              {vehicle.isWeekend && <div className="badge badge-orange" style={{ marginBottom: '0.75rem' }}>Weekend Rate (+15%)</div>}
              {vehicle.isHighDemand && <div className="badge badge-error" style={{ marginBottom: '0.75rem' }}>High Demand (+20%)</div>}

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>PICKUP DATE</label>
                <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]} />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>RETURN DATE</label>
                <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || new Date().toISOString().split('T')[0]} />
              </div>

              {totalEstimate > 0 && (
                <div style={{
                  background: 'var(--color-navy-900)', borderRadius: 'var(--radius-lg)',
                  padding: '1rem', marginBottom: '1.5rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--color-gray-400)' }}>Estimated Total</span>
                    <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--color-orange-400)' }}>₹{totalEstimate.toFixed(2)}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>Add-ons and promo codes can be applied during checkout</div>
                </div>
              )}

              <button
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.875rem', fontSize: '1rem' }}
                disabled={vehicle.status !== 'available'}
                onClick={() => {
                  if (!isAuthenticated) { navigate('/login'); return; }
                  navigate(`/book/${vehicle._id}?startDate=${startDate}&endDate=${endDate}`);
                }}
              >
                {vehicle.status === 'available' ? 'Book Now' : 'Currently Unavailable'}
              </button>

              {/* Branch info */}
              {vehicle.branchId && (
                <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--color-navy-900)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)', marginBottom: '0.5rem' }}>PICKUP LOCATION</div>
                  <div style={{ fontWeight: 600 }}>{vehicle.branchId.name}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-gray-400)' }}>{vehicle.branchId.address}, {vehicle.branchId.city}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .container > div:last-child { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
