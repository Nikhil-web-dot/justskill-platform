import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileAvatar from './ProfileAvatar';
import siteLogo from '../assets/LOGO.svg';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

import {
  Zap,
  ChevronDown,
  Briefcase,
  GraduationCap,
  Trophy,
  Users,
  Brain,
  FileText,
  ShieldCheck,
  Menu,
  X,
  Bell,
  ArrowRight,
  LogOut,
  TrendingUp,
  Scale,
  Cpu,
  BarChart3,
  Sparkles,
  Award,
  Layers,
  BookOpen,
  Moon,
  Sun,
  Search,
} from 'lucide-react';

export default function Navbar() {
  const {
    user,
    setUser,
    logout,
    notifications,
    markNotificationRead,
    refreshNotifications,
  } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [photoSaving, setPhotoSaving] = useState(false);
  const [photoMessage, setPhotoMessage] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('justskill_theme') === 'dark' ? 'dark' : 'light');
  const [dashboardSearch, setDashboardSearch] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const isPortal = location.pathname.startsWith('/portal/');
  const navRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('justskill_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (openDropdown !== 'portals' || !user) return;
    const token = localStorage.getItem('justskill_auth_token');
    if (!token) return;
    fetch(`${API_BASE_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        if (!response.ok) return;
        const result = await response.json();
        if (result.user) setUser(result.user);
      })
      .catch(() => {});
  }, [openDropdown, user?.id, setUser]);

  /* -----------------------------------------------------------
     CLOSE MENUS WHEN ROUTE CHANGES
  ----------------------------------------------------------- */
  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  /* -----------------------------------------------------------
     CLOSE DROPDOWN WHEN CLICKING OUTSIDE
  ----------------------------------------------------------- */
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  /* -----------------------------------------------------------
     DROPDOWN TOGGLE
  ----------------------------------------------------------- */
  const toggleDropdown = (name) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const updateProfilePhoto = async (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 300 * 1024) {
      setPhotoMessage('Choose a JPG, PNG, or WebP image up to 300 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setPhotoMessage('Could not read that image. Choose another file.');
    reader.onload = async () => {
      setPhotoSaving(true);
      setPhotoMessage('');
      try {
        const token = localStorage.getItem('justskill_auth_token');
        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ profilePhoto: String(reader.result || '') }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Could not update your profile photo.');
        setUser(result.user);
        setPhotoMessage('Profile photo updated.');
      } catch (error) {
        setPhotoMessage(error.message);
      } finally {
        setPhotoSaving(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const removeProfilePhoto = async () => {
    setPhotoSaving(true);
    setPhotoMessage('');
    try {
      const token = localStorage.getItem('justskill_auth_token');
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ profilePhoto: '' }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not remove your profile photo.');
      setUser(result.user);
      setPhotoMessage('Profile photo removed. Your illustrated avatar is showing.');
    } catch (error) {
      setPhotoMessage(error.message);
    } finally {
      setPhotoSaving(false);
    }
  };

  /* -----------------------------------------------------------
     NAV LINK CLASS
  ----------------------------------------------------------- */
  const navLinkClass = ({ isActive }) =>
    `px-2 xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-150 ${
      isActive
        ? 'text-indigo-600 bg-indigo-50/80 font-semibold'
        : 'text-slate-200 hover:text-white hover:bg-white/10'
    }`;

  return (
    <header className="fixed top-3 sm:top-4 left-0 right-0 z-50 flex justify-center px-2 sm:px-4 lg:px-6 pointer-events-none">

      {/* =========================================================
          MAIN NAVBAR
      ========================================================= */}
      <div
        ref={navRef}
        className="
          pointer-events-auto
          w-full
          max-w-7xl
          rounded-full
          px-3 sm:px-5 lg:px-6
          py-2.5
          bg-black/95
          backdrop-blur-xl
          border border-white/10
          shadow-xl shadow-slate-900/5
          flex items-center
          gap-2
          transition-all duration-300
        "
      >

        {/* =====================================================
            BRAND
        ===================================================== */}
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 min-w-0 group"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-500 p-[1.5px] shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform shrink-0">
            <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
              <img src={siteLogo} alt="JUSTSKILL & Co." className="h-full w-full rounded-full object-contain p-0.5" />
            </div>
          </div>

          <div className="flex flex-col min-w-0">
            <span className="font-heading text-sm sm:text-base font-extrabold tracking-tight text-white group-hover:text-indigo-300 transition-colors leading-none whitespace-nowrap">
              JUSTSKILL &amp; Co.
            </span>

            <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase leading-none mt-0.5 font-semibold whitespace-nowrap">
              Skills • Opportunities • Growth
            </span>
          </div>
        </Link>

        {isPortal && <form
          onSubmit={(event) => {
            event.preventDefault();
            const query = dashboardSearch.trim();
            const studentPortal = location.pathname.startsWith('/portal/candidate')
              ? '/portal/candidate'
              : location.pathname.startsWith('/portal/student') ? '/portal/student' : '';
            const destination = studentPortal ? `${studentPortal}/opportunities` : '/opportunities';
            navigate(query ? `${destination}?search=${encodeURIComponent(query)}` : destination);
          }}
          className="mx-2 hidden min-w-0 flex-1 items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-slate-500 sm:flex"
        >
          <Search className="h-4 w-4 shrink-0" />
          <input
            aria-label="Search opportunities"
            value={dashboardSearch}
            onChange={(event) => setDashboardSearch(event.target.value)}
            placeholder="Search jobs, internships, hackathons..."
            className="min-w-0 flex-1 border-0 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-500"
          />
        </form>}

        {/* =====================================================
            DESKTOP NAVIGATION
            xl = 1280px and above
        ===================================================== */}
        <nav className={`${isPortal ? 'hidden' : 'hidden xl:flex'} flex-1 min-w-0 items-center justify-center gap-0.5 text-[12px] 2xl:text-[13px] font-medium text-slate-200`}>

          {/* =================================================
              HOME
          ================================================= */}
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>

          {/* =================================================
              SERVICES
          ================================================= */}
          <div
            className="relative shrink-0"
            onMouseEnter={() => setOpenDropdown('services')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              onClick={() => toggleDropdown('services')}
              className={`flex items-center gap-1 px-2 xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-150 ${
                openDropdown === 'services' ||
                location.pathname.startsWith('/services')
                  ? 'text-indigo-600 bg-indigo-50/80 font-semibold'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>Services</span>

              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'services'
                    ? 'rotate-180 text-indigo-600'
                    : 'text-slate-400'
                }`}
              />
            </button>

            {openDropdown === 'services' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-84 pt-3 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="p-3.5 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/10">

                  <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-indigo-600 font-bold border-b border-slate-100 pb-2 flex items-center justify-between">
                    <span>6 Consulting Practices</span>
                    <span className="text-slate-400 font-normal">
                      Expert Advisory
                    </span>
                  </div>

                  <div className="mt-2 space-y-1">

                    <Link
                      to="/services/business-consulting"
                      className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <TrendingUp className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-indigo-600">
                          Business Consulting
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Strategy, planning &amp; venture scaling
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/services/legal-consulting"
                      className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                        <Scale className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-purple-600">
                          Legal Consulting
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Contracts, compliance &amp; IP advisory
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/services/technology-consulting"
                      className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-cyan-50 flex items-center justify-center text-cyan-600 shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                        <Cpu className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-cyan-600">
                          Technology Consulting
                        </div>
                        <div className="text-[11px] text-slate-500">
                          AI/ML, Cloud, IoT &amp; Software Systems
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/services/marketing-consulting"
                      className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <BarChart3 className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-emerald-600">
                          Marketing &amp; Search Engineering™
                        </div>
                        <div className="text-[11px] text-slate-500">
                          AI search visibility &amp; brand growth
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/services/hr-consulting"
                      className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                        <Users className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-amber-600">
                          HR &amp; Recruitment
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Talent acquisition &amp; upskilling design
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/services/career-consulting"
                      className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <GraduationCap className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-blue-600">
                          Career Consulting
                        </div>
                        <div className="text-[11px] text-slate-500">
                          1:1 coaching, resumes &amp; interview prep
                        </div>
                      </div>
                    </Link>

                  </div>

                  <div className="border-t border-slate-100 my-2" />

                  <Link
                    to="/services"
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 hover:bg-indigo-50 text-xs font-semibold text-indigo-600 transition-colors"
                  >
                    <span>Explore All Consulting Practices</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                </div>
              </div>
            )}
          </div>

          {/* =================================================
              OPPORTUNITIES
          ================================================= */}
          <div
            className="relative shrink-0"
            onMouseEnter={() => setOpenDropdown('opportunities')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              onClick={() => toggleDropdown('opportunities')}
              className={`flex items-center gap-1 px-2 xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-150 ${
                openDropdown === 'opportunities' ||
                location.pathname === '/opportunities' ||
                location.pathname.startsWith('/internships') ||
                location.pathname.startsWith('/jobs') ||
                location.pathname.startsWith('/hackathons')
                  ? 'text-indigo-600 bg-indigo-50/80 font-semibold'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>Opportunities</span>

              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'opportunities'
                    ? 'rotate-180 text-indigo-600'
                    : 'text-slate-400'
                }`}
              />
            </button>

            {openDropdown === 'opportunities' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-96 pt-3 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="p-3.5 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/10">

                  <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-indigo-600 font-bold border-b border-slate-100 pb-2 flex items-center justify-between">
                    <span>Opportunity Marketplace</span>
                    <span className="text-slate-400 font-normal">7 Categories</span>
                  </div>

                  <div className="mt-2 space-y-0.5">

                    <Link
                      to="/internships"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-indigo-600">
                          Internships
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Real-world experience across 14 domains
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/jobs"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-cyan-50 flex items-center justify-center text-cyan-600 shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-cyan-600">
                          Jobs & Careers
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Full-time, contract & remote hiring
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/hackathons"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-amber-600">
                          Hackathons & Sprints
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Live innovation & prize challenges
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/opportunities"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                        <Award className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-purple-600">
                          Competitions
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Showcase skills & win recognition
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/opportunities"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-emerald-600">
                          Workshops
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Learn directly from industry experts
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/opportunities"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-blue-600">
                          Industry Projects
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Practical projects to build your portfolio
                        </div>
                      </div>
                    </Link>

                    {/* ── NEW: FREELANCING ── */}
                    <Link
                      to="/opportunities"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600 shrink-0 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div className="font-semibold text-xs text-slate-900 group-hover:text-rose-600">
                            Freelancing
                          </div>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">
                            NEW
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Project-based work on your own terms
                        </div>
                      </div>
                    </Link>

                  </div>

                  <div className="border-t border-slate-100 my-2" />

                  <Link
                    to="/opportunities"
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 hover:bg-indigo-50 text-xs font-semibold text-indigo-600 transition-colors"
                  >
                    <span>All Opportunities Hub</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </Link>

                </div>
              </div>
            )}
          </div>

          {/* =================================================
              COMPANIES & CONSULTANTS & RESOURCES
          ================================================= */}
          <NavLink to="/companies" className={navLinkClass}>
            Companies
          </NavLink>

          <NavLink to="/consultants" className={navLinkClass}>
            Consultants
          </NavLink>

          <NavLink to="/resources" className={navLinkClass}>
            Resources
          </NavLink>

          {/* =================================================
              SKILL ENGINE
          ================================================= */}
          <div
            className="relative shrink-0"
            onMouseEnter={() => setOpenDropdown('skills')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              onClick={() => toggleDropdown('skills')}
              className={`flex items-center gap-1 px-2 xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-150 ${
                openDropdown === 'skills' ||
                location.pathname === '/skills' ||
                location.pathname === '/resume-builder' ||
                location.pathname.startsWith('/verify')
                  ? 'text-indigo-600 bg-indigo-50/80 font-semibold'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>Skill Engine</span>

              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'skills'
                    ? 'rotate-180 text-indigo-600'
                    : 'text-slate-400'
                }`}
              />
            </button>

            {openDropdown === 'skills' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-80 pt-3 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="p-3.5 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/10">

                  <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-indigo-600 font-bold border-b border-slate-100 pb-2">
                    Skill &amp; Verification OS
                  </div>

                  <div className="mt-2 space-y-1">

                    <Link
                      to="/skills"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <Brain className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-indigo-600">
                          JUSTSKILL Score
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Benchmark your 5 core skill metrics
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/resume-builder"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                        <FileText className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-purple-600">
                          ATS Resume Builder
                        </div>
                        <div className="text-[11px] text-slate-500">
                          4 modern executive templates
                        </div>
                      </div>
                    </Link>

                    <Link
                      to="/verify"
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <ShieldCheck className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 group-hover:text-emerald-600">
                          Verify Certificate
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Tamper-proof credential lookup
                        </div>
                      </div>
                    </Link>

                  </div>

                </div>
              </div>
            )}
          </div>
        </nav>

        {/* =====================================================
            RIGHT SIDE ACTIONS
        ===================================================== */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

          <button
            type="button"
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
            className="flex items-center justify-center rounded-full border border-white/15 bg-white/5 p-2 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
            aria-label={theme === 'dark' ? 'Switch to white view' : 'Switch to night view'}
            title={theme === 'dark' ? 'Switch to white view' : 'Switch to night view'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* =================================================
              NOTIFICATIONS
          ================================================= */}
          {user && <div className="relative">
            <button
              onClick={() => {
                toggleDropdown('notifications');
                refreshNotifications();
              }}
              className="relative p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />

              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white" />
              )}
            </button>

            {openDropdown === 'notifications' && (
              <div className="absolute top-full right-0 w-80 pt-3 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="p-3.5 rounded-3xl bg-white border border-slate-200 shadow-2xl">

                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs font-semibold text-slate-900">
                    <span>Notifications ({unreadCount})</span>

                    <span className="text-[10px] text-slate-400 font-mono font-bold">
                      Account activity
                    </span>
                  </div>

                  <div className="mt-2 space-y-1.5 max-h-60 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="rounded-2xl bg-slate-50 p-4 text-center text-xs text-slate-500">No notifications yet. Apply to an opportunity to receive updates here.</p>
                    ) : notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`p-2.5 rounded-2xl text-xs cursor-pointer transition-colors ${
                          n.read
                            ? 'bg-slate-50 text-slate-500'
                            : 'bg-indigo-50/70 text-slate-800 font-medium'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900">
                          {n.title}
                        </div>

                        <div className="text-[11px] text-slate-600 mt-0.5">
                          {n.desc}
                        </div>

                        <div className="text-[9px] text-slate-400 font-mono mt-1">
                          {n.time}
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </div>
            )}
          </div>}

          {/* =================================================
              USER PROFILE
          ================================================= */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('portals')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 p-1 shadow-xs transition hover:border-indigo-400 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                title="Account options"
                aria-label="Open account options"
                aria-expanded={openDropdown === 'portals'}
              >
                <ProfileAvatar user={user} className="h-full w-full border border-indigo-400 text-base" />
              </button>

              {/* ROLE SWITCHER WITH PERMISSION AUTHORIZATION */}
              {openDropdown === 'portals' && (
                <div className="absolute top-full right-0 w-80 pt-3 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-2xl">

                    <button
                      type="button"
                      onClick={() => {
                        navigate(`/portal/${user.role}`);
                        setOpenDropdown(null);
                      }}
                      className="mb-3 flex w-full items-center justify-between rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
                    >
                      <span>Open Dashboard</span>
                      <ChevronDown className="h-4 w-4 -rotate-90" />
                    </button>

                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-2">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-700 font-bold flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Account</span>
                      </div>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-100">
                        {String(user.role || 'member').replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="mb-3 rounded-xl bg-slate-50 px-3 py-2">
                      <p className="truncate text-xs font-semibold text-slate-800">{user.name}</p>
                      <p className="mt-1 font-mono text-[10px] text-slate-500">Member ID: {user.memberId || (user.id ? `JS-${String(user.id).toUpperCase()}` : 'Assigned to your account')}</p>
                    </div>

                    {user.adminCoupons?.length > 0 && (
                      <div className="mb-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-800">Your coupons</p>
                        <div className="mt-2 space-y-1.5">
                          {user.adminCoupons.map((coupon) => (
                            <div key={coupon._id || coupon.code} className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-mono font-bold text-slate-800">{coupon.code}</span>
                              <span className="text-emerald-800">{coupon.discountPercent}% off · until {new Date(coupon.expiresAt).toLocaleDateString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <label className={`cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 ${photoSaving ? 'pointer-events-none opacity-60' : ''}`}>
                        {photoSaving ? 'Saving photo...' : 'Change profile photo'}
                        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={photoSaving} onChange={(event) => { updateProfilePhoto(event.target.files?.[0]); event.target.value = ''; }} className="sr-only" />
                      </label>
                      {user.profilePhoto && <button type="button" onClick={removeProfilePhoto} disabled={photoSaving} className="rounded-lg px-2 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60">Remove</button>}
                      {photoMessage && <p role="status" className="w-full text-[11px] text-slate-500">{photoMessage}</p>}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setOpenDropdown(null);
                        navigate('/');
                      }}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Log out
                    </button>



                  </div>
                </div>
              )}

            </div>
          ) : (
            <Link
              to="/login"
              className="text-xs font-semibold text-slate-200 hover:text-indigo-300 px-2 xl:px-3 py-1.5 whitespace-nowrap"
            >
              Sign In
            </Link>
          )}

          {/* =================================================
              CONSULTING CTA
          ================================================= */}
          {!isPortal && <Link
            to="/consultants"
            className="hidden sm:flex items-center gap-1 px-3 xl:px-4 py-2 rounded-full text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all hover:scale-105 shrink-0 whitespace-nowrap"
          >
            <span>Get Consulting</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>}

          {/* =================================================
              MOBILE MENU BUTTON
          ================================================= */}
          {!isPortal && <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-1.5 rounded-full text-slate-200 hover:bg-white/10 transition-colors shrink-0"
            aria-label="Toggle Navigation"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>}

        </div>
      </div>

      {/* =======================================================
          MOBILE NAVIGATION DRAWER
      ======================================================= */}
      {!isPortal && mobileOpen && (
        <div className="pointer-events-auto fixed top-20 left-3 right-3 sm:left-4 sm:right-4 max-w-lg mx-auto rounded-3xl border border-slate-200 bg-white/95 backdrop-blur-2xl p-6 shadow-2xl max-h-[80vh] overflow-y-auto z-50 animate-in fade-in slide-in-from-top-2 duration-200">

          <div className="flex flex-col gap-3 text-sm font-medium text-slate-800">

            <Link
              to="/"
              className="py-1 hover:text-indigo-600"
            >
              Home
            </Link>

            {user && (
              <Link
                to={`/portal/${user.role}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Open My Dashboard
              </Link>
            )}

            {/* SERVICES */}
            <div className="pt-2 text-[10px] font-mono uppercase text-indigo-600 font-bold">
              Services &amp; Consulting
            </div>

            <Link to="/services" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              All 6 Practices
            </Link>

            <Link to="/services/business-consulting" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Business Consulting
            </Link>

            <Link to="/services/legal-consulting" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Legal Consulting
            </Link>

            <Link to="/services/technology-consulting" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Technology Consulting
            </Link>

            <Link to="/services/marketing-consulting" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Marketing Consulting
            </Link>

            <Link to="/services/hr-consulting" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              HR &amp; Recruitment
            </Link>

            <Link to="/services/career-consulting" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Career Mentorship
            </Link>

            {/* OPPORTUNITIES */}
            <div className="pt-2 text-[10px] font-mono uppercase text-indigo-600 font-bold">
              Opportunities
            </div>

            <Link to="/opportunities" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              All Opportunities
            </Link>

            <Link to="/internships" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Internships (14 Domains)
            </Link>

            <Link to="/jobs" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Jobs &amp; Hiring
            </Link>

            <Link to="/hackathons" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Hackathons &amp; Sprints
            </Link>

            <Link to="/opportunities" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Competitions
            </Link>

            <Link to="/opportunities" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Workshops
            </Link>

            <Link to="/opportunities" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Industry Projects
            </Link>

            <Link to="/opportunities" className="pl-2 py-1 text-xs text-slate-600 hover:text-rose-600 flex items-center gap-1.5">
              <span>Freelancing</span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">NEW</span>
            </Link>

            {/* SKILL ENGINE */}
            <div className="pt-2 text-[10px] font-mono uppercase text-indigo-600 font-bold">
              Skill Engine &amp; Tools
            </div>

            <Link to="/companies" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Companies
            </Link>

            <Link to="/consultants" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Consultants
            </Link>

            <Link to="/resources" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Resources
            </Link>

            <Link to="/skills" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              JUSTSKILL Score Calculator
            </Link>

            <Link to="/resume-builder" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              ATS Resume Builder
            </Link>

            <Link to="/verify" className="pl-2 py-1 text-xs text-slate-600 hover:text-indigo-600">
              Verify Certificate
            </Link>

            {/* CTA */}
            <div className="mt-4 flex flex-col gap-2">

              <Link
                to="/consultants"
                className="w-full py-2.5 rounded-full text-center text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Get Consulting
              </Link>

            </div>

          </div>
        </div>
      )}

    </header>
  );
}
