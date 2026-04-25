import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminAPI } from '../../services/api';
import { DollarSign } from 'lucide-react';

export default function BranchRevenue() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getBranchDashboard().then(res => {
      setData(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="skeleton" style={{ height: '400px' }} />;

  const chartData = (data?.weeklyRevenue || []).map((w: any) => ({
    name: `W${w._id.week}`,
    revenue: w.revenue
  }));

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Branch <span style={{ color: 'var(--color-orange-400)' }}>Revenue</span></h1>

      <div className="kpi-card" style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ background: 'rgba(249,115,22,0.2)', borderRadius: 'var(--radius-lg)', padding: '1rem' }}>
          <DollarSign size={28} color="var(--color-orange-400)" />
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-gray-400)' }}>Total Revenue</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-orange-400)' }}>₹{data?.totalRevenue?.toLocaleString() || 0}</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1.5rem' }}>Weekly Revenue (Last 3 Months)</h3>
        <div style={{ height: '350px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-navy-700)" />
              <XAxis dataKey="name" stroke="var(--color-gray-500)" />
              <YAxis stroke="var(--color-gray-500)" />
              <Tooltip contentStyle={{ background: 'var(--color-navy-800)', border: '1px solid var(--color-navy-600)', borderRadius: '8px', color: 'var(--color-gray-200)' }}
                formatter={(value: any) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="var(--color-orange-500)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
