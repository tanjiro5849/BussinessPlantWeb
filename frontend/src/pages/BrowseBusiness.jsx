import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Clock, Wallet, ArrowLeft,
  CheckCircle2, X, Loader2, AlertCircle,
  ChevronRight, Target, Zap, FileText, Ban
} from 'lucide-react';
import {
  getAllCampaignsApi,
  createInvestmentApi,
  getMyInvestmentsApi,
} from '../services/api';
import toast from 'react-hot-toast';

// ── Constants ──────────────────────────────────────────────────────────────
const CATEGORIES = ['All', 'Services', 'Food & Beverage', 'Technology', 'Agriculture', 'Energy', 'Healthcare'];

const CAT_COLORS = {
  'Services':        { bg: 'rgba(99,102,241,0.15)',  color: '#818cf8' },
  'Food & Beverage': { bg: 'rgba(245,158,11,0.15)',  color: '#fbbf24' },
  'Technology':      { bg: 'rgba(59,130,246,0.15)',  color: '#60a5fa' },
  'Agriculture':     { bg: 'rgba(34,197,94,0.15)',   color: '#4ade80' },
  'Energy':          { bg: 'rgba(249,115,22,0.15)',  color: '#fb923c' },
  'Healthcare':      { bg: 'rgba(236,72,153,0.15)',  color: '#f472b6' },
};
const DEFAULT_CAT = { bg: 'rgba(148,163,184,0.15)', color: '#94a3b8' };

// Status styles for investment contract status pill
const STATUS_STYLES = {
  Pending:  { bg: 'rgba(245,158,11,0.12)',  color: '#fbbf24', border: 'rgba(245,158,11,0.25)'  },
  Accepted: { bg: 'rgba(16,185,129,0.12)',  color: '#34d399', border: 'rgba(16,185,129,0.25)'  },
  Rejected: { bg: 'rgba(239,68,68,0.12)',   color: '#f87171', border: 'rgba(239,68,68,0.25)'   },
};

// ══════════════════════════════════════════════════════════════════════════
//  Root Component
// ══════════════════════════════════════════════════════════════════════════
export default function BrowseBusiness() {
  const [view, setView]                     = useState('browse'); // 'browse' | 'detail'
  const [campaigns, setCampaigns]           = useState([]);
  const [selected, setSelected]             = useState(null);
  const [loading, setLoading]               = useState(true);
  const [search, setSearch]                 = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isModalOpen, setIsModalOpen]       = useState(false);
  const [toast, setToast]                   = useState(null);

  // Map of campaignId → investment object (so we know which are already invested)
  const [myInvestments, setMyInvestments]   = useState({});

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Fetch active campaigns ──────────────────────────────────────────────
  const fetchCampaigns = useCallback(async () => {
    try {
      setLoading(true);
      const params = { status: 'Active' };
      if (search) params.search = search;
      if (activeCategory !== 'All') params.category = activeCategory;
      const res = await getAllCampaignsApi(params);
      setCampaigns(res.data.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load campaigns', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeCategory]);

  // ── Fetch this user's investments (to show contract status on cards) ───
  const fetchMyInvestments = useCallback(async () => {
    try {
      const res = await getMyInvestmentsApi();
      const map = {};
      (res.data.data || []).forEach(inv => { map[inv.campaignId] = inv; });
      setMyInvestments(map);
    } catch {
      // silently fail — not critical
    }
  }, []);

  useEffect(() => { fetchCampaigns(); fetchMyInvestments(); }, [activeCategory]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => fetchCampaigns(), 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleSelect = (c) => { setSelected(c); setView('detail'); };
  const handleBack   = () => { setView('browse'); setSelected(null); };

  // Called after successful invest → refresh investments map
  const handleInvestSuccess = (msg) => {
    showToast(msg);
    setIsModalOpen(false);
    fetchMyInvestments();
    fetchCampaigns(); // refresh raised amount on cards
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Outfit:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .browse-root { font-family: 'Outfit', sans-serif; background: #080c10; min-height: 100vh; color: #e2e8f0; overflow-x: hidden; }
        .display { font-family: 'Playfair Display', serif; }

        .mesh { position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background:
            radial-gradient(ellipse 700px 500px at 90% -10%, rgba(16,185,129,0.08) 0%, transparent 70%),
            radial-gradient(ellipse 500px 400px at -5% 80%, rgba(14,165,233,0.06) 0%, transparent 65%); }
        .dot-grid { position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background-image: radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px);
          background-size: 32px 32px; }

        .search-input { width: 100%; padding: 13px 16px 13px 44px; background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.07); border-radius: 14px; font-family: 'Outfit', sans-serif; font-size: 14px; color: #e2e8f0; outline: none; transition: all 0.2s; }
        .search-input::placeholder { color: #475569; }
        .search-input:focus { border-color: rgba(16,185,129,0.4); background: rgba(16,185,129,0.04); box-shadow: 0 0 0 4px rgba(16,185,129,0.06); }

        .cat-pill { padding: 8px 18px; border-radius: 12px; font-size: 13px; font-weight: 600; border: 1.5px solid rgba(255,255,255,0.07); background: rgba(255,255,255,0.03); color: #64748b; cursor: pointer; transition: all 0.18s; white-space: nowrap; }
        .cat-pill:hover { color: #e2e8f0; border-color: rgba(255,255,255,0.15); }
        .cat-pill.on { background: rgba(16,185,129,0.12); color: #34d399; border-color: rgba(16,185,129,0.3); font-weight: 700; }

        .camp-card { background: rgba(255,255,255,0.03); border: 1.5px solid rgba(255,255,255,0.06); border-radius: 22px; overflow: hidden; cursor: pointer; transition: all 0.3s ease; }
        .camp-card:hover { transform: translateY(-5px); border-color: rgba(16,185,129,0.25); box-shadow: 0 20px 50px rgba(0,0,0,0.4), 0 0 0 1px rgba(16,185,129,0.1); }
        .camp-card:hover .card-img { transform: scale(1.05); }
        .card-img { width: 100%; height: 200px; object-fit: cover; transition: transform 0.5s ease; }
        .card-img-ph { width: 100%; height: 200px; display: flex; align-items: center; justify-content: center; }

        .prog-track { height: 5px; background: rgba(255,255,255,0.06); border-radius: 5px; overflow: hidden; }
        .prog-fill { height: 100%; border-radius: 5px; background: linear-gradient(90deg, #059669, #34d399); position: relative; transition: width 1s ease; }
        .prog-fill::after { content: ''; position: absolute; right: 0; top: 0; bottom: 0; width: 16px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4)); animation: shim 2s infinite; }
        @keyframes shim { 0%{opacity:0} 50%{opacity:1} 100%{opacity:0} }

        .invest-btn { width: 100%; padding: 15px; background: linear-gradient(135deg, #059669, #047857); color: white; border: none; border-radius: 15px; font-family: 'Outfit', sans-serif; font-size: 15px; font-weight: 800; cursor: pointer; transition: all 0.22s; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 6px 24px rgba(5,150,105,0.3); position: relative; overflow: hidden; }
        .invest-btn::before { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent); transition: left 0.4s; }
        .invest-btn:hover::before { left: 100%; }
        .invest-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 36px rgba(5,150,105,0.45); }
        .invest-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }

        .back-btn { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 12px; background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.07); color: #64748b; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.18s; }
        .back-btn:hover { color: #34d399; border-color: rgba(16,185,129,0.3); background: rgba(16,185,129,0.06); }

        .modal-overlay { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(0,0,0,0.8); backdrop-filter: blur(14px); }
        .modal-box { background: #0d1117; border: 1.5px solid rgba(255,255,255,0.08); border-radius: 28px; padding: 40px; width: 100%; max-width: 460px; box-shadow: 0 40px 100px rgba(0,0,0,0.6); animation: popIn 0.22s cubic-bezier(0.34,1.56,0.64,1); }
        @keyframes popIn { from{opacity:0;transform:scale(0.93) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }

        .field-label { display: block; font-size: 10px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: #475569; margin-bottom: 8px; }
        .field-input { width: 100%; padding: 14px 16px; background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.07); border-radius: 13px; font-family: 'Outfit', sans-serif; font-size: 18px; font-weight: 700; color: #e2e8f0; outline: none; transition: all 0.2s; }
        .field-input:focus { border-color: rgba(16,185,129,0.4); background: rgba(16,185,129,0.04); box-shadow: 0 0 0 4px rgba(16,185,129,0.06); }
        .field-textarea { width: 100%; padding: 12px 16px; background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.07); border-radius: 13px; font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 500; color: #e2e8f0; outline: none; transition: all 0.2s; resize: none; line-height: 1.6; }
        .field-textarea::placeholder { color: #374151; }
        .field-textarea:focus { border-color: rgba(16,185,129,0.4); background: rgba(16,185,129,0.04); box-shadow: 0 0 0 4px rgba(16,185,129,0.06); }

        .skeleton { background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%); background-size: 200% 100%; animation: skelShim 1.5s infinite; border-radius: 10px; }
        @keyframes skelShim { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

        .toast { position: fixed; bottom: 24px; right: 24px; z-index: 999; display: flex; align-items: center; gap: 10px; padding: 12px 18px; border-radius: 14px; backdrop-filter: blur(12px); animation: slideUp 0.25s ease; box-shadow: 0 8px 32px rgba(0,0,0,0.4); }
        @keyframes slideUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }

        .fade-up { opacity: 0; transform: translateY(16px); animation: fu 0.45s ease forwards; }
        @keyframes fu { to { opacity: 1; transform: translateY(0); } }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 4px; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="browse-root">
        <div className="mesh" /><div className="dot-grid" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          {view === 'browse' ? (
            <BrowseView
              campaigns={campaigns} loading={loading}
              search={search} setSearch={setSearch}
              activeCategory={activeCategory} setActiveCategory={setActiveCategory}
              myInvestments={myInvestments}
              onSelect={handleSelect}
            />
          ) : (
            <DetailView
              campaign={selected}
              myInvestment={myInvestments[selected?.id]}
              onBack={handleBack}
              onInvest={() => setIsModalOpen(true)}
            />
          )}
        </div>
      </div>

      {isModalOpen && selected && (
        <InvestModal
          campaign={selected}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleInvestSuccess}
          onError={(msg) => showToast(msg, 'error')}
        />
      )}

      {toast && (
        <div className="toast" style={{
          background: toast.type === 'error' ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
          border: `1px solid ${toast.type === 'error' ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`,
        }}>
          {toast.type === 'error' ? <AlertCircle size={15} color="#f87171" /> : <CheckCircle2 size={15} color="#34d399" />}
          <span style={{ fontSize: 13, fontWeight: 600, color: toast.type === 'error' ? '#fca5a5' : '#6ee7b7' }}>{toast.message}</span>
        </div>
      )}
    </>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  Browse View
// ══════════════════════════════════════════════════════════════════════════
function BrowseView({ campaigns, loading, search, setSearch, activeCategory, setActiveCategory, myInvestments, onSelect }) {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 28px' }}>
      <div className="fade-up" style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399' }} />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#34d399' }}>Investor Marketplace</span>
        </div>
        <h1 className="display" style={{ fontSize: 40, fontWeight: 900, color: '#f1f5f9', lineHeight: 1.1, marginBottom: 10 }}>Browse Campaigns</h1>
        <p style={{ fontSize: 15, color: '#64748b' }}>Discover and invest in verified businesses seeking growth capital.</p>
      </div>

      {/* Search + Filters */}
      <div className="fade-up" style={{ animationDelay: '60ms', background: 'rgba(255,255,255,0.02)', border: '1.5px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: '16px 20px', marginBottom: 32, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
          <input className="search-input" placeholder="Search campaigns by name..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
          {CATEGORIES.map(cat => (
            <button key={cat} className={`cat-pill ${activeCategory === cat ? 'on' : ''}`} onClick={() => setActiveCategory(cat)}>{cat}</button>
          ))}
        </div>
      </div>

      {!loading && (
        <div className="fade-up" style={{ animationDelay: '100ms', marginBottom: 20 }}>
          <span style={{ fontSize: 13, color: '#475569' }}><strong style={{ color: '#64748b' }}>{campaigns.length}</strong> active campaigns</span>
        </div>
      )}

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1.5px solid rgba(255,255,255,0.06)', borderRadius: 22, overflow: 'hidden' }}>
              <div className="skeleton" style={{ height: 200 }} />
              <div style={{ padding: 24 }}>
                <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 10 }} />
                <div className="skeleton" style={{ height: 10, width: '90%', marginBottom: 6 }} />
                <div className="skeleton" style={{ height: 10, width: '70%', marginBottom: 20 }} />
                <div className="skeleton" style={{ height: 5, marginBottom: 16 }} />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div className="skeleton" style={{ height: 12, width: '30%' }} />
                  <div className="skeleton" style={{ height: 12, width: '30%' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 40px' }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(255,255,255,0.03)', border: '1.5px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Search size={26} color="#334155" />
          </div>
          <p style={{ fontWeight: 700, color: '#475569', marginBottom: 6 }}>No campaigns found</p>
          <p style={{ fontSize: 13, color: '#334155' }}>Try a different search or category</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {campaigns.map((c, i) => (
            <CampaignCard key={c.id} campaign={c} myInvestment={myInvestments[c.id]} onClick={() => onSelect(c)} delay={i * 50} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Campaign Card ──────────────────────────────────────────────────────────
function CampaignCard({ campaign: c, myInvestment, onClick, delay }) {
  const pct = c.goal > 0 ? Math.min(Math.round((Number(c.raised) / Number(c.goal)) * 100), 100) : 0;
  const cc  = CAT_COLORS[c.category] || DEFAULT_CAT;
  const initials = c.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const invStyle = myInvestment ? STATUS_STYLES[myInvestment.status] : null;

  return (
    <div className="camp-card fade-up" style={{ animationDelay: `${delay}ms` }} onClick={onClick}>
      <div style={{ overflow: 'hidden', position: 'relative' }}>
        {c.imageUrl
          ? <img src={c.imageUrl} alt={c.name} className="card-img" />
          : <div className="card-img-ph" style={{ background: cc.bg }}>
              <span style={{ fontFamily: 'Playfair Display', fontSize: 48, fontWeight: 900, color: cc.color, opacity: 0.4 }}>{initials}</span>
            </div>
        }
        <div style={{ position: 'absolute', top: 14, left: 14, padding: '4px 12px', borderRadius: 20, background: 'rgba(8,12,16,0.75)', backdropFilter: 'blur(8px)', border: `1px solid ${cc.color}40` }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: cc.color }}>{c.category}</span>
        </div>
        {/* Contract status badge on card */}
        {myInvestment && (
          <div style={{ position: 'absolute', top: 14, right: 14, padding: '4px 10px', borderRadius: 20, background: invStyle.bg, border: `1px solid ${invStyle.border}`, display: 'flex', alignItems: 'center', gap: 5 }}>
            <FileText size={10} color={invStyle.color} />
            <span style={{ fontSize: 10, fontWeight: 800, color: invStyle.color, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{myInvestment.status}</span>
          </div>
        )}
      </div>

      <div style={{ padding: 24 }}>
        <h3 style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>{c.name}</h3>
        <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, marginBottom: 18, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
          {c.description}
        </p>

        <div style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>NPR {Number(c.raised).toLocaleString()} raised</span>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#34d399' }}>{pct}%</span>
          </div>
          <div className="prog-track"><div className="prog-fill" style={{ width: `${pct}%` }} /></div>
          <span style={{ fontSize: 10, color: '#334155', fontWeight: 500, marginTop: 4, display: 'block' }}>of NPR {Number(c.goal).toLocaleString()} goal</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          {/* Show invested amount if already invested */}
          {myInvestment ? (
            <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>
              Your bid: <strong style={{ color: invStyle.color }}>NPR {Number(myInvestment.amount).toLocaleString()}</strong>
            </span>
          ) : c.deadline ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Clock size={13} color="#64748b" />
              <span style={{ fontSize: 12, color: '#64748b' }}>{new Date(c.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
          ) : <span />}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginLeft: 'auto' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#34d399' }}>View Details</span>
            <ChevronRight size={14} color="#34d399" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  Detail View
// ══════════════════════════════════════════════════════════════════════════
function DetailView({ campaign: c, myInvestment, onBack, onInvest }) {
  if (!c) return null;
  const pct = c.goal > 0 ? Math.min(Math.round((Number(c.raised) / Number(c.goal)) * 100), 100) : 0;
  const cc  = CAT_COLORS[c.category] || DEFAULT_CAT;
  const initials = c.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const invStyle = myInvestment ? STATUS_STYLES[myInvestment.status] : null;
  const alreadyInvested = !!myInvestment;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 28px' }}>
      <button className="back-btn fade-up" onClick={onBack} style={{ marginBottom: 32 }}>
        <ArrowLeft size={16} /> Back to Browse
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }}>
        {/* ── Left ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="fade-up" style={{ background: 'rgba(255,255,255,0.02)', border: '1.5px solid rgba(255,255,255,0.06)', borderRadius: 24, overflow: 'hidden' }}>
            {c.imageUrl
              ? <img src={c.imageUrl} alt={c.name} style={{ width: '100%', height: 300, objectFit: 'cover' }} />
              : <div style={{ height: 300, background: cc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontFamily: 'Playfair Display', fontSize: 80, fontWeight: 900, color: cc.color, opacity: 0.25 }}>{initials}</span>
                </div>
            }
            <div style={{ padding: 28 }}>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: cc.color, background: cc.bg, padding: '3px 10px', borderRadius: 8 }}>{c.category}</span>
              <h1 className="display" style={{ fontSize: 34, fontWeight: 900, color: '#f1f5f9', marginTop: 12 }}>{c.name}</h1>
            </div>
          </div>

          <div className="fade-up" style={{ animationDelay: '60ms', background: 'rgba(255,255,255,0.02)', border: '1.5px solid rgba(255,255,255,0.06)', borderRadius: 24, padding: 28 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: '#f1f5f9', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={16} color="#34d399" /> About this Campaign
            </h2>
            <p style={{ fontSize: 15, color: '#94a3b8', lineHeight: 1.8 }}>{c.description}</p>
          </div>

          <div className="fade-up" style={{ animationDelay: '100ms', background: 'rgba(255,255,255,0.02)', border: '1.5px solid rgba(255,255,255,0.06)', borderRadius: 24, padding: 28 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: '#f1f5f9', marginBottom: 18 }}>Campaign Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { label: 'Funding Goal',  value: `NPR ${Number(c.goal).toLocaleString()}` },
                { label: 'Raised So Far', value: `NPR ${Number(c.raised).toLocaleString()}` },
                { label: 'Status',        value: c.status },
                { label: 'Deadline',      value: c.deadline ? new Date(c.deadline).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' }) : 'Open-ended' },
              ].map(d => (
                <div key={d.label} style={{ padding: '14px 18px', background: 'rgba(255,255,255,0.03)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.05)' }}>
                  <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#475569', marginBottom: 6 }}>{d.label}</p>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>{d.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Your contract status (if invested) ─────────────────────── */}
          {alreadyInvested && (
            <div className="fade-up" style={{ animationDelay: '140ms', background: invStyle.bg, border: `1.5px solid ${invStyle.border}`, borderRadius: 24, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <FileText size={16} color={invStyle.color} />
                <h2 style={{ fontSize: 15, fontWeight: 800, color: invStyle.color }}>Your Contract Status</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { label: 'Amount',    value: `NPR ${Number(myInvestment.amount).toLocaleString()}` },
                  { label: 'Status',    value: myInvestment.status },
                  { label: 'Submitted', value: new Date(myInvestment.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' }) },
                  { label: 'Note',      value: myInvestment.note || '—' },
                ].map(d => (
                  <div key={d.label}>
                    <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#475569', marginBottom: 4 }}>{d.label}</p>
                    <p style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>{d.value}</p>
                  </div>
                ))}
              </div>
              {myInvestment.adminNote && (
                <div style={{ marginTop: 14, padding: '12px 16px', background: 'rgba(0,0,0,0.2)', borderRadius: 12 }}>
                  <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginBottom: 4 }}>Admin Note</p>
                  <p style={{ fontSize: 13, color: '#94a3b8' }}>{myInvestment.adminNote}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Right Sidebar ── */}
        <div className="fade-up" style={{ animationDelay: '80ms', position: 'sticky', top: 24 }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1.5px solid rgba(255,255,255,0.08)', borderRadius: 24, padding: 28, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#f1f5f9', marginBottom: 20 }}>Fundraising Status</h3>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 }}>
                <span style={{ fontSize: 40, fontWeight: 900, color: '#34d399', fontFamily: 'Outfit' }}>{pct}%</span>
                <span style={{ fontSize: 12, color: '#475569', paddingBottom: 4 }}>of NPR {Number(c.goal).toLocaleString()}</span>
              </div>
              <div className="prog-track"><div className="prog-fill" style={{ width: `${pct}%` }} /></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>NPR {Number(c.raised).toLocaleString()} raised</span>
                <span style={{ fontSize: 12, color: '#334155' }}>NPR {(Number(c.goal) - Number(c.raised)).toLocaleString()} left</span>
              </div>
            </div>

            {/* Campaign active badge */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 20, background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.2)', marginBottom: 20 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 6px #34d399', display: 'inline-block' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#34d399', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{c.status}</span>
            </div>

            {/* CTA — changes if already invested */}
            {alreadyInvested ? (
              <div style={{ padding: '14px 18px', borderRadius: 15, background: invStyle.bg, border: `1.5px solid ${invStyle.border}`, textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 6 }}>
                  <FileText size={16} color={invStyle.color} />
                  <span style={{ fontSize: 14, fontWeight: 800, color: invStyle.color }}>Contract {myInvestment.status}</span>
                </div>
                <p style={{ fontSize: 12, color: '#64748b' }}>
                  You submitted NPR {Number(myInvestment.amount).toLocaleString()}
                </p>
                {myInvestment.status === 'Pending' && (
                  <p style={{ fontSize: 11, color: '#475569', marginTop: 6 }}>The campaign owner will contact you shortly.</p>
                )}
              </div>
            ) : (
              <button className="invest-btn" onClick={onInvest}>
                <Wallet size={18} /> Invest Now
              </button>
            )}

            {c.deadline && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: 14 }}>
                <Clock size={12} color="#475569" />
                <span style={{ fontSize: 11, color: '#475569' }}>Deadline: {new Date(c.deadline).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
//  Invest Modal — wired to createInvestmentApi
// ══════════════════════════════════════════════════════════════════════════
function InvestModal({ campaign: c, onClose, onSuccess, onError }) {
  const [amount, setAmount]         = useState(1000);
  const [note, setNote]             = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleInvest = async () => {
    if (!amount || amount < 100) return;
    try {
      setSubmitting(true);
      await createInvestmentApi({
        campaignId: c.id,
        amount:     Number(amount),
        note:       note.trim() || undefined,
      });
      onSuccess(`Investment request submitted for ${c.name}! The campaign owner will contact you to finalise the contract.`);
    } catch (err) {
      const msg = err.response?.data?.message;
      onError(Array.isArray(msg) ? msg[0] : msg || 'Failed to submit investment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Target size={14} color="#34d399" />
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#34d399' }}>Investment Request</span>
            </div>
            <h2 style={{ fontFamily: 'Playfair Display', fontSize: 22, fontWeight: 900, color: '#f1f5f9' }}>Invest in {c.name}</h2>
            <p style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>The campaign owner will contact you to sign a contract.</p>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b' }}>
            <X size={15} />
          </button>
        </div>

        {/* Amount */}
        <div style={{ marginBottom: 14 }}>
          <label className="field-label">Investment Amount (NPR)</label>
          <input type="number" className="field-input" value={amount} min={100} onChange={e => setAmount(Number(e.target.value))} />
        </div>

        {/* Quick picks */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          {[1000, 5000, 10000, 25000].map(v => (
            <button key={v} onClick={() => setAmount(v)}
              style={{ flex: 1, padding: '8px 4px', borderRadius: 10, border: `1.5px solid ${amount === v ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.07)'}`, background: amount === v ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.03)', color: amount === v ? '#34d399' : '#64748b', fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s' }}>
              {v >= 1000 ? `${v / 1000}K` : v}
            </button>
          ))}
        </div>

        {/* Optional note */}
        <div style={{ marginBottom: 20 }}>
          <label className="field-label">Note to Campaign Owner (Optional)</label>
          <textarea className="field-textarea" rows={3} placeholder="Introduce yourself or ask a question..."
            value={note} onChange={e => setNote(e.target.value)} />
        </div>

        {/* Info box */}
        <div style={{ padding: '14px 16px', borderRadius: 14, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.12)', marginBottom: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={14} color="#34d399" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#34d399' }}>Contract-Based Investment</span>
          </div>
          <p style={{ fontSize: 11, color: '#475569', marginTop: 6, lineHeight: 1.6 }}>
            Submitting this request does not move any funds. The campaign owner will review your request and reach out to finalise a contract.
          </p>
        </div>

        <button className="invest-btn" onClick={handleInvest} disabled={submitting || !amount || amount < 100}>
          {submitting
            ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Submitting...</>
            : <><CheckCircle2 size={18} /> Submit Investment Request</>
          }
        </button>
      </div>
    </div>
  );
}