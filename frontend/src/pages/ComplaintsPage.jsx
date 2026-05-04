import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import toast from 'react-hot-toast';

const STATUS_BADGE = {
  pending: 'bg-amber/15 text-amber-light',
  in_progress: 'bg-sky/15 text-sky-light',
  resolved: 'bg-emerald/15 text-emerald-light',
  escalated: 'bg-rose/15 text-rose-light',
  closed: 'bg-aurora-surface/50 text-txt-muted',
};

const DUMMY_COMPLAINTS = [
  { id: 'demo-1', complaint_id: 'CFC-2026-001', title: 'Pothole on MG Road near High Court', category_name: 'Roads & Potholes', address: 'MG Road, Near High Court, Indore', status: 'in_progress', priority: 'high', upvote_count: 24, has_upvoted: false, created_at: '2026-03-13', _demo: true },
  { id: 'demo-2', complaint_id: 'CFC-2026-002', title: 'Street light not working — Sapna Sangeeta', category_name: 'Street Lighting', address: 'Sapna Sangeeta Square, Indore', status: 'pending', priority: 'medium', upvote_count: 8, has_upvoted: false, created_at: '2026-03-12', _demo: true },
  { id: 'demo-3', complaint_id: 'CFC-2026-003', title: 'Garbage overflow near Rajwada Square', category_name: 'Garbage & Sanitation', address: 'Rajwada Square, Indore', status: 'resolved', priority: 'urgent', upvote_count: 67, has_upvoted: true, created_at: '2026-03-11', _demo: true },
  { id: 'demo-4', complaint_id: 'CFC-2026-004', title: 'Broken water pipeline — Vijay Nagar', category_name: 'Water Supply', address: 'Scheme No. 54, Vijay Nagar', status: 'escalated', priority: 'high', upvote_count: 112, has_upvoted: false, created_at: '2026-03-10', _demo: true },
  { id: 'demo-5', complaint_id: 'CFC-2026-005', title: 'Open drainage cover on AB Road', category_name: 'Drainage Issue', address: 'AB Road, Near Treasure Island', status: 'in_progress', priority: 'medium', upvote_count: 15, has_upvoted: false, created_at: '2026-03-09', _demo: true },
  { id: 'demo-6', complaint_id: 'CFC-2026-006', title: 'Damaged park bench in Nehru Park', category_name: 'Parks & Gardens', address: 'Nehru Park, Palasia', status: 'pending', priority: 'low', upvote_count: 3, has_upvoted: false, created_at: '2026-03-08', _demo: true },
  { id: 'demo-7', complaint_id: 'CFC-2026-007', title: 'Traffic signal malfunction — Bhawarkuan', category_name: 'Traffic & Signals', address: 'Bhawarkuan Square, Indore', status: 'in_progress', priority: 'urgent', upvote_count: 45, has_upvoted: true, created_at: '2026-03-07', _demo: true },
  { id: 'demo-8', complaint_id: 'CFC-2026-008', title: 'Illegal encroachment blocking footpath', category_name: 'Encroachment', address: 'Chhoti Gwaltoli, Indore', status: 'pending', priority: 'medium', upvote_count: 19, has_upvoted: false, created_at: '2026-03-06', _demo: true },
];

function statusBadge(s) {
  return STATUS_BADGE[s] || 'bg-aurora-surface/50 text-txt-muted';
}

export default function ComplaintsPage() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState(DUMMY_COMPLAINTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, ordering: '-created_at' };
      if (search) params.search = search;
      if (status) params.status = status;
      if (priority) params.priority = priority;
      const { data } = await complaintsAPI.list(params);
      const list = data.results || data;
      if (Array.isArray(list)) setComplaints([...list, ...DUMMY_COMPLAINTS]);
      setTotalPages(data.count ? Math.ceil(data.count / 20) : 1);
    } catch { /* keep dummy data */ }
    setLoading(false);
  }, [page, search, status, priority]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleUpvote = async (e, id) => {
    e.stopPropagation();
    try {
      const { data } = await complaintsAPI.upvote(id);
      const cnt = data.upvote_count ?? data.count;
      const voted = data.has_upvoted ?? data.upvoted;
      setComplaints((prev) => prev.map((c) => c.id === id ? { ...c, upvote_count: cnt, has_upvoted: voted } : c));
    } catch { toast.error('Upvote failed'); }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <header className="bg-aurora-dark/60 backdrop-blur-xl border-b border-glass-border sticky top-0 z-40">
        <div className="px-6 lg:px-8 py-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-violet uppercase tracking-wide">Civic Platform</p>
              <h2 className="text-3xl lg:text-4xl font-bold text-txt-primary mt-1">
                City <span className="text-emerald">Issues</span>
              </h2>
              <p className="text-txt-muted mt-1 text-sm">Report and track urban problems in real-time</p>
            </div>
            <button onClick={() => navigate('/complaints/new')} className="btn-emerald whitespace-nowrap">
              <span className="material-symbols-outlined">add_circle</span>
              New Report
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
          {/* Filters */}
          <div className="glass-card flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[240px]">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-txt-muted z-10 pointer-events-none">search</span>
                <input
                  className="input-glass !pl-12"
                  placeholder="Search complaints..."
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
              </div>
            </div>

            <select
              className="input-glass px-4 py-3 w-auto"
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            >
              <option value="">All Status</option>
              <option value="pending">🟡 Pending</option>
              <option value="in_progress">🔵 In Progress</option>
              <option value="resolved">🟢 Resolved</option>
              <option value="escalated">🔴 Escalated</option>
              <option value="closed">⚪ Closed</option>
            </select>

            <select
              className="input-glass px-4 py-3 w-auto"
              value={priority}
              onChange={(e) => { setPriority(e.target.value); setPage(1); }}
            >
              <option value="">All Priority</option>
              <option value="urgent">⚡ Urgent</option>
              <option value="high">🔥 High</option>
              <option value="medium">➡️ Medium</option>
              <option value="low">❄️ Low</option>
            </select>

            <button onClick={fetch} className="btn-ghost">
              <span className="material-symbols-outlined">refresh</span>
            </button>
          </div>

          {/* Complaints Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <span className="material-symbols-outlined animate-spin text-5xl text-emerald mb-4 block">progress_activity</span>
                <p className="text-txt-muted font-medium">Loading complaints...</p>
              </div>
            </div>
          ) : complaints.length > 0 ? (
            <div className="grid gap-4">
              {complaints.map((c, idx) => (
                <div
                  key={c.id}
                  className="glass-card-hover cursor-pointer hover:-translate-y-0.5 group"
                  onClick={() => !c._demo && navigate(`/complaints/${c.id}`)}
                  style={{ animation: 'fadeUp 0.4s ease both', animationDelay: `${idx * 0.03}s` }}
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Priority Indicator */}
                      <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${c.priority === 'urgent' || c.priority === 'high' ? 'bg-rose' : c.priority === 'medium' ? 'bg-amber' : 'bg-emerald'}`} />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="text-xs font-bold text-emerald bg-emerald/10 px-3 py-1 rounded-full">{c.complaint_id}</span>
                          <span className={`badge ${statusBadge(c.status)}`}>
                            {c.status?.replace('_', ' ')}
                          </span>
                          {c.category_name && (
                            <span className="text-xs font-medium text-txt-muted bg-white/5 px-3 py-1 rounded-full">
                              {c.category_name}
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-txt-primary text-sm group-hover:text-emerald transition-colors line-clamp-2">
                          {c.title}
                        </h3>
                        <p className="text-xs text-txt-muted mt-2">
                          <span className="material-symbols-outlined text-[14px] align-text-bottom mr-1 inline">location_on</span>
                          {c.address?.slice(0, 50)}
                        </p>
                      </div>
                    </div>

                    {/* Upvote Button */}
                    <button
                      onClick={(e) => !c._demo && handleUpvote(e, c.id)}
                      className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all flex-shrink-0 ${
                        c.has_upvoted
                          ? 'bg-emerald/15 text-emerald-light font-bold'
                          : 'bg-white/5 text-txt-muted hover:bg-emerald/10 hover:text-emerald'
                      }`}
                    >
                      <span className="text-lg">▲</span>
                      <span className="text-xs font-bold">{c.upvote_count || 0}</span>
                    </button>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-txt-muted pt-3 border-t border-glass-border">
                    <span>Reported: {c.created_at?.slice(0, 10)}</span>
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${c.priority === 'urgent' || c.priority === 'high' ? 'bg-rose' : c.priority === 'medium' ? 'bg-amber' : 'bg-emerald'}`}></span>
                        <span className="capitalize font-medium">{c.priority}</span>
                      </span>
                      <span className="material-symbols-outlined text-[16px] text-txt-muted group-hover:text-emerald transition-colors">arrow_forward</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card text-center py-16">
              <span className="material-symbols-outlined text-5xl text-txt-muted/30 block mb-4">description</span>
              <p className="text-txt-secondary font-medium">No complaints found</p>
              <p className="text-txt-muted text-sm mt-2">Try adjusting your filters or create a new complaint</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="glass-card flex items-center justify-between mt-6">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="btn-ghost disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined">chevron_left</span>
                Previous
              </button>
              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${
                      p === page
                        ? 'bg-emerald text-white'
                        : 'bg-white/5 text-txt-secondary hover:bg-white/10'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="btn-ghost disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
