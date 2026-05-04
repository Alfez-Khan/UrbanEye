import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI, complaintsAPI, authAPI } from '../services/api';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';

const STATUS_COLORS = { pending: '#f59e0b', in_progress: '#0ea5e9', resolved: '#10b981', escalated: '#f43f5e', closed: '#64748b' };

const STAT_META = [
  { key: 'total', label: 'Total', color: 'text-violet-light', border: 'border-violet/40' },
  { key: 'pending', label: 'Pending', color: 'text-amber-light', border: 'border-amber/40' },
  { key: 'in_progress', label: 'In Progress', color: 'text-sky-light', border: 'border-sky/40' },
  { key: 'resolved', label: 'Resolved', color: 'text-emerald-light', border: 'border-emerald/40' },
  { key: 'escalated', label: 'Escalated', color: 'text-rose-light', border: 'border-rose/40' },
  { key: 'resolution_rate', label: 'Res. Rate', color: 'text-violet-light', border: 'border-violet/40', suffix: '%' },
];

const DUMMY_SUMMARY = { total: 1247, pending: 89, in_progress: 156, resolved: 934, escalated: 68, resolution_rate: 74.9 };
const DUMMY_TREND = [
  { date: '2026-02-28', count: 18 }, { date: '2026-03-01', count: 24 }, { date: '2026-03-02', count: 15 },
  { date: '2026-03-03', count: 31 }, { date: '2026-03-04', count: 22 }, { date: '2026-03-05', count: 28 },
  { date: '2026-03-06', count: 19 }, { date: '2026-03-07', count: 35 }, { date: '2026-03-08', count: 27 },
  { date: '2026-03-09', count: 14 }, { date: '2026-03-10', count: 21 }, { date: '2026-03-11', count: 33 },
  { date: '2026-03-12', count: 26 }, { date: '2026-03-13', count: 29 },
];
const DUMMY_STATUS = [
  { status: 'pending', count: 89 }, { status: 'in_progress', count: 156 },
  { status: 'resolved', count: 934 }, { status: 'escalated', count: 68 },
];
const DUMMY_RECENT = [
  { id: 'demo-1', complaint_id: 'CFC-2026-001', title: 'Pothole on MG Road near High Court', status: 'in_progress', priority: 'high', created_at: '2026-03-13', _demo: true },
  { id: 'demo-2', complaint_id: 'CFC-2026-002', title: 'Street light not working — Sapna Sangeeta', status: 'pending', priority: 'medium', created_at: '2026-03-12', _demo: true },
  { id: 'demo-3', complaint_id: 'CFC-2026-003', title: 'Garbage overflow near Rajwada Square', status: 'resolved', priority: 'urgent', created_at: '2026-03-11', _demo: true },
  { id: 'demo-4', complaint_id: 'CFC-2026-004', title: 'Broken water pipeline — Vijay Nagar', status: 'escalated', priority: 'high', created_at: '2026-03-10', _demo: true },
  { id: 'demo-5', complaint_id: 'CFC-2026-005', title: 'Open drainage cover on AB Road', status: 'in_progress', priority: 'medium', created_at: '2026-03-09', _demo: true },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(DUMMY_SUMMARY);
  const [trend, setTrend] = useState(DUMMY_TREND);
  const [statusData, setStatusData] = useState(DUMMY_STATUS);
  const [recent, setRecent] = useState(DUMMY_RECENT);
  const [loading, setLoading] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, trendRes, statusRes, recentRes] = await Promise.all([
          analyticsAPI.summary(),
          analyticsAPI.trend({ days: 14 }),
          analyticsAPI.statusBreakdown(),
          complaintsAPI.list({ page_size: 5, ordering: '-created_at' }),
        ]);
        const s = sumRes.data;
        if (s && typeof s === 'object' && typeof s.total === 'number' && s.total > 0) setSummary(s);
        if (Array.isArray(trendRes.data) && trendRes.data.length) setTrend(trendRes.data);
        if (Array.isArray(statusRes.data) && statusRes.data.length) setStatusData(statusRes.data);
        const list = recentRes.data?.results || recentRes.data || [];
        if (Array.isArray(list) && list.length) setRecent([...list, ...DUMMY_RECENT]);
      } catch { /* keep dummy data */ }
    };
    load();
  }, []);

  useEffect(() => {
    if (user?.role !== 'admin') return;

    const fetchPendingCount = async () => {
      try {
        const { data } = await authAPI.getApprovalCount();
        setPendingCount(data.count || 0);
      } catch {
        // Silent fail
      }
    };

    fetchPendingCount();
  }, [user]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const statusBadge = (s) => {
    const map = {
      pending: 'bg-amber/15 text-amber-light',
      in_progress: 'bg-sky/15 text-sky-light',
      resolved: 'bg-emerald/15 text-emerald-light',
      escalated: 'bg-rose/15 text-rose-light',
      closed: 'bg-aurora-surface/50 text-txt-muted',
    };
    return map[s] || 'bg-aurora-surface/50 text-txt-muted';
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <header className="bg-aurora-dark/60 backdrop-blur-xl border-b border-glass-border sticky top-0 z-40">
        <div className="px-6 lg:px-8 py-6">
          <div className="flex items-end justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-medium text-emerald uppercase tracking-wide">Welcome back</p>
              <h1 className="text-3xl lg:text-4xl font-bold text-txt-primary mt-1">
                {greeting()}, <span className="text-emerald">{user?.first_name || user?.username}</span>
              </h1>
              <p className="text-txt-muted mt-2 text-sm">Track city issues and their resolutions in real-time</p>
            </div>
            <button onClick={() => navigate('/complaints/new')} className="btn-emerald whitespace-nowrap">
              <span className="material-symbols-outlined">add</span>
              Report Issue
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
          {/* Pending Approvals Banner */}
          {user?.role === 'admin' && pendingCount > 0 && (
            <div className="glass-card border-l-4 border-amber">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-amber/15 flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-amber text-xl">schedule</span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-amber-light">
                      {pendingCount} {pendingCount === 1 ? 'User' : 'Users'} Pending Approval
                    </h3>
                    <p className="text-sm text-txt-muted mt-0.5">Review and approve new officers and department heads</p>
                  </div>
                </div>
                <button onClick={() => navigate('/admin/approvals')} className="btn-emerald flex-shrink-0 text-sm">
                  Review Now <span className="material-symbols-outlined text-base">arrow_forward</span>
                </button>
              </div>
            </div>
          )}

          {/* Stat Cards */}
          {summary && (
            <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {STAT_META.map((s, i) => (
                <div
                  key={s.key}
                  className={`glass-card relative overflow-hidden border-l-2 ${s.border}`}
                  style={{ animation: 'fadeUp 0.4s ease both', animationDelay: `${i * 0.05}s` }}
                >
                  <p className={`text-xs font-semibold uppercase tracking-wider ${s.color}`}>{s.label}</p>
                  <h3 className="text-2xl font-bold text-txt-primary mt-2">
                    {summary[s.key] != null ? `${summary[s.key]}${s.suffix || ''}` : '—'}
                  </h3>
                </div>
              ))}
            </section>
          )}

          {/* Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-txt-primary">Complaint Trends</h3>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald/10 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald"></span>
                  <span className="text-xs font-medium text-txt-secondary">Last 14 Days</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={trend} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(d) => d?.slice(5)} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(148,163,184,0.12)', borderRadius: '12px', color: '#f1f5f9' }} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-card flex flex-col">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-txt-primary">Status Breakdown</h3>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={statusData} dataKey="count" nameKey="status" cx="45%" cy="50%" innerRadius={45} outerRadius={70}>
                    {statusData.map((d, i) => <Cell key={i} fill={STATUS_COLORS[d.status] || '#64748b'} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-4 border-t border-glass-border pt-4">
                {statusData.map((d) => (
                  <div key={d.status} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[d.status] || '#64748b' }} />
                      <span className="text-sm text-txt-secondary capitalize">{d.status?.replace('_', ' ')}</span>
                    </div>
                    <span className="text-sm font-bold text-txt-primary">{d.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Recent Complaints */}
          <section className="glass-card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-txt-primary">Recent Activity</h3>
              <button className="text-sm font-medium text-emerald hover:text-emerald-light transition-colors flex items-center gap-1" onClick={() => navigate('/complaints')}>
                View All <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>

            {recent.length > 0 ? (
              <div className="space-y-3">
                {recent.slice(0, 5).map((c, idx) => (
                  <div
                    key={c.id}
                    className={`p-4 rounded-xl border border-glass-border hover:border-emerald/30 hover:bg-white/[0.03] transition-all duration-200 cursor-pointer ${c._demo ? 'opacity-50' : ''}`}
                    onClick={() => !c._demo && navigate(`/complaints/${c.id}`)}
                    style={{ animation: 'slideInLeft 0.4s ease both', animationDelay: `${idx * 0.05}s` }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold text-emerald bg-emerald/10 px-2.5 py-1 rounded-full">{c.complaint_id}</span>
                          <span className={`badge ${statusBadge(c.status)}`}>
                            {c.status?.replace('_', ' ')}
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-txt-primary">{c.title}</h4>
                        <p className="text-xs text-txt-muted mt-1">Reported on {c.created_at?.slice(0, 10)}</p>
                      </div>
                      <div className="flex items-center">
                        <span className={`w-2 h-2 rounded-full ${c.priority === 'urgent' || c.priority === 'high' ? 'bg-rose' : c.priority === 'medium' ? 'bg-amber' : 'bg-emerald'}`}></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-txt-muted">
                <span className="material-symbols-outlined text-5xl opacity-30 block mb-4">description</span>
                <p className="text-sm">No complaints yet</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
