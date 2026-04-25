import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Calendar, MapPin, Car, Shield, Clock, Star, ChevronRight, Zap, Users, Building2 } from 'lucide-react';

const stats = [
  { icon: Car, label: 'Vehicles Available', value: '50+' },
  { icon: Users, label: 'Happy Customers', value: '1,000+' },
  { icon: Building2, label: 'Branch Location', value: '1' },
  { icon: Star, label: 'Average Rating', value: '4.8' },
];

const steps = [
  { icon: Search, title: 'Choose Your Ride', desc: 'Browse our fleet and pick the perfect vehicle for your needs.' },
  { icon: Calendar, title: 'Book Instantly', desc: 'Select your dates, add-ons, and confirm your booking in minutes.' },
  { icon: Car, title: 'Hit the Road', desc: 'Pick up your vehicle and enjoy a seamless driving experience.' },
];

const testimonials = [
  { name: 'Aarav Patel', role: 'Business Traveler, Vijayawada', text: 'DriveEase made my corporate travel in Vijayawada so smooth. The booking is seamless and the cars are always spotless.', rating: 5 },
  { name: 'Priya Sharma', role: 'Weekend Explorer, Vijayawada', text: 'Rented a Mahindra Thar for a road trip to Araku Valley. Incredible experience from start to finish — the app is super easy!', rating: 5 },
  { name: 'Rohan Mehta', role: 'Family Vacation, Vijayawada', text: 'The Innova Crysta was perfect for our Amaravati trip. Clean, spacious, and the driver add-on was a lifesaver. Highly recommend!', rating: 4 },
];

const featuredVehicles = [
  { make: 'Tata', model: 'Nexon EV', type: 'Electric SUV', price: 3200, image: '⚡' },
  { make: 'BMW', model: '7 Series', type: 'Luxury Sedan', price: 18000, image: '🏎️' },
  { make: 'Mahindra', model: 'Thar', type: 'Off-Road SUV', price: 4500, image: '🚙' },
  { make: 'Mercedes-Benz', model: 'E-Class', type: 'Premium Luxury', price: 12000, image: '✨' },
];

export default function LandingPage() {
  const [location, setLocation] = useState('');
  const [pickup, setPickup] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set('city', location);
    navigate(`/vehicles?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        minHeight: '92vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        padding: '2rem 0'
      }}>
        {/* Gradient orbs */}
        <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(249,115,22,0.08), transparent)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-20%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(59,130,246,0.06), transparent)', borderRadius: '50%' }} />

        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.2)',
              borderRadius: 'var(--radius-full)', padding: '0.375rem 1rem',
              fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-orange-400)',
              marginBottom: '1.5rem'
            }}>
              <Zap size={14} /> Smart Rental Platform
            </div>

            <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.5rem', letterSpacing: '-0.03em' }}>
              Drive Your Way,
              <br />
              <span style={{ background: 'linear-gradient(135deg, var(--color-orange-400), var(--color-orange-600))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Any Day
              </span>
            </h1>

            <p style={{ fontSize: '1.125rem', color: 'var(--color-gray-400)', maxWidth: '600px', margin: '0 auto 2.5rem', lineHeight: 1.7 }}>
              Premium vehicles at competitive prices. Book in 60 seconds, earn loyalty points, and enjoy a seamless rental experience in Vijayawada.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            onSubmit={handleSearch}
            style={{
              display: 'flex', flexWrap: 'wrap', gap: '0.75rem',
              background: 'var(--color-navy-800)',
              border: '1px solid var(--color-navy-600)',
              borderRadius: 'var(--radius-2xl)',
              padding: '0.75rem',
              maxWidth: '800px',
              margin: '0 auto',
              alignItems: 'center'
            }}
          >
            <div style={{ flex: '1 1 180px', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 0.75rem' }}>
              <MapPin size={18} color="var(--color-orange-400)" />
              <select
                className="input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{ border: 'none', background: 'transparent', padding: '0.5rem 0' }}
              >
                <option value="">Any Location</option>
                <option value="Vijayawada">Vijayawada</option>
              </select>
            </div>
            <div style={{ width: '1px', height: '30px', background: 'var(--color-navy-600)' }} className="search-divider" />
            <div style={{ flex: '1 1 150px', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 0.75rem' }}>
              <Calendar size={18} color="var(--color-orange-400)" />
              <input type="date" className="input" value={pickup} onChange={(e) => setPickup(e.target.value)}
                style={{ border: 'none', background: 'transparent', padding: '0.5rem 0' }} placeholder="Pickup Date" />
            </div>
            <div style={{ width: '1px', height: '30px', background: 'var(--color-navy-600)' }} className="search-divider" />
            <div style={{ flex: '1 1 150px', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 0.75rem' }}>
              <Calendar size={18} color="var(--color-orange-400)" />
              <input type="date" className="input" value={returnDate} onChange={(e) => setReturnDate(e.target.value)}
                style={{ border: 'none', background: 'transparent', padding: '0.5rem 0' }} placeholder="Return Date" />
            </div>
            <button type="submit" className="btn-primary" style={{ padding: '0.875rem 2rem', borderRadius: 'var(--radius-xl)' }}>
              <Search size={18} /> Search
            </button>
          </motion.form>
        </div>
      </section>

      {/* Stats Bar */}
      <section style={{ padding: '3rem 0', borderTop: '1px solid var(--color-navy-800)', borderBottom: '1px solid var(--color-navy-800)' }}>
        <div className="container">
          <div className="grid-4">
            {stats.map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                style={{ textAlign: 'center' }}>
                <stat.icon size={28} color="var(--color-orange-400)" style={{ margin: '0 auto 0.75rem' }} />
                <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.25rem' }}>{stat.value}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-gray-400)' }}>{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Vehicles */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ marginBottom: '0.75rem' }}>Featured <span style={{ color: 'var(--color-orange-400)' }}>Vehicles</span></h2>
            <p style={{ color: 'var(--color-gray-400)', maxWidth: '500px', margin: '0 auto' }}>
              Hand-picked premium vehicles ready for your next adventure
            </p>
          </div>
          <div className="grid-4">
            {featuredVehicles.map((v, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="card"
                style={{ cursor: 'pointer', textAlign: 'center' }}
                onClick={() => navigate('/vehicles')}>
                <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>{v.image}</div>
                <h4 style={{ marginBottom: '0.25rem' }}>{v.make} {v.model}</h4>
                <p style={{ color: 'var(--color-gray-400)', fontSize: '0.8rem', marginBottom: '1rem' }}>{v.type}</p>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '0.25rem' }}>
                  <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-orange-400)' }}>₹{v.price}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-gray-500)' }}>/day</span>
                </div>
              </motion.div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/vehicles" className="btn-primary" style={{ padding: '0.875rem 2rem' }}>
              View All Vehicles <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '5rem 0', background: 'var(--color-navy-900)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ marginBottom: '0.75rem' }}>How It <span style={{ color: 'var(--color-orange-400)' }}>Works</span></h2>
            <p style={{ color: 'var(--color-gray-400)' }}>Three simple steps to get on the road</p>
          </div>
          <div className="grid-3">
            {steps.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }} viewport={{ once: true }}
                style={{ textAlign: 'center', padding: '2rem' }}>
                <div style={{
                  width: '64px', height: '64px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(249,115,22,0.05))',
                  border: '1px solid rgba(249,115,22,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 1.25rem'
                }}>
                  <step.icon size={26} color="var(--color-orange-400)" />
                </div>
                <div style={{
                  fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-orange-400)',
                  marginBottom: '0.5rem', letterSpacing: '0.1em'
                }}>STEP {i + 1}</div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>{step.title}</h3>
                <p style={{ color: 'var(--color-gray-400)', fontSize: '0.9rem', lineHeight: 1.7 }}>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ marginBottom: '0.75rem' }}>What Our <span style={{ color: 'var(--color-orange-400)' }}>Customers</span> Say</h2>
          </div>
          <div className="grid-3">
            {testimonials.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="card">
                <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem' }}>
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={16} fill="var(--color-orange-400)" color="var(--color-orange-400)" />
                  ))}
                </div>
                <p style={{ color: 'var(--color-gray-300)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: '1.25rem' }}>"{t.text}"</p>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-gray-500)' }}>{t.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            style={{
              background: 'linear-gradient(135deg, var(--color-navy-700), var(--color-navy-800))',
              border: '1px solid var(--color-navy-600)',
              borderRadius: 'var(--radius-2xl)',
              padding: '4rem 2rem',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden'
            }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, var(--color-orange-500), var(--color-orange-300), var(--color-orange-500))' }} />
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Ready to Hit the Road?</h2>
            <p style={{ color: 'var(--color-gray-400)', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
              Join thousands of happy drivers. Sign up today and get 10% off your first booking with code <strong style={{ color: 'var(--color-orange-400)' }}>WELCOME10</strong>
            </p>
            <Link to="/register" className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1rem' }}>
              Get Started Free <ChevronRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
