import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { formatRelative } from '../utils/dateFormatter';

const ROLE_ICONS = { field_officer: '👮', dept_head: '🏢' };
const ROLE_LABELS = { field_officer: 'Field Officer', dept_head: 'Dept Head' };

export default function AdminApprovalsPage() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadApprovals = async () => { setLoading(true); try { const { data } = await authAPI.getPendingApprovals(); const list = data.results || data; setApprovals(Array.isArray(list) ? list : []); } catch { toast.error('Failed to load pending approvals'); } finally { setLoading(false); } };
  useEffect(() => { loadApprovals(); }, []);

  const handleApprove = async (user) => { if (actionLoading) return; setActionLoading(true); try { await authAPI.approveUser(user.id); toast.success(`${user.first_name} ${user.last_name} approve ho gaya!`); setApprovals(prev => prev.filter(u => u.id !== user.id)); } catch { toast.error('Failed to approve user'); } finally { setActionLoading(false); } };
  const openRejectModal = (user) => { setRejectModal({ user, show: true }); setRejectReason(''); };
  const closeRejectModal = () => { setRejectModal(null); setRejectReason(''); };
  const confirmReject = async () => { if (!rejectModal || actionLoading) return; setActionLoading(true); try { await authAPI.rejectUser(rejectModal.user.id, rejectReason); toast.success('Request reject kar diya'); setApprovals(prev => prev.filter(u => u.id !== rejectModal.user.id)); closeRejectModal(); } catch { toast.error('Failed to reject user'); } finally { setActionLoading(false); } };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="flex items-center justify-between px-6 py-6 bg-aurora-dark/60 backdrop-blur-xl border-b border-glass-border">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-txt-primary">Pending Approvals</h2>
            {approvals.length > 0 && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose text-xs font-bold text-white">{approvals.length}</span>}
          </div>
          <p className="text-sm text-txt-muted mt-1">Field Officers and Department Heads waiting for approval</p>
        </div>
      </header>
      <section className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-16"><span className="material-symbols-outlined animate-spin text-3xl text-emerald">progress_activity</span></div>
        ) : approvals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-full bg-emerald/10 flex items-center justify-center mb-4 text-4xl">✅</div>
            <h3 className="text-xl font-semibold text-txt-secondary mb-2">Sab clear hai!</h3>
            <p className="text-txt-muted">Koi pending approval nahi.</p>
          </div>
        ) : (
          <div className="max-w-4xl space-y-4">
            {approvals.map((user) => (
              <div key={user.id} className="glass-card-hover">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald to-violet flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                      {(user.first_name?.[0] || user.username?.[0] || '?').toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-txt-primary">{user.first_name} {user.last_name}</h3>
                        <span className="text-xs text-txt-muted">{formatRelative(user.date_joined || user.created_at)}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-txt-secondary mb-3">
                        <span>@{user.username}</span><span>•</span><span>{user.email}</span>
                        {user.phone && <><span>•</span><span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">phone</span>{user.phone}</span></>}
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div>
                          <span className="text-xs text-txt-muted font-medium">Role:</span>
                          <span className="ml-2 badge bg-sky/15 text-sky-light">
                            <span>{ROLE_ICONS[user.role]}</span> {ROLE_LABELS[user.role] || user.role}
                          </span>
                        </div>
                        {user.department_name && <div><span className="text-xs text-txt-muted font-medium">Dept:</span><span className="ml-2 text-sm text-txt-secondary">{user.department_name}</span></div>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => handleApprove(user)} disabled={actionLoading} className="btn-emerald text-sm disabled:opacity-50">
                      <span className="material-symbols-outlined text-sm">check_circle</span> Approve
                    </button>
                    <button onClick={() => openRejectModal(user)} disabled={actionLoading} className="btn-rose text-sm disabled:opacity-50">
                      <span className="material-symbols-outlined text-sm">cancel</span> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reject Modal */}
      {rejectModal?.show && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full">
            <h3 className="text-xl font-bold text-txt-primary mb-2">Reject {rejectModal.user.first_name} {rejectModal.user.last_name}?</h3>
            <p className="text-sm text-txt-secondary mb-4">User will be notified that their registration was rejected.</p>
            <div className="mb-6">
              <label className="block text-sm font-medium text-txt-secondary mb-2">Reason (optional):</label>
              <textarea className="input-glass resize-none" rows={3} placeholder="Enter rejection reason..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={closeRejectModal} disabled={actionLoading} className="btn-ghost disabled:opacity-50">Cancel</button>
              <button onClick={confirmReject} disabled={actionLoading} className="btn-rose disabled:opacity-50">{actionLoading ? 'Rejecting...' : 'Confirm Reject'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
