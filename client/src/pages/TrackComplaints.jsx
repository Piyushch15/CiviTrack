import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
  MapPinIcon, RefreshCwIcon, FilterIcon, SearchIcon,
  ChevronRightIcon, SendIcon, ClockIcon, AlertTriangleIcon,
  CheckCircle2Icon, MailIcon,
} from 'lucide-react';

const STATUS_CONFIG = {
  SENT: { label: 'Sent', badge: 'badge-sent', icon: MailIcon },
  PENDING: { label: 'Pending', badge: 'badge-pending', icon: ClockIcon },
  IN_PROGRESS: { label: 'In Progress', badge: 'badge-in_progress', icon: RefreshCwIcon },
  ESCALATED: { label: 'Escalated', badge: 'badge-escalated', icon: AlertTriangleIcon },
  RESOLVED: { label: 'Resolved', badge: 'badge-resolved', icon: CheckCircle2Icon },
};

const CAT_EMOJI = { ROADS: '🛣️', SEWAGE: '🚰', GARBAGE: '🗑️' };

const TrackComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resendingId, setResendingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const params = filterStatus ? `?status=${filterStatus}` : '';
      const res = await api.get(`/complaints${params}`);
      setComplaints(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComplaints(); }, [filterStatus]);

  const handleResend = async (id) => {
    setResendingId(id);
    try {
      await api.post(`/complaints/${id}/resend`);
      await fetchComplaints();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to resend.');
    } finally {
      setResendingId(null);
    }
  };

  const filtered = complaints.filter(c =>
    c.trackingId?.toLowerCase().includes(search.toLowerCase()) ||
    c.address?.toLowerCase().includes(search.toLowerCase()) ||
    c.category?.toLowerCase().includes(search.toLowerCase())
  );

  const StatusBadge = ({ status }) => {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
    return <span className={cfg.badge}><cfg.icon className="w-3 h-3" />{cfg.label}</span>;
  };

  return (
    <div className="page-wrapper">
      <div className="page-content">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <h1 className="font-display text-3xl font-bold text-on-surface">My Complaints</h1>
            <p className="text-on-surface-variant mt-1">Track the status of your civic reports</p>
          </div>
          <button onClick={fetchComplaints} className="btn-secondary flex items-center gap-2 self-start">
            <RefreshCwIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-slide-up">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
            <input
              className="input pl-10"
              placeholder="Search by tracking ID, address, category…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="relative">
            <FilterIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
            <select
              className="input pl-10 appearance-none pr-8 cursor-pointer"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 rounded-full border-4 border-primary-fixed border-t-primary animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-section text-center py-16">
            <MapPinIcon className="w-12 h-12 text-outline mx-auto mb-4" />
            <p className="font-display font-semibold text-on-surface">No complaints found</p>
            <p className="text-on-surface-variant text-sm mt-1">Try adjusting your filter or report a new issue.</p>
          </div>
        ) : (
          <div className="space-y-3 animate-slide-up">
            {filtered.map(c => (
              <div key={c._id}
                className="card p-5 cursor-pointer hover:bg-surface-container-low transition-colors"
                onClick={() => setSelected(selected?._id === c._id ? null : c)}
              >
                <div className="flex items-start gap-4">
                  <div className="text-3xl mt-0.5 shrink-0">{CAT_EMOJI[c.category] || '📋'}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-display font-bold text-sm text-primary">{c.trackingId}</span>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="text-sm font-medium text-on-surface truncate">{c.address}</p>
                    <p className="text-xs text-outline mt-1">{new Date(c.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                  <ChevronRightIcon className={`w-5 h-5 text-outline shrink-0 transition-transform ${selected?._id === c._id ? 'rotate-90' : ''}`} />
                </div>

                {/* Expanded detail */}
                {selected?._id === c._id && (
                  <div className="mt-4 pt-4 border-t border-outline-variant/20 space-y-4 animate-fade-in">
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <div className="bg-surface-container-low rounded-xl p-4">
                        <p className="text-outline text-xs mb-1 uppercase tracking-wider">Authority</p>
                        <p className="font-semibold text-on-surface">{c.authorityName}</p>
                        {c.authority?.contactEmail && <p className="text-xs text-outline mt-1">{c.authority.contactEmail}</p>}
                      </div>
                      <div className="bg-surface-container-low rounded-xl p-4">
                        <p className="text-outline text-xs mb-1 uppercase tracking-wider">Category</p>
                        <p className="font-semibold text-on-surface">{c.category} {CAT_EMOJI[c.category]}</p>
                        <p className="text-xs text-outline mt-1">Email sent: {c.emailSent ? '✅ Yes' : '❌ No'}</p>
                      </div>
                    </div>
                    <div className="bg-surface-container-low rounded-xl p-4 text-sm">
                      <p className="text-outline text-xs mb-1 uppercase tracking-wider">Description</p>
                      <p className="text-on-surface">{c.description}</p>
                    </div>
                    {c.imageUrl && (
                      <img src={`http://localhost:5000/${c.imageUrl}`} alt="Complaint" className="w-full h-48 object-cover rounded-xl" />
                    )}
                    <div className="flex flex-wrap gap-3">
                      {c.mapsLink && (
                        <a href={c.mapsLink} target="_blank" rel="noopener noreferrer" className="btn-secondary flex items-center gap-2">
                          <MapPinIcon className="w-4 h-4" /> Maps
                        </a>
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); handleResend(c._id); }}
                        disabled={resendingId === c._id}
                        className="btn-primary flex items-center gap-2"
                      >
                        {resendingId === c._id ? (
                          <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending…</>
                        ) : (
                          <><SendIcon className="w-4 h-4" /> Re-send Email</>
                        )}
                      </button>
                      {c.followUpCount > 0 && (
                        <span className="text-xs text-outline self-center">Follow-ups: {c.followUpCount}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackComplaints;
