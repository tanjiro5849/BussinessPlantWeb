import React, { useState, useEffect, useRef } from 'react';
import {
  Plus, Trash2, Power, CheckCircle2, Image as ImageIcon,
  X, TrendingUp, Zap, Eye, Search,
  ArrowUpRight, Clock, Target, Flame, Loader2, AlertCircle
} from 'lucide-react';
import {
  createCampaignApi,
  getAllCampaignsApi,
  toggleCampaignStatusApi,
  deleteCampaignApi,
} from '../services/api';

const CATEGORIES = ['Services', 'Food & Beverage', 'Technology', 'Agriculture', 'Energy', 'Healthcare'];

const CAT_COLORS = {
  'Services':        { bg: 'rgba(99,102,241,0.15)',  color: '#818cf8' },
  'Food & Beverage': { bg: 'rgba(245,158,11,0.15)',  color: '#fbbf24' },
  'Technology':      { bg: 'rgba(59,130,246,0.15)',  color: '#60a5fa' },
  'Agriculture':     { bg: 'rgba(34,197,94,0.15)',   color: '#4ade80' },
  'Energy':          { bg: 'rgba(249,115,22,0.15)',  color: '#fb923c' },
  'Healthcare':      { bg: 'rgba(236,72,153,0.15)',  color: '#f472b6' },
};

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(value / (900 / 16));
    const timer = setInterval(() => {
      start = Math.min(start + step, value);
      setDisplay(start);
      if (start >= value) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <>{display.toLocaleString()}</>;
}

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 999,
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '12px 18px', borderRadius: 14,
      background: type === 'error' ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
      border: `1px solid ${type === 'error' ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`,
      backdropFilter: 'blur(12px)',
      animation: 'slideUp 0.25s ease',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    }}>
      {type === 'error'
        ? <AlertCircle size={16} color="#f87171" />
        : <CheckCircle2 size={16} color="#34d399" />}
      <span style={{ fontSize: 13, fontWeight: 600, color: type === 'error' ? '#fca5a5' : '#6ee7b7' }}>
        {message}
      </span>
    </div>
  );
}

export default function AdminDashboard() {
  const [campaigns, setCampaigns]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [submitting, setSubmitting]   = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch]           = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [hoveredRow, setHoveredRow]   = useState(null);
  const [toast, setToast]             = useState(null);
  const [newBiz, setNewBiz]           = useState({
    name: '', category: 'Services', goal: '', description: '', deadline: ''
  });
  const modalRef = useRef(null);

  // ── Helpers ──────────────────────────────────────────────────────────────
  const showToast = (message, type = 'success') => setToast({ message, type });

  // ── Fetch campaigns ───────────────────────────────────────────────────────
  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterStatus !== 'All') params.status = filterStatus;
      if (search) params.search = search;
      const res = await getAllCampaignsApi(params);
      setCampaigns(res.data.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load campaigns', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCampaigns(); }, [filterStatus]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => fetchCampaigns(), 400);
    return () => clearTimeout(t);
  }, [search]);

  // ── Create ────────────────────────────────────────────────────────────────
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await createCampaignApi({
        name:        newBiz.name,
        description: newBiz.description,
        category:    newBiz.category,
        goal:        Number(newBiz.goal),
        deadline:    newBiz.deadline || undefined,
      });
      showToast('Campaign created successfully!');
      setIsModalOpen(false);
      setNewBiz({ name: '', category: 'Services', goal: '', description: '', deadline: '' });
      fetchCampaigns();
    } catch (err) {
      const msg = err.response?.data?.message;
      showToast(Array.isArray(msg) ? msg[0] : msg || 'Failed to create campaign', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Toggle status ─────────────────────────────────────────────────────────
  const handleToggleStatus = async (id, currentStatus) => {
    // Optimistic update
    setCampaigns(prev =>
      prev.map(c => c.id === id
        ? { ...c, status: currentStatus === 'Active' ? 'Pending' : 'Active' }
        : c
      )
    );
    try {
      await toggleCampaignStatusApi(id);
    } catch (err) {
      // Rollback on failure
      setCampaigns(prev =>
        prev.map(c => c.id === id ? { ...c, status: currentStatus } : c)
      );
      showToast('Failed to update status', 'error');
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    // Optimistic update
    setCampaigns(prev => prev.filter(c => c.id !== id));
    try {
      await deleteCampaignApi(id);
      showToast('Campaign deleted');
    } catch (err) {
      fetchCampaigns(); // Restore on failure
      showToast('Failed to delete campaign', 'error');
    }
  };

  // ── Derived stats (computed from live data) ───────────────────────────────
  const totalRaised     = campaigns.reduce((s, c) => s + Number(c.raised || 0), 0);
  const totalGoal       = campaigns.reduce((s, c) => s + Number(c.goal   || 0), 0);
  const activeCampaigns = campaigns.filter(c => c.status === 'Active').length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Outfit:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; }

        .dash-root { font-family:'Outfit',sans-serif; background:#080c10; min-height:100vh; color:#e2e8f0; overflow-x:hidden; }
        .display-font { font-family:'Playfair Display',serif; }

        .grid-bg { position:fixed; inset:0; background-image: linear-gradient(rgba(16,185,129,0.03) 1px,transparent 1px), linear-gradient(90deg,rgba(16,185,129,0.03) 1px,transparent 1px); background-size:40px 40px; pointer-events:none; z-index:0; }
        .orb { position:fixed; border-radius:50%; filter:blur(80px); pointer-events:none; z-index:0; opacity:0.18; }
        .orb-1 { width:500px; height:500px; background:#059669; top:-100px; right:-100px; animation:drift 12s ease-in-out infinite alternate; }
        .orb-2 { width:350px; height:350px; background:#0ea5e9; bottom:100px; left:-80px; animation:drift 15s ease-in-out infinite alternate-reverse; }
        @keyframes drift { from{transform:translate(0,0) scale(1)} to{transform:translate(30px,20px) scale(1.05)} }

        .stat-card { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06); border-radius:20px; padding:24px 28px; position:relative; overflow:hidden; transition:all 0.3s ease; backdrop-filter:blur(10px); }
        .stat-card::before { content:''; position:absolute; inset:0; background:linear-gradient(135deg,rgba(255,255,255,0.04) 0%,transparent 60%); border-radius:inherit; }
        .stat-card:hover { border-color:rgba(16,185,129,0.25); transform:translateY(-3px); box-shadow:0 20px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(16,185,129,0.1); }
        .stat-card .accent-line { position:absolute; top:0; left:0; right:0; height:2px; border-radius:20px 20px 0 0; }

        .camp-row { border-bottom:1px solid rgba(255,255,255,0.04); transition:all 0.25s ease; cursor:default; }
        .camp-row:hover { background:rgba(255,255,255,0.03); }
        .camp-row td { padding:20px 24px; vertical-align:middle; }

        .prog-track { height:4px; background:rgba(255,255,255,0.06); border-radius:4px; overflow:hidden; width:160px; }
        .prog-fill { height:100%; border-radius:4px; background:linear-gradient(90deg,#059669,#34d399); transition:width 1.2s cubic-bezier(0.4,0,0.2,1); position:relative; }
        .prog-fill::after { content:''; position:absolute; right:0; top:0; bottom:0; width:20px; background:linear-gradient(90deg,transparent,rgba(255,255,255,0.4)); animation:shimmer 2s infinite; }
        @keyframes shimmer { from{opacity:0} 50%{opacity:1} to{opacity:0} }

        .status-pill { display:inline-flex; align-items:center; gap:6px; padding:5px 12px; border-radius:20px; font-size:11px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; }
        .status-active  { background:rgba(16,185,129,0.12); color:#34d399; border:1px solid rgba(16,185,129,0.2); }
        .status-pending { background:rgba(245,158,11,0.12); color:#fbbf24; border:1px solid rgba(245,158,11,0.2); }

        .act-btn { width:34px; height:34px; border-radius:10px; border:1px solid rgba(255,255,255,0.06); background:rgba(255,255,255,0.03); display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.2s ease; color:#64748b; }
        .act-btn:hover { background:rgba(255,255,255,0.08); color:#e2e8f0; border-color:rgba(255,255,255,0.15); }
        .act-btn.danger:hover { background:rgba(239,68,68,0.12); color:#f87171; border-color:rgba(239,68,68,0.2); }
        .act-btn.power:hover  { background:rgba(16,185,129,0.12); color:#34d399; border-color:rgba(16,185,129,0.2); }

        .search-wrap { position:relative; display:flex; align-items:center; }
        .search-wrap input { background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.07); border-radius:14px; padding:10px 16px 10px 40px; font-size:13.5px; font-family:'Outfit',sans-serif; color:#e2e8f0; outline:none; width:220px; transition:all 0.2s; }
        .search-wrap input::placeholder { color:#475569; }
        .search-wrap input:focus { border-color:rgba(16,185,129,0.35); background:rgba(255,255,255,0.06); width:260px; }
        .search-icon { position:absolute; left:12px; color:#475569; pointer-events:none; }

        .filter-pill { padding:6px 14px; border-radius:10px; font-size:12px; font-weight:600; border:1px solid rgba(255,255,255,0.07); background:rgba(255,255,255,0.03); color:#64748b; cursor:pointer; transition:all 0.2s; }
        .filter-pill:hover { color:#e2e8f0; border-color:rgba(255,255,255,0.15); }
        .filter-pill.active { background:rgba(16,185,129,0.12); color:#34d399; border-color:rgba(16,185,129,0.25); }

        .create-btn { display:flex; align-items:center; gap:8px; padding:11px 22px; background:linear-gradient(135deg,#059669,#047857); color:white; border:none; border-radius:14px; font-family:'Outfit',sans-serif; font-size:14px; font-weight:700; cursor:pointer; transition:all 0.2s ease; box-shadow:0 4px 20px rgba(5,150,105,0.35); position:relative; overflow:hidden; }
        .create-btn::before { content:''; position:absolute; top:0; left:-100%; width:100%; height:100%; background:linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent); transition:left 0.4s ease; }
        .create-btn:hover::before { left:100%; }
        .create-btn:hover { transform:translateY(-2px); box-shadow:0 8px 30px rgba(5,150,105,0.45); }
        .create-btn:disabled { opacity:0.6; cursor:not-allowed; transform:none; }

        .modal-overlay { position:fixed; inset:0; z-index:100; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(0,0,0,0.75); backdrop-filter:blur(12px); }
        .modal-box { background:#0d1117; border:1px solid rgba(255,255,255,0.08); border-radius:28px; padding:40px; width:100%; max-width:520px; box-shadow:0 40px 100px rgba(0,0,0,0.6); animation:popIn 0.22s cubic-bezier(0.34,1.56,0.64,1); }
        @keyframes popIn { from{opacity:0;transform:scale(0.93) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }

        .field-label { display:block; font-size:10px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:#475569; margin-bottom:8px; }
        .field-input { width:100%; padding:13px 16px; background:rgba(255,255,255,0.04); border:1.5px solid rgba(255,255,255,0.06); border-radius:14px; font-family:'Outfit',sans-serif; font-size:14px; font-weight:500; color:#e2e8f0; outline:none; transition:all 0.2s; }
        .field-input::placeholder { color:#374151; }
        .field-input:focus { border-color:rgba(16,185,129,0.4); background:rgba(16,185,129,0.04); box-shadow:0 0 0 4px rgba(16,185,129,0.06); }
        .field-input option { background:#0d1117; }

        .submit-btn { width:100%; padding:16px; background:linear-gradient(135deg,#059669,#047857); color:white; border:none; border-radius:16px; font-family:'Outfit',sans-serif; font-size:15px; font-weight:800; cursor:pointer; transition:all 0.2s; display:flex; align-items:center; justify-content:center; gap:8px; box-shadow:0 8px 30px rgba(5,150,105,0.35); }
        .submit-btn:hover { transform:translateY(-2px); box-shadow:0 12px 40px rgba(5,150,105,0.5); }
        .submit-btn:disabled { opacity:0.6; cursor:not-allowed; transform:none; }

        .fade-up { opacity:0; transform:translateY(18px); animation:fadeUp 0.5s ease forwards; }
        @keyframes fadeUp { to{opacity:1;transform:translateY(0)} }

        .biz-avatar { width:46px; height:46px; border-radius:14px; display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:900; flex-shrink:0; }
        .trend-badge { display:inline-flex; align-items:center; gap:3px; font-size:11px; font-weight:700; color:#34d399; background:rgba(16,185,129,0.1); padding:2px 8px; border-radius:6px; }
        .table-head th { padding:14px 24px; font-size:10px; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:#334155; border-bottom:1px solid rgba(255,255,255,0.04); }

        /* Skeleton loader */
        .skeleton { background:linear-gradient(90deg,rgba(255,255,255,0.04) 25%,rgba(255,255,255,0.08) 50%,rgba(255,255,255,0.04) 75%); background-size:200% 100%; animation:skeletonShimmer 1.5s infinite; border-radius:8px; }
        @keyframes skeletonShimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

        @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }

        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.08); border-radius:4px; }
      `}</style>

      <div className="dash-root">
        <div className="grid-bg" />
        <div className="orb orb-1" />
        <div className="orb orb-2" />

        <div style={{ position:'relative', zIndex:1, maxWidth:1200, margin:'0 auto', padding:'40px 28px' }}>

          {/* ── Header ── */}
          <div className="fade-up" style={{ animationDelay:'0ms', marginBottom:40 }}>
            <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:20 }}>
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                  <div style={{ width:6, height:6, borderRadius:'50%', background:'#34d399', boxShadow:'0 0 8px #34d399' }} />
                  <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'#34d399' }}>Admin Console</span>
                </div>
                <h1 className="display-font" style={{ fontSize:36, fontWeight:900, color:'#f1f5f9', lineHeight:1.1, margin:0 }}>
                  Campaign<br />Management
                </h1>
              </div>
              <button className="create-btn" onClick={() => setIsModalOpen(true)}>
                <Plus size={18} strokeWidth={2.5} /> New Campaign
              </button>
            </div>
          </div>

          {/* ── Stat Cards ── */}
          <div className="fade-up" style={{ animationDelay:'80ms', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16, marginBottom:36 }}>
            {[
              { label:'Total Raised',     value: loading ? null : `NPR ${totalRaised.toLocaleString()}`, sub:`of ${totalGoal.toLocaleString()} goal`,           icon:TrendingUp, color:'#34d399', gradient:'linear-gradient(90deg,#059669,#34d399)' },
              { label:'Active Campaigns', value: loading ? null : activeCampaigns,                       sub:`${campaigns.length - activeCampaigns} pending`,    icon:Flame,      color:'#f97316', gradient:'linear-gradient(90deg,#ea580c,#f97316)' },
              { label:'Total Campaigns',  value: loading ? null : campaigns.length,                      sub:'on the platform',                                  icon:Eye,        color:'#60a5fa', gradient:'linear-gradient(90deg,#2563eb,#60a5fa)' },
              { label:'Avg. Funded',      value: loading ? null : (totalGoal > 0 ? `${Math.round((totalRaised/totalGoal)*100)}%` : '0%'), sub:'platform average', icon:Target,     color:'#a78bfa', gradient:'linear-gradient(90deg,#7c3aed,#a78bfa)' },
            ].map((s, i) => (
              <div key={i} className="stat-card fade-up" style={{ animationDelay:`${120+i*60}ms` }}>
                <div className="accent-line" style={{ background:s.gradient }} />
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
                  <div style={{ position:'relative' }}>
                    <p style={{ fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'#475569', marginBottom:10 }}>{s.label}</p>
                    {loading ? (
                      <div className="skeleton" style={{ width:100, height:28, marginBottom:8 }} />
                    ) : (
                      <p style={{ fontSize:26, fontWeight:800, color:'#f1f5f9', lineHeight:1, marginBottom:6 }}>
                        {typeof s.value === 'number' ? <AnimatedNumber value={s.value} /> : s.value}
                      </p>
                    )}
                    <p style={{ fontSize:12, color:'#475569', fontWeight:500 }}>{s.sub}</p>
                  </div>
                  <div style={{ width:40, height:40, borderRadius:12, background:`${s.color}18`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <s.icon size={18} color={s.color} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Table ── */}
          <div className="fade-up" style={{ animationDelay:'280ms' }}>

            {/* Toolbar */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12, marginBottom:16 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                {['All','Active','Pending'].map(f => (
                  <button key={f} className={`filter-pill ${filterStatus===f?'active':''}`} onClick={() => setFilterStatus(f)}>
                    {f}
                    <span style={{ marginLeft:6, fontSize:10, opacity:0.7 }}>
                      {f==='All' ? campaigns.length : campaigns.filter(c=>c.status===f).length}
                    </span>
                  </button>
                ))}
              </div>
              <div className="search-wrap">
                <Search size={14} className="search-icon" />
                <input
                  placeholder="Search campaigns..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:24, overflow:'hidden', backdropFilter:'blur(10px)' }}>
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead>
                  <tr className="table-head">
                    <th style={{ textAlign:'left' }}>Campaign</th>
                    <th style={{ textAlign:'left' }}>Funding Progress</th>
                    <th style={{ textAlign:'left' }}>Goal</th>
                    <th style={{ textAlign:'left' }}>Status</th>
                    <th style={{ textAlign:'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Skeleton rows while loading */}
                  {loading && Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="camp-row">
                      <td><div style={{ display:'flex', gap:12, alignItems:'center' }}>
                        <div className="skeleton" style={{ width:46, height:46, borderRadius:14 }} />
                        <div><div className="skeleton" style={{ width:120, height:14, marginBottom:6 }} /><div className="skeleton" style={{ width:70, height:10 }} /></div>
                      </div></td>
                      <td><div className="skeleton" style={{ width:160, height:12 }} /></td>
                      <td><div className="skeleton" style={{ width:80, height:14 }} /></td>
                      <td><div className="skeleton" style={{ width:70, height:24, borderRadius:20 }} /></td>
                      <td></td>
                    </tr>
                  ))}

                  {/* Real rows */}
                  {!loading && campaigns.map((c, i) => {
                    const pct = c.goal > 0 ? Math.round((Number(c.raised) / Number(c.goal)) * 100) : 0;
                    const cc  = CAT_COLORS[c.category] || { bg:'rgba(148,163,184,0.15)', color:'#94a3b8' };
                    const initials = c.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
                    return (
                      <tr key={c.id} className="camp-row fade-up" style={{ animationDelay:`${i*50}ms` }}
                        onMouseEnter={() => setHoveredRow(c.id)}
                        onMouseLeave={() => setHoveredRow(null)}>

                        {/* Campaign */}
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                            <div className="biz-avatar" style={{ background:cc.bg, color:cc.color }}>
                              {c.imageUrl
                                ? <img src={c.imageUrl} style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:14 }} alt="" />
                                : <span style={{ fontFamily:'Outfit', fontWeight:800 }}>{initials}</span>
                              }
                            </div>
                            <div>
                              <p style={{ fontWeight:700, fontSize:14, color:'#f1f5f9', marginBottom:3 }}>{c.name}</p>
                              <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                                <span style={{ width:6, height:6, borderRadius:'50%', background:cc.color, display:'inline-block' }} />
                                <span style={{ fontSize:11, fontWeight:600, color:'#475569', letterSpacing:'0.04em' }}>{c.category}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Progress */}
                        <td>
                          <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
                            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', width:160 }}>
                              <span style={{ fontSize:11, fontWeight:700, color:'#64748b' }}>NPR {Number(c.raised).toLocaleString()}</span>
                              <span style={{ fontSize:11, fontWeight:800, color:'#34d399' }}>{pct}%</span>
                            </div>
                            <div className="prog-track">
                              <div className="prog-fill" style={{ width:`${Math.min(pct, 100)}%` }} />
                            </div>
                          </div>
                        </td>

                        {/* Goal */}
                        <td>
                          <span style={{ fontSize:14, fontWeight:700, color:'#f1f5f9' }}>
                            NPR {Number(c.goal).toLocaleString()}
                          </span>
                          {c.deadline && (
                            <p style={{ fontSize:10, color:'#475569', marginTop:3, display:'flex', alignItems:'center', gap:3 }}>
                              <Clock size={9} /> {new Date(c.deadline).toLocaleDateString()}
                            </p>
                          )}
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`status-pill ${c.status === 'Active' ? 'status-active' : 'status-pending'}`}>
                            <span style={{ width:5, height:5, borderRadius:'50%', background: c.status==='Active' ? '#34d399' : '#fbbf24', boxShadow:`0 0 6px ${c.status==='Active' ? '#34d399' : '#fbbf24'}` }} />
                            {c.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td style={{ textAlign:'right' }}>
                          <div style={{ display:'flex', justifyContent:'flex-end', gap:8, opacity: hoveredRow===c.id ? 1 : 0, transition:'opacity 0.2s ease' }}>
                            <button className="act-btn power" onClick={() => handleToggleStatus(c.id, c.status)}
                              title={c.status==='Active' ? 'Deactivate' : 'Activate'}>
                              <Power size={15} />
                            </button>
                            <button className="act-btn danger" onClick={() => handleDelete(c.id)} title="Delete">
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Empty state */}
              {!loading && campaigns.length === 0 && (
                <div style={{ padding:'80px 40px', textAlign:'center', color:'#334155' }}>
                  <div style={{ width:56, height:56, borderRadius:16, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
                    <Search size={22} color="#334155" />
                  </div>
                  <p style={{ fontWeight:700, color:'#475569', marginBottom:6 }}>No campaigns found</p>
                  <p style={{ fontSize:13, color:'#334155' }}>Create your first campaign to get started</p>
                </div>
              )}

              {/* Footer */}
              <div style={{ padding:'14px 24px', borderTop:'1px solid rgba(255,255,255,0.04)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <span style={{ fontSize:12, color:'#334155', fontWeight:500 }}>
                  {loading ? 'Loading...' : <><strong style={{ color:'#64748b' }}>{campaigns.length}</strong> campaigns</>}
                </span>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  {loading
                    ? <Loader2 size={11} color="#334155" style={{ animation:'spin 1s linear infinite' }} />
                    : <Clock size={11} color="#334155" />
                  }
                  <span style={{ fontSize:11, color:'#334155' }}>{loading ? 'Fetching...' : 'Live data'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Create Modal ── */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={e => { if (e.target===e.currentTarget) setIsModalOpen(false); }}>
          <div className="modal-box" ref={modalRef}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:32 }}>
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                  <div style={{ width:28, height:28, borderRadius:8, background:'rgba(16,185,129,0.15)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <Zap size={14} color="#34d399" />
                  </div>
                  <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#34d399' }}>New Campaign</span>
                </div>
                <h2 className="display-font" style={{ fontSize:26, fontWeight:900, color:'#f1f5f9', margin:0 }}>Launch a Campaign</h2>
                <p style={{ fontSize:13, color:'#475569', marginTop:4 }}>Fill in the details to list on the platform</p>
              </div>
              <button onClick={() => setIsModalOpen(false)}
                style={{ width:36, height:36, borderRadius:10, border:'1px solid rgba(255,255,255,0.07)', background:'rgba(255,255,255,0.04)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#64748b' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

                <div>
                  <label className="field-label">Business Name</label>
                  <input required className="field-input" placeholder="e.g. Urban Fitness Studio"
                    value={newBiz.name} onChange={e => setNewBiz({...newBiz, name:e.target.value})} />
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                  <div>
                    <label className="field-label">Category</label>
                    <select className="field-input" value={newBiz.category}
                      onChange={e => setNewBiz({...newBiz, category:e.target.value})}>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Funding Goal (NPR)</label>
                    <input required type="number" className="field-input" placeholder="50000"
                      value={newBiz.goal} onChange={e => setNewBiz({...newBiz, goal:e.target.value})} />
                  </div>
                </div>

                <div>
                  <label className="field-label">Short Description</label>
                  <textarea required className="field-input" placeholder="What does this business do?" rows={3}
                    style={{ resize:'none', lineHeight:1.6 }}
                    value={newBiz.description} onChange={e => setNewBiz({...newBiz, description:e.target.value})} />
                </div>

                <div>
                  <label className="field-label">Deadline (Optional)</label>
                  <input type="date" className="field-input"
                    value={newBiz.deadline} onChange={e => setNewBiz({...newBiz, deadline:e.target.value})} />
                </div>

                <button type="submit" className="submit-btn" disabled={submitting} style={{ marginTop:8 }}>
                  {submitting
                    ? <><Loader2 size={18} style={{ animation:'spin 1s linear infinite' }} /> Creating...</>
                    : <><Zap size={18} /> Launch Campaign</>
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}