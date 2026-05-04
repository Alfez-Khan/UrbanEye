import { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

const STATUS_COLORS = { pending: '#f59e0b', in_progress: '#0ea5e9', resolved: '#10b981', escalated: '#f43f5e', closed: '#64748b' };
const DAY_OPTIONS = [7, 14, 30, 60];
const DUMMY_A_SUMMARY = { total: 1247, resolution_rate: 74.9, avg_resolution_hours: 36, escalated: 68 };
const DUMMY_A_TREND = [
  { date: '2026-02-12', count: 32 },{ date: '2026-02-13', count: 28 },{ date: '2026-02-14', count: 41 },
  { date: '2026-02-15', count: 35 },{ date: '2026-02-16', count: 22 },{ date: '2026-02-17', count: 19 },
  { date: '2026-02-18', count: 27 },{ date: '2026-02-19', count: 38 },{ date: '2026-02-20', count: 44 },
  { date: '2026-02-21', count: 31 },{ date: '2026-02-22', count: 25 },{ date: '2026-02-23', count: 36 },
  { date: '2026-02-24', count: 29 },{ date: '2026-02-25', count: 33 },{ date: '2026-02-26', count: 40 },
  { date: '2026-02-27', count: 37 },{ date: '2026-02-28', count: 18 },{ date: '2026-03-01', count: 24 },
  { date: '2026-03-02', count: 15 },{ date: '2026-03-03', count: 31 },{ date: '2026-03-04', count: 22 },
  { date: '2026-03-05', count: 28 },{ date: '2026-03-06', count: 19 },{ date: '2026-03-07', count: 35 },
  { date: '2026-03-08', count: 27 },{ date: '2026-03-09', count: 14 },{ date: '2026-03-10', count: 21 },
  { date: '2026-03-11', count: 33 },{ date: '2026-03-12', count: 26 },{ date: '2026-03-13', count: 29 },
];
const DUMMY_A_CATS = [
  { category__name: 'Roads & Potholes', count: 387 },{ category__name: 'Water Supply', count: 234 },
  { category__name: 'Garbage & Sanitation', count: 198 },{ category__name: 'Street Lighting', count: 156 },
  { category__name: 'Drainage Issue', count: 112 },{ category__name: 'Parks & Gardens', count: 89 },
  { category__name: 'Encroachment', count: 45 },{ category__name: 'Traffic & Signals', count: 26 },
];
const DUMMY_A_STATUS = [{ status: 'pending', count: 89 },{ status: 'in_progress', count: 156 },{ status: 'resolved', count: 934 },{ status: 'escalated', count: 68 }];
const DUMMY_A_DEPTS = [
  { department__name: 'Public Works', total: 387, resolved: 312, escalated: 18, resolution_rate: 81 },
  { department__name: 'Water Department', total: 234, resolved: 178, escalated: 14, resolution_rate: 76 },
  { department__name: 'Sanitation', total: 198, resolved: 145, escalated: 21, resolution_rate: 73 },
  { department__name: 'Electrical', total: 156, resolved: 134, escalated: 5, resolution_rate: 86 },
  { department__name: 'Drainage', total: 112, resolved: 72, escalated: 8, resolution_rate: 64 },
  { department__name: 'Horticulture', total: 89, resolved: 61, escalated: 2, resolution_rate: 69 },
];

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(DUMMY_A_SUMMARY);
  const [trend, setTrend] = useState(DUMMY_A_TREND);
  const [categories, setCategories] = useState(DUMMY_A_CATS);
  const [statusData, setStatusData] = useState(DUMMY_A_STATUS);
  const [departments, setDepartments] = useState(DUMMY_A_DEPTS);
  const [days, setDays] = useState(30);

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, catRes, statusRes, deptRes] = await Promise.all([analyticsAPI.summary(), analyticsAPI.categoryBreakdown(), analyticsAPI.statusBreakdown(), analyticsAPI.departmentBreakdown()]);
        const s = sumRes.data; if (s && typeof s === 'object' && typeof s.total === 'number' && s.total > 0) setSummary(s);
        if (Array.isArray(catRes.data) && catRes.data.length) setCategories(catRes.data);
        if (Array.isArray(statusRes.data) && statusRes.data.length) setStatusData(statusRes.data);
        if (Array.isArray(deptRes.data) && deptRes.data.length) setDepartments(deptRes.data);
      } catch {}
    }; load();
  }, []);

  useEffect(() => { analyticsAPI.trend({ days }).then(({ data }) => { if (Array.isArray(data) && data.length) setTrend(data); }).catch(() => {}); }, [days]);

  const stats = summary ? [
    { label: 'Total Complaints', value: summary.total, border: 'border-violet/40', color: 'text-violet-light', icon: 'description', iconBg: 'bg-violet/10' },
    { label: 'Resolution Rate', value: `${summary.resolution_rate || 0}%`, border: 'border-emerald/40', color: 'text-emerald-light', icon: 'check_circle', iconBg: 'bg-emerald/10' },
    { label: 'Avg Resolution Hours', value: `${summary.avg_resolution_hours || 0}h`, border: 'border-sky/40', color: 'text-sky-light', icon: 'schedule', iconBg: 'bg-sky/10' },
    { label: 'Escalated', value: summary.escalated || 0, border: 'border-rose/40', color: 'text-rose-light', icon: 'priority_high', iconBg: 'bg-rose/10' },
  ] : [];

  const maxCat = categories.length > 0 ? Math.max(...categories.map((c) => c.count)) : 1;

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      <header className="bg-aurora-dark/60 backdrop-blur-xl border-b border-glass-border p-6">
        <h2 className="text-2xl font-bold text-txt-primary">Analytics</h2>
        <p className="text-txt-muted text-sm">Insights & Performance</p>
      </header>
      <div className="p-6 space-y-6 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className={`glass-card border-l-2 ${s.border} flex justify-between items-start`}>
              <div><p className="text-sm text-txt-muted">{s.label}</p><p className="text-2xl font-bold text-txt-primary mt-1">{s.value}</p></div>
              <div className={`p-2 ${s.iconBg} rounded-xl`}><span className={`material-symbols-outlined ${s.color}`}>{s.icon}</span></div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {DAY_OPTIONS.map((d) => (
            <button key={d} onClick={() => setDays(d)} className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${days === d ? 'bg-emerald text-white' : 'bg-white/5 text-txt-secondary hover:bg-white/10'}`}>{d}d</button>
          ))}
        </div>
        <div className="glass-card">
          <h3 className="font-bold text-txt-primary mb-4">Complaint Volume Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={trend}>
              <defs><linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} /><stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} /></linearGradient></defs>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(d) => d?.slice(5)} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(148,163,184,0.12)', borderRadius: '12px', color: '#f1f5f9' }} />
              <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="url(#aGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card">
            <h3 className="font-bold text-txt-primary mb-6">By Category</h3>
            <div className="space-y-4">
              {categories.map((cat) => (
                <div key={cat.category__name || cat.name}>
                  <div className="flex justify-between text-xs font-medium text-txt-secondary mb-1"><span>{cat.category__name || cat.name}</span><span>{cat.count}</span></div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden"><div className="bg-gradient-to-r from-emerald to-violet h-full rounded-full" style={{ width: `${(cat.count / maxCat) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card flex flex-col items-center">
            <h3 className="font-bold text-txt-primary mb-6 self-start w-full">Status Split</h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart><Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={50} outerRadius={75}>{statusData.map((d, i) => <Cell key={i} fill={STATUS_COLORS[d.status] || '#64748b'} />)}</Pie><Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(148,163,184,0.12)', borderRadius: '12px', color: '#f1f5f9' }} /></PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 w-full max-w-xs mt-2">
              {statusData.map((d) => (
                <div key={d.status} className="flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[d.status] || '#64748b' }} /><span className="text-xs text-txt-secondary">{d.status?.replace('_', ' ')} ({d.count})</span></div>
              ))}
            </div>
          </div>
        </div>
        <div className="glass-card overflow-hidden !p-0">
          <div className="p-6 border-b border-glass-border"><h3 className="font-bold text-txt-primary">Department Performance</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr className="border-b border-glass-border text-txt-muted text-xs uppercase font-semibold tracking-wider"><th className="px-6 py-4">Department</th><th className="px-6 py-4 text-center">Total</th><th className="px-6 py-4 text-center">Resolved</th><th className="px-6 py-4 text-center">Escalated</th><th className="px-6 py-4">Resolution Rate</th></tr></thead>
              <tbody>
                {departments.map((d) => {
                  const rate = d.resolution_rate || 0;
                  const barC = rate >= 75 ? 'bg-emerald' : rate >= 50 ? 'bg-amber' : 'bg-rose';
                  const textC = rate >= 75 ? 'text-emerald' : rate >= 50 ? 'text-amber' : 'text-rose';
                  return (
                    <tr key={d.department__name || d.name} className="glass-table-row">
                      <td className="px-6 py-4 font-semibold text-txt-primary text-sm">{d.department__name || d.name}</td>
                      <td className="px-6 py-4 text-center text-sm text-txt-secondary">{d.total}</td>
                      <td className="px-6 py-4 text-center text-sm text-txt-secondary">{d.resolved}</td>
                      <td className="px-6 py-4 text-center text-sm text-rose font-medium">{d.escalated}</td>
                      <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="flex-1 bg-white/5 h-1.5 rounded-full overflow-hidden"><div className={`${barC} h-full`} style={{ width: `${rate}%` }} /></div><span className={`text-sm font-bold ${textC}`}>{rate}%</span></div></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
