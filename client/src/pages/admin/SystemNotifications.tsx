import { useState, useEffect } from 'react';
import { notificationAPI, userAPI } from '../../services/api';
import { Send, Users } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SystemNotifications() {
  const [message, setMessage] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    notificationAPI.getNotifications({ limit: 20 }).then(res => setRecent(res.data.data.notifications)).catch(() => {});
  }, []);

  const handleBroadcast = async () => {
    if (!message.trim()) { toast.error('Enter a message'); return; }
    setLoading(true);
    try {
      await notificationAPI.broadcast({ message });
      toast.success('Notification broadcast sent!');
      setMessage('');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '700px' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>System <span style={{ color: 'var(--color-orange-400)' }}>Notifications</span></h1>

      {/* Broadcast Form */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Broadcast to All Users</h3>
        <textarea className="input" rows={3} value={message} onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your announcement here..." style={{ resize: 'vertical', marginBottom: '1rem' }} />
        <button className="btn-primary" onClick={handleBroadcast} disabled={loading}>
          <Send size={16} /> {loading ? 'Sending...' : 'Broadcast'}
        </button>
      </div>

      {/* Recent Notifications */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Recent Notifications</h3>
        {recent.length === 0 ? (
          <p style={{ color: 'var(--color-gray-400)' }}>No notifications yet</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {recent.map(n => (
              <div key={n._id} style={{ padding: '0.75rem', background: 'var(--color-navy-900)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '0.875rem' }}>{n.message}</p>
                  <span style={{ fontSize: '0.7rem', color: 'var(--color-gray-500)' }}>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <span className={`badge badge-${n.isRead ? 'success' : 'warning'}`}>{n.isRead ? 'Read' : 'Unread'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
