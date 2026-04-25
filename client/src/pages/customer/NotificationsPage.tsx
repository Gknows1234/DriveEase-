import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { notificationAPI } from '../../services/api';
import { useNotificationStore } from '../../store/notificationStore';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { setUnreadCount } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await notificationAPI.getNotifications({ limit: 50 });
      setNotifications(res.data.data.notifications);
      setUnreadCount(res.data.data.unreadCount);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const markRead = async (id: string) => {
    await notificationAPI.markAsRead(id);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    setUnreadCount(notifications.filter(n => !n.isRead && n._id !== id).length);
  };

  const markAllRead = async () => {
    await notificationAPI.markAllAsRead();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
    toast.success('All marked as read');
  };

  const typeIcons: Record<string, string> = { booking: '📋', payment: '💳', reminder: '⏰', system: '📢' };

  return (
    <div style={{ maxWidth: '700px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem' }}>Notifications</h1>
        <button className="btn-ghost" onClick={markAllRead} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCheck size={16} /> Mark all read
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: '70px' }} />)}
        </div>
      ) : notifications.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
          <Bell size={48} color="var(--color-gray-600)" style={{ margin: '0 auto 1rem' }} />
          <h3>No Notifications</h3>
          <p style={{ color: 'var(--color-gray-400)' }}>You're all caught up!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {notifications.map((n, i) => (
            <motion.div key={n._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
              style={{
                display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem',
                background: n.isRead ? 'var(--color-navy-900)' : 'var(--color-navy-800)',
                borderRadius: 'var(--radius-lg)',
                borderLeft: `3px solid ${n.isRead ? 'transparent' : 'var(--color-orange-500)'}`,
                cursor: n.isRead ? 'default' : 'pointer'
              }}
              onClick={() => !n.isRead && markRead(n._id)}>
              <span style={{ fontSize: '1.5rem' }}>{typeIcons[n.type] || '📢'}</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '0.875rem', fontWeight: n.isRead ? 400 : 600 }}>{n.message}</p>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>{new Date(n.createdAt).toLocaleString()}</span>
              </div>
              {!n.isRead && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-orange-500)', flexShrink: 0 }} />}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
