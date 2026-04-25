import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminAPI } from '../../services/api';
import { DollarSign, Users, Car, CalendarDays, TrendingUp, Building2 } from 'lucide-react';

const COLORS = ['#f97316', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#ef4444'];

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(res => {
      setData(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>{[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: '120px' }} />)}</div>;
  if (!data) return <p>Failed to load data</p>;

  const kpis = [
    { icon: DollarSign, label: 'Total Revenue', value: `₹${data.totalRevenue?.toLocaleString('en-IN')}`, color: '#22c55e' },
    { icon: CalendarDays, label: 'Total Bookings', value: data.totalBookings, color: '#3b82f6' },
    { icon: Car, label: 'Fleet Size', value: data.totalVehicles, color: '#f97316' },
    { icon: Users, label: 'Registered Users', value: data.totalUsers, color: '#a855f7' },
    { icon: TrendingUp, label: 'Utilization', value: `${data.utilization?.toFixed(1)}%`, color: '#eab308' },
    { icon: Building2, label: 'Branches', value: data.totalBranches, color: '#ec4899' },
  ];

  const revenueData = (data.revenueTrend || []).map((r: any) => ({
    month: `${r._id.year}-${String(r._id.month).padStart(2, '0')}`,
    revenue: r.revenue
  }));

  const bookingDist = (data.bookingDistribution || []).map((b: any) => ({
    name: b._id, value: b.count
  }));

  const branchRev = (data.branchRevenue || []).map((b: any) => ({
    name: b.name, revenue: b.revenue
  }));

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>System <span style={{ color: 'var(--color-orange-400)' }}>Analytics</span></h1>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {kpis.map((kpi, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="kpi-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--color-gray-400)', fontWeight: 600, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{kpi.label}</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{kpi.value}</div>
              </div>
              <div style={{ background: `${kpi.color}20`, borderRadius: 'var(--radius-lg)', padding: '0.625rem', height: 'fit-content' }}>
                <kpi.icon size={20} color={kpi.color} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Revenue Trend */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Revenue Trend</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-navy-700)" />
                <XAxis dataKey="month" stroke="var(--color-gray-500)" />
                <YAxis stroke="var(--color-gray-500)" />
                <Tooltip contentStyle={{ background: 'var(--color-navy-800)', border: '1px solid var(--color-navy-600)', borderRadius: '8px', color: 'var(--color-gray-200)' }}
                  formatter={(v: any) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
                <Line type="monotone" dataKey="revenue" stroke="var(--color-orange-500)" strokeWidth={3} dot={{ fill: 'var(--color-orange-500)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Booking Distribution */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Booking Status</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={bookingDist} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}>
                  {bookingDist.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--color-navy-800)', border: '1px solid var(--color-navy-600)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Branch Revenue Chart */}
      <div className="card">
        <h3 style={{ marginBottom: '1.5rem' }}>Revenue by Branch</h3>
        <div style={{ height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={branchRev}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-navy-700)" />
              <XAxis dataKey="name" stroke="var(--color-gray-500)" />
              <YAxis stroke="var(--color-gray-500)" />
              <Tooltip contentStyle={{ background: 'var(--color-navy-800)', border: '1px solid var(--color-navy-600)', borderRadius: '8px', color: 'var(--color-gray-200)' }}
                formatter={(v: any) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="var(--color-orange-500)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
