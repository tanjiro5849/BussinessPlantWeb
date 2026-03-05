import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sprout,
  LayoutGrid,
  LogOut,
  Compass,
  ChevronDown,
  Bell,
  TrendingUp,
  Settings,
  User,
  Menu,
  X,
  PlusCircle,
  BarChart2,
  Wallet
} from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  // 'investor' | 'admin' — investor is the default (shown when logged out too)
  const [userRole, setUserRole] = useState('investor');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Logout resets back to investor view and clears auth
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    setUserRole('investor');
    setShowDropdown(false);
    navigate('/Login');
  };

  const notifications = [
    { id: 1, text: 'GreenBuild hit 80% funded!', time: '2m ago', color: 'bg-emerald-400' },
    { id: 2, text: 'Your ROI update is ready', time: '1h ago', color: 'bg-blue-400' },
    { id: 3, text: 'New campaign: SolarGrid', time: '3h ago', color: 'bg-amber-400' },
  ];

  const NavItem = ({ path, children, icon: Icon }) => {
    const active = location.pathname === path;
    return (
      <button
        onClick={() => navigate(path)}
        className={`relative flex items-center gap-2 px-4 py-2 text-[13.5px] font-semibold transition-all rounded-xl
          ${active ? 'text-emerald-600 bg-emerald-50/50' : 'text-slate-500 hover:text-emerald-600 hover:bg-emerald-50/30'}`}
      >
        {Icon && <Icon size={15} />}
        {children}
        {active && (
          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-emerald-600 rounded-full" />
        )}
      </button>
    );
  };

  return (
    <>
      {/* ── Demo Toggle Bar (remove in production) ── */}
      <div className="bg-emerald-50 border-b border-emerald-100 py-1.5 px-5 text-center text-xs font-semibold text-emerald-800 flex items-center justify-center gap-3">
        🌱 Role:{' '}
        <span className="uppercase tracking-wider font-black">{userRole}</span>
        <button
          onClick={() => setUserRole(userRole === 'investor' ? 'admin' : 'investor')}
          className="bg-emerald-600 text-white px-2.5 py-0.5 rounded-md hover:bg-emerald-700 transition-colors"
        >
          Switch to {userRole === 'investor' ? 'Admin' : 'Investor'}
        </button>
      </div>

      <nav
        className={`sticky top-0 z-50 w-full transition-all duration-300 font-sans
          ${scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm'
            : 'bg-white/90 backdrop-blur-sm border-b border-slate-200/60'
          }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

          {/* ── Logo ── */}
          <div onClick={() => navigate('/')} className="flex items-center gap-2.5 cursor-pointer group">
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 p-1.5 rounded-xl shadow-lg shadow-emerald-200 group-hover:scale-110 transition-transform">
              <Sprout size={18} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Plant<span className="text-emerald-600">.</span>
            </span>
          </div>

          {/* ── Center Nav ── */}
          <div className="hidden md:flex items-center gap-1">
            <NavItem path="/">Home</NavItem>
            <NavItem path="/browse-businesses" icon={Compass}>Marketplace</NavItem>

            {userRole === 'investor' && (
              <NavItem path="/portfolio" icon={TrendingUp}>Portfolio</NavItem>
            )}

            {userRole === 'admin' && (
              <>
                <NavItem path="/admin-dashboard" icon={BarChart2}>Dashboard</NavItem>
                <button
                  onClick={() => navigate('/admin-dashboard/new')}
                  className="flex items-center gap-2 px-4 py-2 text-[13.5px] font-bold text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                >
                  <PlusCircle size={15} /> New Campaign
                </button>
              </>
            )}
          </div>

          {/* ── Right Section ── */}
          <div ref={dropdownRef} className="flex items-center gap-3 relative">

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => { setShowNotifs(!showNotifs); setShowDropdown(false); }}
                className={`w-10 h-10 flex items-center justify-center rounded-xl border transition-all relative
                  ${showNotifs
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
              >
                <Bell size={18} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
              </button>

              {showNotifs && (
                <div className="absolute top-[calc(100%+12px)] right-0 w-72 bg-white border border-slate-100 shadow-2xl rounded-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-2 border-b border-slate-50 mb-1">
                    <span className="text-xs font-bold text-slate-900">Recent Activity</span>
                  </div>
                  {notifications.map((n) => (
                    <div key={n.id} className="flex gap-3 p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors">
                      <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${n.color}`} />
                      <div>
                        <p className="text-xs font-semibold text-slate-700 leading-tight">{n.text}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Account Dropdown */}
            <div className="relative">
              <button
                onClick={() => { setShowDropdown(!showDropdown); setShowNotifs(false); }}
                className="flex items-center gap-3 pl-1.5 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full hover:border-emerald-200 hover:bg-emerald-50/50 transition-all"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-white shadow-sm
                  ${userRole === 'admin' ? 'bg-slate-800' : 'bg-emerald-600'}`}>
                  {userRole[0].toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-[12px] font-bold text-slate-900 leading-none capitalize">{userRole}</p>
                  <p className="text-[10px] font-medium text-slate-400">
                    {userRole === 'admin' ? 'Admin Panel' : 'My Account'}
                  </p>
                </div>
                <ChevronDown
                  size={14}
                  className={`text-slate-400 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`}
                />
              </button>

              {showDropdown && (
                <div className="absolute top-[calc(100%+12px)] right-0 w-56 bg-white border border-slate-100 shadow-2xl rounded-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-2 border-b border-slate-50 mb-1">
                    <p className="text-xs font-bold text-slate-900 capitalize">{userRole}</p>
                    <p className="text-[10px] text-slate-400">demo@plant.io</p>
                  </div>

                  {userRole === 'investor' && (
                    <>
                      <DropdownLink icon={TrendingUp} label="Portfolio" onClick={() => { navigate('/portfolio'); setShowDropdown(false); }} />
                      <DropdownLink icon={Wallet} label="Wallet" onClick={() => { navigate('/wallet'); setShowDropdown(false); }} />
                      <DropdownLink icon={User} label="Profile" onClick={() => { navigate('/profile'); setShowDropdown(false); }} />
                    </>
                  )}

                  {userRole === 'admin' && (
                    <>
                      <DropdownLink icon={LayoutGrid} label="Dashboard" onClick={() => { navigate('/admin-dashboard'); setShowDropdown(false); }} />
                      <DropdownLink icon={PlusCircle} label="New Campaign" onClick={() => { navigate('/admin-dashboard/new'); setShowDropdown(false); }} />
                      <DropdownLink icon={Settings} label="Settings" onClick={() => { navigate('/admin-dashboard/settings'); setShowDropdown(false); }} />
                    </>
                  )}

                  <div className="h-px bg-slate-50 my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <LogOut size={16} /> Log Out
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden w-10 h-10 flex items-center justify-center bg-slate-50 rounded-xl border border-slate-200"
            >
              <Menu size={20} className="text-slate-600" />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile Drawer ── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] bg-white p-6 flex flex-col animate-in slide-in-from-right duration-300">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-2.5">
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 p-1.5 rounded-xl">
                <Sprout size={18} className="text-white" strokeWidth={2.5} />
              </div>
              <span className="text-2xl font-extrabold">
                Plant<span className="text-emerald-600">.</span>
              </span>
            </div>
            <button onClick={() => setMobileOpen(false)} className="p-2 bg-slate-100 rounded-full">
              <X size={22} className="text-slate-600" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <MobileNavItem label="Home" onClick={() => { navigate('/'); setMobileOpen(false); }} />
            <MobileNavItem label="Marketplace" icon={Compass} onClick={() => { navigate('/browse-businesses'); setMobileOpen(false); }} />

            {userRole === 'investor' && (
              <MobileNavItem label="Portfolio" icon={TrendingUp} onClick={() => { navigate('/portfolio'); setMobileOpen(false); }} />
            )}

            {userRole === 'admin' && (
              <>
                <MobileNavItem label="Admin Dashboard" icon={BarChart2} onClick={() => { navigate('/admin-dashboard'); setMobileOpen(false); }} />
                <MobileNavItem label="Create Campaign" icon={PlusCircle} onClick={() => { navigate('/admin-dashboard/new'); setMobileOpen(false); }} />
              </>
            )}
          </div>

          <div className="mt-auto pt-6 border-t border-slate-100">
            <button
              onClick={() => { handleLogout(); setMobileOpen(false); }}
              className="w-full py-4 text-red-500 font-bold flex items-center justify-center gap-2"
            >
              <LogOut size={18} /> Log Out
            </button>
          </div>
        </div>
      )}
    </>
  );
}

const DropdownLink = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 px-3 py-2 text-sm font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-all"
  >
    <Icon size={16} /> {label}
  </button>
);

const MobileNavItem = ({ label, icon: Icon, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-4 w-full p-4 rounded-2xl hover:bg-slate-50 text-slate-700 font-bold"
  >
    {Icon && <Icon size={20} className="text-emerald-600" />} {label}
  </button>
);