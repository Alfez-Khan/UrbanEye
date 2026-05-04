import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationsAPI } from '../services/api';
import toast from 'react-hot-toast';

const TYPE_ICONS = { submitted: 'check_circle', status: 'update', assigned: 'person_add', escalated: 'priority_high', resolved: 'task_alt' };
const TYPE_COLORS = { submitted: 'bg-emerald/10 text-emerald', status: 'bg-sky/10 text-sky', assigned: 'bg-violet/10 text-violet', escalated: 'bg-rose/10 text-rose', resolved: 'bg-emerald/10 text-emerald-light' };

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => { setLoading(true); try { const { data } = await notificationsAPI.list(); const list = data.results || data; setNotifications(Array.isArray(list) ? list : []); } catch { toast.error('Failed to load notifications'); } finally { setLoading(false); } };
  const loadUnreadCount = async () => { try { const { data } = await notificationsAPI.unreadCount(); setUnreadCount(data.unread || 0); } catch {} };

  useEffect(() => { loadNotifications(); loadUnreadCount(); const interval = setInterval(() => { loadNotifications(); loadUnreadCount(); }, 30000); return () => clearInterval(interval); }, []);

  const handleMarkRead = async (notificationId) => { try { await notificationsAPI.markRead(notificationId); setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)); setUnreadCount(prev => Math.max(0, prev - 1)); toast.success('Marked as read'); } catch { toast.error('Failed to mark as read'); } };
  const handleMarkAllRead = async () => { try { await notificationsAPI.markRead(); setNotifications(prev => prev.map(n => ({ ...n, is_read: true }))); setUnreadCount(0); toast.success('All marked as read'); } catch { toast.error('Failed'); } };
  const handleNotificationClick = (notification) => { if (!notification.is_read) handleMarkRead(notification.id); if (notification.complaint_id) navigate(`/complaints/${notification.complaint_id}`); };

  const filteredNotifications = filter ? notifications.filter(n => n.type === filter) : notifications;
  const types = ['submitted', 'status', 'assigned', 'escalated', 'resolved'];

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="flex items-center justify-between px-6 py-6 bg-aurora-dark/60 backdrop-blur-xl border-b border-glass-border">
        <div><h2 className="text-2xl font-bold text-txt-primary">Notifications</h2><p className="text-sm text-txt-muted">{unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}</p></div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="btn-emerald text-sm">
            <span className="material-symbols-outlined text-lg">done_all</span> Mark all as read
          </button>
        )}
      </header>
      <section className="px-6 py-4 border-b border-glass-border">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFilter('')} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${filter === '' ? 'bg-emerald text-white' : 'bg-white/5 text-txt-secondary hover:bg-white/10'}`}>All</button>
          {types.map((type) => (
            <button key={type} onClick={() => setFilter(type)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors capitalize ${filter === type ? 'bg-emerald text-white' : 'bg-white/5 text-txt-secondary hover:bg-white/10'}`}>{type}</button>
          ))}
        </div>
      </section>
      <section className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-16"><span className="material-symbols-outlined animate-spin text-3xl text-emerald">progress_activity</span></div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4"><span className="material-symbols-outlined text-4xl text-txt-muted">notifications_off</span></div>
            <p className="text-lg font-semibold text-txt-secondary mb-1">No notifications</p>
            <p className="text-sm text-txt-muted">{filter ? `No ${filter} notifications found` : 'You\'re all caught up!'}</p>
          </div>
        ) : (
          <div className="space-y-3 max-w-4xl">
            {filteredNotifications.map((notif) => (
              <div key={notif.id} onClick={() => handleNotificationClick(notif)} className={`glass-card cursor-pointer transition-all hover:bg-glass-card-hover ${notif.is_read ? 'opacity-50' : 'border-emerald/20'}`}>
                <div className="flex items-start gap-4">
                  <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${TYPE_COLORS[notif.type] || 'bg-white/5 text-txt-muted'}`}>
                    <span className="material-symbols-outlined text-lg">{TYPE_ICONS[notif.type] || 'notifications'}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <h3 className="font-semibold text-txt-primary text-sm">{notif.title}</h3>
                      {!notif.is_read && <span className="shrink-0 w-2 h-2 rounded-full bg-emerald"></span>}
                    </div>
                    <p className="text-sm text-txt-secondary mb-2">{notif.message}</p>
                    <div className="flex items-center gap-3 text-xs text-txt-muted">
                      <span className="capitalize">{notif.type}</span><span>•</span><span>{new Date(notif.created_at).toLocaleString()}</span>
                      {notif.complaint_id && <><span>•</span><span className="font-mono">ID: {notif.complaint_id}</span></>}
                    </div>
                  </div>
                  {!notif.is_read && (
                    <button onClick={(e) => { e.stopPropagation(); handleMarkRead(notif.id); }} className="shrink-0 p-2 text-txt-muted hover:text-emerald hover:bg-emerald/10 rounded-lg transition-colors" title="Mark as read">
                      <span className="material-symbols-outlined text-lg">done</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
