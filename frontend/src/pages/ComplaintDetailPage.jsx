import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_BADGE = {
  pending: 'bg-amber/15 text-amber-light', in_progress: 'bg-sky/15 text-sky-light',
  resolved: 'bg-emerald/15 text-emerald-light', escalated: 'bg-rose/15 text-rose-light',
  closed: 'bg-aurora-surface/50 text-txt-muted',
};
const TIMELINE_COLORS = {
  pending: 'bg-amber', in_progress: 'bg-sky', resolved: 'bg-emerald',
  escalated: 'bg-rose', closed: 'bg-txt-muted', rejected: 'bg-rose',
};
const DUMMY_COMPLAINT = {
  id: 1, complaint_id: 'CFC-2026-001', title: 'Pothole on MG Road near High Court',
  description: 'There is a severe pothole approximately 3 feet wide and 1 foot deep on MG Road near the High Court junction. Multiple vehicles have been damaged. Immediate repair needed.',
  status: 'in_progress', priority: 'high', is_escalated: false,
  category: { id: 1, name: 'Roads & Potholes' }, department: { id: 1, name: 'Public Works' },
  citizen: { id: 1, first_name: 'Animesh', last_name: 'Kapoor', username: 'animesh_k' },
  assigned_to: { id: 2, first_name: 'Rajesh', last_name: 'Verma' },
  address: 'MG Road, Near High Court Junction, Indore', ward: '14',
  latitude: '22.7196', longitude: '75.8577', upvote_count: 24, has_upvoted: false,
  created_at: '2026-03-10T09:30:00Z', sla_deadline: '2026-03-13T09:30:00Z', is_sla_breached: false,
  before_photo: null, after_photo: null,
  history: [
    { new_status: 'pending', note: 'Complaint submitted by citizen', changed_at: '2026-03-10T09:30:00Z' },
    { new_status: 'in_progress', note: 'Assigned to Zonal Officer', changed_at: '2026-03-11T14:15:00Z' },
  ],
};

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(DUMMY_COMPLAINT);
  const [loading, setLoading] = useState(false);
  const [updateStatus, setUpdateStatus] = useState(DUMMY_COMPLAINT.status);
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [confirming, setConfirming] = useState(false);

  const load = async () => {
    try { const { data } = await complaintsAPI.get(id); setComplaint(data); setUpdateStatus(data.status); } catch {}
    setLoading(false);
  };
  useEffect(() => { load(); }, [id]);

  const handleStatusUpdate = async () => {
    if (!updateStatus) return; setUpdating(true);
    try { const fd = new FormData(); fd.append('status', updateStatus); if (note) fd.append('note', note); await complaintsAPI.updateStatus(id, fd); toast.success('Status updated'); setNote(''); load(); } catch (err) { toast.error(err.response?.data?.detail || 'Update failed'); }
    setUpdating(false);
  };
  const handleConfirm = async () => {
    if (!rating) return toast.error('Please select a rating'); setConfirming(true);
    try { await complaintsAPI.confirmResolution(id, { rating, feedback }); toast.success('Resolution confirmed!'); load(); } catch (err) { toast.error(err.response?.data?.detail || 'Confirmation failed'); }
    setConfirming(false);
  };
  const handleUpvote = async () => {
    try { const { data } = await complaintsAPI.upvote(id); setComplaint((prev) => ({ ...prev, upvote_count: data.upvote_count ?? data.count, has_upvoted: data.has_upvoted ?? data.upvoted })); } catch { toast.error('Upvote failed'); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><span className="material-symbols-outlined animate-spin text-4xl text-emerald">progress_activity</span></div>;
  if (!complaint) return <div className="p-8 text-center text-txt-muted">Complaint not found</div>;

  const c = complaint;
  const isOfficer = ['field_officer', 'dept_head', 'admin'].includes(user?.role);
  const isCitizenOwner = user?.id === c.citizen?.id && c.status === 'resolved';

  return (
    <div className="min-h-screen p-4 lg:p-8">
      <div className="mb-6">
        <Link to="/complaints" className="flex items-center gap-2 text-txt-secondary font-medium hover:text-emerald transition-colors text-sm">
          <span className="material-symbols-outlined text-sm">arrow_back</span><span>Back to Complaints</span>
        </Link>
      </div>

      <div className="glass-card mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 text-emerald font-mono text-xs font-bold mb-2">{c.complaint_id}</div>
            <h1 className="text-2xl font-bold text-txt-primary">{c.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`badge ${STATUS_BADGE[c.status] || ''}`}>{c.status?.replace('_', ' ')}</span>
            <span className="badge bg-amber/15 text-amber-light">{c.priority}</span>
            {c.is_escalated && <span className="badge bg-rose/15 text-rose-light">ESCALATED</span>}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6 pt-6 border-t border-glass-border">
          {[{ l: 'Submitted', v: c.created_at?.slice(0, 10) }, { l: 'Category', v: c.category?.name }, { l: 'Department', v: c.department?.name }, { l: 'Ward', v: c.ward || '—' }].map((item) => (
            <div key={item.l}><p className="text-xs text-txt-muted uppercase font-semibold mb-1">{item.l}</p><p className="text-sm font-semibold text-txt-primary">{item.v || '—'}</p></div>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-[65%] space-y-6">
          <section className="glass-card">
            <h3 className="text-lg font-bold mb-4 text-txt-primary flex items-center gap-2"><span className="material-symbols-outlined text-emerald">description</span> Description</h3>
            <p className="text-txt-secondary leading-relaxed">{c.description}</p>
          </section>
          <section className="glass-card">
            <h3 className="text-lg font-bold mb-4 text-txt-primary flex items-center gap-2"><span className="material-symbols-outlined text-emerald">location_on</span> Location</h3>
            <div className="grid grid-cols-2 gap-4">
              {[{ l: 'Address', v: c.address }, { l: 'Ward', v: c.ward }, { l: 'Coordinates', v: c.latitude && c.longitude ? `${c.latitude}, ${c.longitude}` : '—' }].map((item) => (
                <div key={item.l}><p className="text-xs text-txt-muted uppercase font-semibold mb-1">{item.l}</p><p className="text-sm font-semibold text-txt-primary">{item.v || '—'}</p></div>
              ))}
            </div>
          </section>
          {(c.before_photo || c.after_photo) && (
            <section className="glass-card">
              <h3 className="text-lg font-bold mb-4 text-txt-primary flex items-center gap-2"><span className="material-symbols-outlined text-emerald">photo_library</span> Photos</h3>
              <div className="grid grid-cols-2 gap-4">
                {c.before_photo && <div className="space-y-2"><div className="aspect-video bg-aurora-dark rounded-xl overflow-hidden border border-glass-border"><img className="w-full h-full object-cover" src={c.before_photo} alt="Before" /></div><p className="text-center text-xs font-semibold text-txt-muted">Before</p></div>}
                {c.after_photo ? <div className="space-y-2"><div className="aspect-video bg-aurora-dark rounded-xl overflow-hidden border border-glass-border"><img className="w-full h-full object-cover" src={c.after_photo} alt="After" /></div><p className="text-center text-xs font-semibold text-txt-muted">After</p></div> : <div className="space-y-2"><div className="aspect-video bg-aurora-dark rounded-xl border border-dashed border-glass-border-light flex items-center justify-center"><span className="material-symbols-outlined text-txt-muted text-3xl">add_a_photo</span></div><p className="text-center text-xs font-semibold text-txt-muted">After (Pending)</p></div>}
              </div>
            </section>
          )}
          {c.history?.length > 0 && (
            <section className="glass-card">
              <h3 className="text-lg font-bold mb-4 text-txt-primary flex items-center gap-2"><span className="material-symbols-outlined text-emerald">history</span> Status History</h3>
              <div className="space-y-8 relative before:absolute before:inset-0 before:ml-2.5 before:h-full before:w-0.5 before:bg-glass-border">
                {c.history.map((h, i) => (
                  <div key={i} className="relative pl-8">
                    <div className={`absolute left-0 top-1.5 w-5 h-5 rounded-full border-4 border-aurora-dark ${TIMELINE_COLORS[h.new_status] || 'bg-txt-muted'}`} />
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                      <div><p className="text-sm font-bold text-txt-primary capitalize">{h.new_status?.replace('_', ' ')}</p>{h.note && <p className="text-sm text-txt-secondary">{h.note}</p>}</div>
                      <p className="text-xs text-txt-muted shrink-0">{new Date(h.changed_at).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
        <div className="lg:w-[35%] space-y-6">
          <section className="glass-card">
            <h3 className="text-lg font-bold mb-4 text-txt-primary">Details</h3>
            <div className="space-y-3">
              {[{ l: 'Citizen', v: c.citizen?.first_name || c.citizen?.username || '—' }, { l: 'Officer', v: c.assigned_to?.first_name || 'Unassigned' }].map(d => (
                <div key={d.l} className="flex justify-between items-center py-2 border-b border-glass-border"><span className="text-sm text-txt-muted">{d.l}</span><span className="text-sm font-semibold text-txt-primary">{d.v}</span></div>
              ))}
              <div className="flex justify-between items-center py-2 border-b border-glass-border"><span className="text-sm text-txt-muted">Upvotes</span>
                <button onClick={handleUpvote} className={`flex items-center gap-1 text-sm font-semibold ${c.has_upvoted ? 'text-emerald' : 'text-txt-primary'}`}><span className="material-symbols-outlined text-sm">thumb_up</span> {c.upvote_count || 0}</button>
              </div>
              {c.sla_deadline && <div className="flex justify-between items-center py-2"><span className="text-sm text-txt-muted">SLA Deadline</span><span className={`text-sm font-semibold ${c.is_sla_breached ? 'text-rose' : 'text-txt-primary'}`}>{new Date(c.sla_deadline).toLocaleDateString()}</span></div>}
            </div>
          </section>
          {isOfficer && (
            <section className="glass-card border-violet/20">
              <h3 className="text-lg font-bold mb-4 text-txt-primary flex items-center gap-2"><span className="material-symbols-outlined text-violet">admin_panel_settings</span> Update Status</h3>
              <div className="space-y-4">
                <div><label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-txt-muted">Status</label><select className="input-glass" value={updateStatus} onChange={(e) => setUpdateStatus(e.target.value)}>{['pending', 'in_progress', 'resolved', 'rejected'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select></div>
                <div><label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-txt-muted">Note</label><textarea className="input-glass h-24 resize-none" placeholder="Enter progress notes..." value={note} onChange={(e) => setNote(e.target.value)} /></div>
                <button onClick={handleStatusUpdate} disabled={updating} className="w-full bg-violet hover:bg-violet-dark text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50">{updating ? 'Updating...' : 'Update Status'}</button>
              </div>
            </section>
          )}
          {isCitizenOwner && (
            <section className="glass-card border-emerald/20">
              <h3 className="text-lg font-bold mb-4 text-txt-primary flex items-center gap-2"><span className="material-symbols-outlined text-emerald">verified</span> Confirm Resolution</h3>
              <div className="space-y-4">
                <div className="flex justify-center gap-2">{[1,2,3,4,5].map((s) => (<span key={s} onClick={() => setRating(s)} className={`material-symbols-outlined cursor-pointer ${s <= rating ? 'text-emerald fill-1' : 'text-txt-muted'}`}>star</span>))}</div>
                <textarea className="input-glass h-24 resize-none" placeholder="Your feedback..." value={feedback} onChange={(e) => setFeedback(e.target.value)} />
                <button onClick={handleConfirm} disabled={confirming} className="w-full bg-emerald hover:bg-emerald-dark text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50">{confirming ? 'Confirming...' : 'Confirm & Close'}</button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
