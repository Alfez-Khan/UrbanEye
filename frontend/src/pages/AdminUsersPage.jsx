import { useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/dateFormatter';

const ROLE_COLORS = { admin: 'bg-violet/15 text-violet-light', field_officer: 'bg-sky/15 text-sky-light', dept_head: 'bg-emerald/15 text-emerald-light', citizen: 'bg-white/5 text-txt-secondary' };
const ROLE_LABELS = { admin: 'Admin', field_officer: 'Officer', dept_head: 'Dept Head', citizen: 'Citizen' };

const DUMMY_USERS = [
  { id: 'demo-1', first_name: 'Arun', last_name: 'Mehta', username: 'arun_admin', role: 'admin', department: { name: 'Administration' }, phone: '+91 98765 43210', date_joined: '2024-01-15', _demo: true },
  { id: 'demo-2', first_name: 'Rajesh', last_name: 'Verma', username: 'rajesh_officer', role: 'field_officer', department: { name: 'Public Works' }, phone: '+91 98765 43211', date_joined: '2024-03-22', _demo: true },
  { id: 'demo-3', first_name: 'Priya', last_name: 'Sharma', username: 'priya_head', role: 'dept_head', department: { name: 'Sanitation' }, phone: '+91 98765 43212', date_joined: '2024-02-10', _demo: true },
  { id: 'demo-4', first_name: 'Animesh', last_name: 'Kapoor', username: 'animesh_k', role: 'citizen', department: null, phone: '+91 98765 43213', date_joined: '2025-06-05', _demo: true },
  { id: 'demo-5', first_name: 'Sunita', last_name: 'Patel', username: 'sunita_officer', role: 'field_officer', department: { name: 'Water Department' }, phone: '+91 98765 43214', date_joined: '2024-07-19', _demo: true },
  { id: 'demo-6', first_name: 'Mohit', last_name: 'Joshi', username: 'mohit_citizen', role: 'citizen', department: null, phone: '+91 98765 43215', date_joined: '2025-09-11', _demo: true },
  { id: 'demo-7', first_name: 'Kavita', last_name: 'Rao', username: 'kavita_head', role: 'dept_head', department: { name: 'Electrical' }, phone: '+91 98765 43216', date_joined: '2024-04-30', _demo: true },
  { id: 'demo-8', first_name: 'Vikram', last_name: 'Singh', username: 'vikram_officer', role: 'field_officer', department: { name: 'Drainage' }, phone: '+91 98765 43217', date_joined: '2024-08-14', _demo: true },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(DUMMY_USERS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try { const params = {}; if (roleFilter) params.role = roleFilter; if (search) params.search = search; const { data } = await authAPI.getUsers(params); const list = data.results || data; if (Array.isArray(list)) setUsers([...list, ...DUMMY_USERS]); } catch {}
    setLoading(false);
  }, [roleFilter, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="flex items-center justify-between px-6 py-6 bg-aurora-dark/60 backdrop-blur-xl border-b border-glass-border">
        <div><h2 className="text-2xl font-bold text-txt-primary">User Management</h2><p className="text-sm text-txt-muted">{users.length} users</p></div>
      </header>
      <section className="p-6">
        <div className="glass-card flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-[240px]">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-txt-muted z-10 pointer-events-none">search</span>
              <input className="input-glass !pl-10" placeholder="Search users..." type="text" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2">
            {['', 'admin', 'dept_head', 'field_officer', 'citizen'].map((r) => (
              <button key={r} onClick={() => setRoleFilter(r)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${roleFilter === r ? 'bg-emerald text-white' : 'bg-white/5 text-txt-secondary hover:bg-white/10'}`}>
                {r ? ROLE_LABELS[r] : 'All'}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="px-6 pb-8 flex-1">
        <div className="glass-card overflow-hidden !p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16"><span className="material-symbols-outlined animate-spin text-3xl text-emerald">progress_activity</span></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead><tr className="border-b border-glass-border"><th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-txt-muted">User</th><th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-txt-muted">Role</th><th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-txt-muted">Department</th><th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-txt-muted">Phone</th><th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-txt-muted">Joined</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className={`glass-table-row ${u._demo ? 'opacity-50' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald to-violet flex items-center justify-center text-white text-xs font-bold">{(u.first_name?.[0] || u.username?.[0] || '?').toUpperCase()}</div>
                          <div><p className="font-semibold text-txt-primary text-sm">{u.first_name} {u.last_name}</p><p className="text-xs text-txt-muted">@{u.username}</p></div>
                        </div>
                      </td>
                      <td className="px-6 py-4"><span className={`badge ${ROLE_COLORS[u.role] || 'bg-white/5 text-txt-muted'}`}>{ROLE_LABELS[u.role] || u.role}</span></td>
                      <td className="px-6 py-4 text-sm text-txt-secondary">{u.department_name || u.department?.name || '—'}</td>
                      <td className="px-6 py-4 text-sm text-txt-secondary">{u.phone || '—'}</td>
                      <td className="px-6 py-4"><span className="font-mono text-xs text-txt-muted">{formatDate(u.date_joined)}</span></td>
                    </tr>
                  ))}
                  {users.length === 0 && <tr><td colSpan={5} className="px-6 py-12 text-center text-txt-muted">No users found</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
