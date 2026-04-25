import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter, Star, Fuel, Users, Settings, Zap, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { vehicleAPI } from '../services/api';

const typeOptions = ['sedan', 'SUV', 'truck', 'van', 'luxury'];
const fuelOptions = ['petrol', 'diesel', 'electric', 'hybrid'];
const transmissionOptions = ['manual', 'automatic'];
const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function VehiclesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<any>({ total: 0, page: 1, pages: 1 });
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    type: searchParams.get('type') || '',
    fuelType: searchParams.get('fuelType') || '',
    transmission: searchParams.get('transmission') || '',
    city: searchParams.get('city') || '',
    sort: searchParams.get('sort') || 'newest',
    page: parseInt(searchParams.get('page') || '1'),
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    search: searchParams.get('search') || '',
  });

  useEffect(() => {
    fetchVehicles();
  }, [filters.page, filters.sort]);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const params: any = { page: filters.page, limit: 12, sort: filters.sort };
      if (filters.type) params.type = filters.type;
      if (filters.fuelType) params.fuelType = filters.fuelType;
      if (filters.transmission) params.transmission = filters.transmission;
      if (filters.city) params.city = filters.city;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.search) params.search = filters.search;

      const res = await vehicleAPI.getVehicles(params);
      setVehicles(res.data.data.vehicles);
      setMeta(res.data.meta);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const applyFilters = () => {
    setFilters({ ...filters, page: 1 });
    fetchVehicles();
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({ type: '', fuelType: '', transmission: '', city: '', sort: 'newest', page: 1, minPrice: '', maxPrice: '', search: '' });
    setTimeout(fetchVehicles, 0);
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Browse <span style={{ color: 'var(--color-orange-400)' }}>Vehicles</span></h1>
            <p style={{ color: 'var(--color-gray-400)', fontSize: '0.9rem' }}>{meta.total} vehicles found</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary">
              <Filter size={16} /> Filters
            </button>
            <select className="input" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value, page: 1 })}
              style={{ width: '180px' }}>
              {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '2rem' }}>
          {/* Filter Sidebar */}
          <motion.div
            initial={false}
            animate={{ width: showFilters ? '280px' : '0px', opacity: showFilters ? 1 : 0 }}
            style={{ overflow: 'hidden', flexShrink: 0 }}>
            <div className="card" style={{ position: 'sticky', top: '80px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem' }}>Filters</h3>
                <button onClick={clearFilters} style={{ fontSize: '0.75rem', color: 'var(--color-orange-400)', background: 'none', border: 'none', cursor: 'pointer' }}>Clear All</button>
              </div>

              {/* Search */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.5rem' }}>SEARCH</label>
                <input className="input" placeholder="Make or model..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
              </div>

              {/* City */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.5rem' }}>CITY</label>
                <select className="input" value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })}>
                  <option value="">All Cities</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="New Delhi">New Delhi</option>
                  <option value="Bangalore">Bangalore</option>
                </select>
              </div>

              {/* Type */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.5rem' }}>VEHICLE TYPE</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {typeOptions.map(t => (
                    <button key={t} onClick={() => setFilters({ ...filters, type: filters.type === t ? '' : t })}
                      style={{
                        padding: '0.375rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem',
                        fontWeight: 600, textTransform: 'capitalize', cursor: 'pointer',
                        background: filters.type === t ? 'var(--color-orange-500)' : 'var(--color-navy-700)',
                        color: filters.type === t ? 'white' : 'var(--color-gray-300)',
                        border: `1px solid ${filters.type === t ? 'var(--color-orange-500)' : 'var(--color-navy-600)'}`
                      }}>{t}</button>
                  ))}
                </div>
              </div>

              {/* Fuel */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.5rem' }}>FUEL TYPE</label>
                <select className="input" value={filters.fuelType} onChange={(e) => setFilters({ ...filters, fuelType: e.target.value })}>
                  <option value="">All</option>
                  {fuelOptions.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>

              {/* Transmission */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.5rem' }}>TRANSMISSION</label>
                <select className="input" value={filters.transmission} onChange={(e) => setFilters({ ...filters, transmission: e.target.value })}>
                  <option value="">All</option>
                  {transmissionOptions.map(t => <option key={t} value={t} style={{ textTransform: 'capitalize' }}>{t}</option>)}
                </select>
              </div>

              {/* Price Range */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.5rem' }}>PRICE RANGE (₹/DAY)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input className="input" placeholder="Min" type="number" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
                  <input className="input" placeholder="Max" type="number" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
                </div>
              </div>

              <button onClick={applyFilters} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Apply Filters</button>
            </div>
          </motion.div>

          {/* Vehicle Grid */}
          <div style={{ flex: 1 }}>
            {loading ? (
              <div className="grid-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="card">
                    <div className="skeleton" style={{ height: '160px', marginBottom: '1rem' }} />
                    <div className="skeleton" style={{ height: '20px', width: '70%', marginBottom: '0.5rem' }} />
                    <div className="skeleton" style={{ height: '16px', width: '50%', marginBottom: '1rem' }} />
                    <div className="skeleton" style={{ height: '32px' }} />
                  </div>
                ))}
              </div>
            ) : vehicles.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚗</div>
                <h3 style={{ marginBottom: '0.5rem' }}>No Vehicles Found</h3>
                <p style={{ color: 'var(--color-gray-400)', marginBottom: '1.5rem' }}>Try adjusting your filters</p>
                <button onClick={clearFilters} className="btn-secondary">Clear Filters</button>
              </div>
            ) : (
              <>
                <div className="grid-3">
                  {vehicles.map((v, i) => (
                    <motion.div key={v._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}>
                      <Link to={`/vehicles/${v._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
                          {/* Image */}
                          <div style={{
                            height: '180px', background: 'linear-gradient(135deg, var(--color-navy-700), var(--color-navy-900))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            position: 'relative'
                          }}>
                            {v.images?.[0] ? (
                              <img src={v.images[0]} alt={`${v.make} ${v.model}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <span style={{ fontSize: '3rem' }}>🚗</span>
                            )}
                            {/* Status badge */}
                            <span className={`badge badge-${v.status === 'available' ? 'success' : v.status === 'rented' ? 'warning' : 'error'}`}
                              style={{ position: 'absolute', top: '0.75rem', right: '0.75rem' }}>
                              {v.status}
                            </span>
                            {/* High demand badge */}
                            {v.isHighDemand && (
                              <span className="badge badge-orange" style={{ position: 'absolute', top: '0.75rem', left: '0.75rem' }}>
                                <Zap size={12} /> High Demand
                              </span>
                            )}
                          </div>
                          <div style={{ padding: '1.25rem' }}>
                            <h4 style={{ marginBottom: '0.25rem', fontSize: '1rem' }}>{v.make} {v.model}</h4>
                            <p style={{ color: 'var(--color-gray-400)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{v.year} · {v.type}</p>
                            {/* Specs row */}
                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>
                                <Users size={14} /> {v.seats} seats
                              </span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>
                                <Fuel size={14} /> {v.fuelType}
                              </span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>
                                <Settings size={14} /> {v.transmission}
                              </span>
                            </div>
                            {/* Price & Rating */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div>
                                <span style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--color-orange-400)' }}>₹{v.adjustedPrice || v.pricePerDay}</span>
                                <span style={{ fontSize: '0.8rem', color: 'var(--color-gray-500)' }}>/day</span>
                                {v.isWeekend && <div style={{ fontSize: '0.65rem', color: 'var(--color-gray-500)' }}>Weekend rate</div>}
                              </div>
                              {v.averageRating > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Star size={14} fill="var(--color-orange-400)" color="var(--color-orange-400)" />
                                  <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{v.averageRating}</span>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>({v.totalReviews})</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Pagination */}
                {meta.pages > 1 && (
                  <div className="pagination">
                    <button disabled={meta.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>
                      <ChevronLeft size={16} />
                    </button>
                    {Array.from({ length: meta.pages }).map((_, i) => (
                      <button key={i} className={meta.page === i + 1 ? 'active' : ''}
                        onClick={() => setFilters({ ...filters, page: i + 1 })}>{i + 1}</button>
                    ))}
                    <button disabled={meta.page >= meta.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
