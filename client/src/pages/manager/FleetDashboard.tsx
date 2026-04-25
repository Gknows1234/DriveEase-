import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { adminAPI } from '../../services/api';
import { Car, TrendingUp, Users, Wrench } from 'lucide-react';

const COLORS = ['#22c55e', '#eab308', '#ef4444'];

export default function FleetDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getBranchDashboard().then(res => {
      setData(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '120px' }} />)}</div>;
  if (!data) return <p>Failed to load dashboard</p>;

  const pieData = (data.vehiclesByStatus || []).map((v: any) => ({ name: v._id, value: v.count }));
  const totalVehicles = pieData.reduce((s: number, v: any) => s + v.value, 0);
  const utilization = totalVehicles > 0 ? ((pieData.find((v: any) => v.name === 'rented')?.value || 0) / totalVehicles * 100).toFixed(1) : '0';

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Fleet <span style={{ color: 'var(--color-orange-400)' }}>Dashboard</span></h1>

      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {[
          { icon: Car, label: 'Total Vehicles', value: totalVehicles, color: '#3b82f6' },
          { icon: TrendingUp, label: 'Utilization Rate', value: `${utilization}%`, color: '#22c55e' },
          { icon: Users, label: 'Active Bookings', value: data.activeBookings, color: '#f97316' },
          { icon: Wrench, label: 'Staff Members', value: data.staffCount, color: '#a855f7' },
        ].map((kpi, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="kpi-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', fontWeight: 600, marginBottom: '0.5rem' }}>{kpi.label}</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{kpi.value}</div>
              </div>
              <div style={{ background: `${kpi.color}20`, borderRadius: 'var(--radius-lg)', padding: '0.625rem' }}>
                <kpi.icon size={20} color={kpi.color} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Fleet by Status</h3>
          <div style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {pieData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--color-navy-800)', border: '1px solid var(--color-navy-600)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Branch Revenue</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-orange-400)', marginBottom: '0.5rem' }}>₹{data.totalRevenue?.toLocaleString()}</div>
          <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>Total revenue for this branch</p>
          {data.upcomingMaintenance?.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--color-gray-300)', marginBottom: '0.75rem' }}>Upcoming Maintenance</h4>
              {data.upcomingMaintenance.map((m: any) => (
                <div key={m._id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--color-navy-700)', fontSize: '0.85rem' }}>
                  <span style={{ fontWeight: 600 }}>{m.vehicleId?.make} {m.vehicleId?.model}</span>
                  <span style={{ color: 'var(--color-gray-500)', marginLeft: '0.5rem' }}>Due: {new Date(m.nextDueDate).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
