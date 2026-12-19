import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCompanyOpportunities } from '../utils/opportunityApi';
import {
  Sparkles,
  ArrowRight,
  Zap,
  TrendingUp,
  Scale,
  Cpu,
  BarChart3,
  Users,
  GraduationCap,
  Briefcase,
  Trophy,
  ShieldCheck,
  CheckCircle2,
  Brain,
  Building2,
  UserCheck,
  Star,
  Layers,
  ArrowUpRight,
  Shield,
  FileText,
  Search,
  Check,
  Award,
  BookOpen,
  Clock,
  MapPin,
  Quote,
  Lock,
  Compass,
} from 'lucide-react';
import { CONSULTING_SERVICES } from '../data/mockData';
import founderImage from '../assets/founder.png';
import sitePanelImage from '../assets/sitepanal.png';

export default function Home() {

  // Search & Filter State for Opportunities Reference
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');

  // Interactive ATS Simulator State
  const [atsScore, setAtsScore] = useState(78);
  const [isSimulating, setIsSimulating] = useState(false);

  // Newsletter State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Live Opportunities Feed
  const [opportunities, setOpportunities] = useState([]);
  const [opportunitiesLoading, setOpportunitiesLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchCompanyOpportunities()
      .then((items) => {
        if (active && Array.isArray(items)) setOpportunities(items);
      })
      .catch(() => {
        if (active) setOpportunities([]);
      })
      .finally(() => {
        if (active) setOpportunitiesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredOpportunities = opportunities.filter((opp) => {
    const title = String(opp.title || '').toLowerCase();
    const company = String(opp.company || '').toLowerCase();
    const tags = Array.isArray(opp.skills) ? opp.skills : Array.isArray(opp.tags) ? opp.tags : [];
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      title.includes(q) ||
      company.includes(q) ||
      tags.some((t) => String(t).toLowerCase().includes(q));
    const matchesType =
      selectedType === 'All' || String(opp.type || '').toLowerCase() === selectedType.toLowerCase();
    return matchesQuery && matchesType;
  });

  const handleSimulateScore = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setAtsScore(Math.floor(Math.random() * 15) + 82);
      setIsSimulating(false);
    }, 600);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 selection:bg-indigo-500 selection:text-white relative">

      {/* =========================================================================
          1. HERO SECTION: EDITORIAL & HUMAN-CRAFTED LAYOUT
      ========================================================================= */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 px-4 sm:px-6 lg:px-8 bg-[#090b10] border-b border-white/10 overflow-hidden">
        <div className="mx-auto max-w-7xl relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">

            {/* Left Column: Heading & Value Proposition */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span>JUSTSKILL &amp; Co. · Career &amp; Advisory Infrastructure</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-[#f8f7f4] tracking-tight leading-[1.1]">
                Real Skills. <br />
                <span className="text-amber-300">Verified Work.</span> <br />
                Direct Careers.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                <strong className="text-white font-semibold">JUSTSKILL &amp; Co.</strong> brings together students, experienced professionals, hiring companies, and independent consultants around real capability proofs, transparent hiring, and practical advisory.
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Link
                  to="/opportunities"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors shadow-sm"
                >
                  <span>Explore Opportunities</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/consultants"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 transition-colors hover:text-white"
                >
                  <span>Book Consultation</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </Link>
              </div>

              {/* Quick Jump References */}
              <div className="pt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[11px] mr-1">Jump to:</span>
                <Link to="/internships" className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] hover:text-white border border-white/10 transition-colors">
                  Internships
                </Link>
                <Link to="/jobs" className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] hover:text-white border border-white/10 transition-colors">
                  Jobs
                </Link>
                <Link to="/hackathons" className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] hover:text-white border border-white/10 transition-colors">
                  Hackathons
                </Link>
                <Link to="/companies" className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] hover:text-white border border-white/10 transition-colors">
                  Companies
                </Link>
                <Link to="/resume-builder" className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] hover:text-white border border-white/10 transition-colors">
                  Resume Builder
                </Link>
              </div>
            </div>

            {/* Right Column: Clean Editorial Platform Frame */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/12 bg-[#111520] p-3 shadow-2xl">
                <img
                  src={sitePanelImage}
                  alt="Students collaborating beneath a JUSTSKILL platform preview showing skill benchmarks, opportunities, consulting practices, and verified partners"
                  className="block aspect-[3/2] w-full rounded-2xl object-cover"
                  fetchPriority="high"
                />
                <div className="px-2 pt-3 pb-1 flex items-center justify-between gap-4 text-xs text-slate-400">
                  <span>Built for students, professionals, companies &amp; advisors</span>
                  <Link to="/register" className="font-semibold text-amber-300 hover:text-amber-200 shrink-0">
                    Join free →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. TRUST & AUDIENCE STRIP
      ========================================================================= */}
      <section className="py-5 bg-[#0c0f17] border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400 font-semibold text-center md:text-left">
              Dedicated Portals For
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {[
                { label: 'Students', to: '/portal/student' },
                { label: 'Professionals', to: '/portal/professional' },
                { label: 'Companies', to: '/portal/company' },
                { label: 'Consultants', to: '/portal/consultant' },
                { label: 'Clients', to: '/portal/client' },
              ].map((aud) => (
                <Link
                  key={aud.label}
                  to={aud.to}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/[0.04] text-slate-200 border border-white/10 hover:border-amber-400/50 hover:text-white transition-colors"
                >
                  {aud.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. FOUR CORE ECOSYSTEMS: HIGH-LEVEL REFERENCE OVERVIEW
      ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#090b10] border-b border-white/10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-mono uppercase text-amber-300 font-semibold tracking-widest">
              The Four Pillars
            </span>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-[#f8f7f4] mt-2">
              Everything in <span className="text-amber-300">JUSTSKILL &amp; Co.</span>
            </h2>
            <p className="mt-3 text-base text-slate-400">
              A unified infrastructure combining capability benchmarks, opportunity matching, expert consulting, and freelance execution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Pillar 1: LEARN */}
            <div className="card-interactive p-7 rounded-3xl flex flex-col justify-between group">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-white/[0.05] text-amber-300 border border-white/10 flex items-center justify-center mb-5">
                  <Brain className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-slate-400 font-semibold tracking-wider uppercase">01 / Learn</span>
                <h3 className="text-xl font-bold text-white mt-1 mb-2">LEARN</h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  Master real-world technical skills through assessments, workshops, and certified learning resources.
                </p>
                <div className="space-y-1.5 text-xs text-slate-400 font-medium">
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Skill Assessments</div>
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Industry Workshops</div>
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> ATS Resume Builder</div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10">
                <Link to="/skills" className="text-sm font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1.5">
                  <span>Explore Learning</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Pillar 2: OPPORTUNITIES */}
            <div className="card-interactive p-7 rounded-3xl flex flex-col justify-between group">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-white/[0.05] text-amber-300 border border-white/10 flex items-center justify-center mb-5">
                  <Briefcase className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-slate-400 font-semibold tracking-wider uppercase">02 / Work</span>
                <h3 className="text-xl font-bold text-white mt-1 mb-2">OPPORTUNITIES</h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  Discover curated internships, full-time career roles, and innovative competitions matching your capability profile.
                </p>
                <div className="space-y-1.5 text-xs text-slate-400 font-medium">
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Internships (14 Domains)</div>
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Full-Time &amp; Remote Jobs</div>
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Hackathons &amp; Competitions</div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10">
                <Link to="/opportunities" className="text-sm font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1.5">
                  <span>Explore Opportunities</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Pillar 3: CONSULTING */}
            <div className="card-interactive p-7 rounded-3xl flex flex-col justify-between group">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-white/[0.05] text-amber-300 border border-white/10 flex items-center justify-center mb-5">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-slate-400 font-semibold tracking-wider uppercase">03 / Advise</span>
                <h3 className="text-xl font-bold text-white mt-1 mb-2">CONSULTING</h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  Access top advisors across Business, Legal, Technology, Marketing, HR, and Career strategies.
                </p>
                <div className="space-y-1.5 text-xs text-slate-400 font-medium">
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> 6 Multidisciplinary Labs</div>
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> 1:1 Strategic Appointments</div>
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Retainers &amp; Enterprise Advisory</div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10">
                <Link to="/services" className="text-sm font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1.5">
                  <span>Explore Consulting</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Pillar 4: FREELANCING */}
            <div className="card-interactive p-7 rounded-3xl flex flex-col justify-between group">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-white/[0.05] text-amber-300 border border-white/10 flex items-center justify-center mb-5">
                  <Zap className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-slate-400 font-semibold tracking-wider uppercase">04 / Deliver</span>
                <h3 className="text-xl font-bold text-white mt-1 mb-2">FREELANCING</h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  Take on milestone-based freelance contracts or hire verified talent with secure escrow releases.
                </p>
                <div className="space-y-1.5 text-xs text-slate-400 font-medium">
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Project-Based Sprints</div>
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Verified Talent Profiles</div>
                  <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Milestone Escrow Payments</div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10">
                <Link to="/opportunities" className="text-sm font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1.5">
                  <span>Explore Freelancing</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. CONSULTING SERVICES DIRECTORY (6 PRACTICE LABS)
      ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0c0f17] border-b border-white/10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-mono uppercase text-amber-300 font-semibold tracking-widest">
                Specialized Practice Areas
              </span>
              <h2 className="text-3xl sm:text-4xl font-heading font-bold text-[#f8f7f4] mt-2">
                Multidisciplinary Consulting Labs
              </h2>
              <p className="text-base text-slate-400 mt-2 max-w-2xl">
                On-demand and retainer expertise delivered by senior practitioners across six essential corporate domains.
              </p>
            </div>
            <Link
              to="/services"
              className="text-sm font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1.5 shrink-0"
            >
              <span>View All 6 Practices</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(CONSULTING_SERVICES || []).slice(0, 6).map((srv) => {
              const iconMap = {
                TrendingUp,
                Scale,
                Cpu,
                BarChart3,
                Users,
                GraduationCap,
              };
              const IconComponent = iconMap[srv.icon] || TrendingUp;

              return (
                <div
                  key={srv.id}
                  className="card-interactive p-7 rounded-3xl flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-white/[0.05] border border-white/10 text-amber-300 flex items-center justify-center">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-200 bg-white/[0.04] border border-white/10 px-2.5 py-1 rounded-lg">
                        {srv.startingFee || '$150/hr'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white">
                      {srv.title}
                    </h3>
                    <p className="text-sm text-slate-400 mt-2 leading-relaxed line-clamp-2">
                      {srv.tagline || srv.overview || 'Expert guidance and actionable blueprints.'}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(srv.servicesIncluded || []).slice(0, 3).map((item, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-xs text-slate-300 font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-500 font-medium">Practice Lab</span>
                    <Link
                      to={`/services/${srv.id}`}
                      className="text-xs font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1"
                    >
                      <span>Explore Practice</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. OPPORTUNITY MARKETPLACE: INTERACTIVE SEARCH & REFERENCE
      ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#090b10] border-b border-white/10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs font-mono uppercase text-amber-300 font-semibold tracking-widest">
              Live Opportunities
            </span>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-[#f8f7f4] mt-2">
              Discover Internships, Jobs &amp; Hackathons
            </h2>
            <p className="mt-2 text-base text-slate-400">
              Filter through verified positions across startups and technology enterprises.
            </p>
          </div>

          {/* Interactive Search & Type Filter */}
          <div className="max-w-3xl mx-auto mb-10 p-2 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row items-center gap-2">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by role, company, or skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-black/40 text-white rounded-xl border border-white/10 focus:outline-none focus:border-amber-400 placeholder:text-slate-500"
              />
            </div>
            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              {['All', 'Internship', 'Job', 'Hackathon', 'Freelance'].map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedType(t)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedType.toLowerCase() === t.toLowerCase()
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/[0.04] text-slate-300 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Live Opportunities Feed */}
          {opportunitiesLoading ? (
            <div className="p-10 rounded-3xl bg-white/[0.03] border border-white/10 text-center text-sm text-slate-400">
              Loading live opportunities...
            </div>
          ) : filteredOpportunities.length === 0 ? (
            <div className="p-10 rounded-3xl bg-white/[0.03] border border-white/10 text-center space-y-2">
              <p className="text-sm font-semibold text-white">No live opportunities posted yet</p>
              <p className="text-xs text-slate-400">Opportunities published by verified companies will appear here automatically.</p>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredOpportunities.slice(0, 8).map((opp) => {
              const tags = Array.isArray(opp.skills) ? opp.skills : Array.isArray(opp.tags) ? opp.tags : [];
              const oppType = String(opp.type || 'opportunity').toLowerCase();
              const linkTo = oppType === 'hackathon' ? `/hackathons/${opp.id}` : oppType === 'job' ? '/jobs' : oppType === 'internship' ? '/internships' : '/opportunities';
              return (
              <div
                key={opp.id}
                className="card-interactive p-6 rounded-3xl flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-white/[0.05] text-amber-300 border border-white/10 capitalize">
                      {opp.type}
                    </span>
                    {opp.duration && (
                      <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {opp.duration}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white leading-snug">
                    {opp.title}
                  </h3>
                  <div className="text-xs text-slate-400 font-medium mt-1">{opp.company}</div>

                  <div className="mt-4 pt-3 border-t border-white/10 space-y-1 text-xs text-slate-300">
                    {(opp.stipend || opp.salary) && (
                      <div className="font-semibold text-emerald-400 font-mono text-sm">{opp.stipend || opp.salary}</div>
                    )}
                    {opp.location && (
                      <div className="flex items-center gap-1 text-slate-400">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{opp.location}</span>
                      </div>
                    )}
                  </div>

                  {tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {tags.slice(0, 4).map((tg, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-xs text-slate-300 font-medium">
                          {tg}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">{opp.deadline || 'Open'}</span>
                  <Link
                    to={linkTo}
                    className="text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 px-3.5 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>Apply</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
              );
            })}
          </div>
          )}

          <div className="mt-12 text-center">
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors"
            >
              <span>Browse All Opportunities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. CAPABILITY OS: ATS CHECKER & JUSTSKILL SCORE
      ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0c0f17] border-b border-white/10">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

            {/* Left: ATS Resume Checker Preview */}
            <div className="lg:col-span-6 card-interactive p-8 rounded-3xl group">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-slate-300 text-xs font-medium mb-4">
                <FileText className="w-3.5 h-3.5 text-amber-300" />
                <span>Tool 01 · Resume Check</span>
              </div>

              <h3 className="text-2xl font-heading font-bold text-white">
                ATS Resume Compatibility Scanner
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Parse and score your CV against real ATS algorithms before applying. Get actionable keyword recommendations and readability checks.
              </p>

              {/* Interactive Simulator Box */}
              <div className="mt-6 p-5 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-950 flex flex-col items-center justify-center shrink-0">
                    <span className="text-xl font-extrabold leading-none">{atsScore}</span>
                    <span className="text-[9px] uppercase tracking-wider font-bold">/ 100</span>
                  </div>
                  <div>
                    <div className="text-xs font-mono uppercase text-slate-400 font-semibold">Simulator Score</div>
                    <div className="text-xs text-emerald-400 font-semibold mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Passed 18 Core Keyword Audits
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleSimulateScore}
                  disabled={isSimulating}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-white/10 hover:bg-white/20 border border-white/15 transition-colors shrink-0"
                >
                  {isSimulating ? 'Analyzing...' : 'Simulate Match'}
                </button>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-400">4 Executive ATS Templates included</span>
                <Link
                  to="/resume-builder"
                  className="text-xs font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1"
                >
                  <span>Open Resume Builder</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Right: JUSTSKILL Score Benchmark */}
            <div className="lg:col-span-6 card-interactive p-8 rounded-3xl group">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] text-slate-300 border border-white/10 text-xs font-medium mb-4">
                <Brain className="w-3.5 h-3.5 text-amber-300" />
                <span>Tool 02 · Capability Benchmark</span>
              </div>

              <h3 className="text-2xl font-heading font-bold text-white">
                The JUSTSKILL Capability Score
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Benchmark your professional standing across five core dimensions: technical execution, communication, problem-solving, leadership, and portfolio validity.
              </p>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { label: 'Technical Depth', val: '88%' },
                  { label: 'Problem Solving', val: '85%' },
                  { label: 'Communication', val: '86%' },
                  { label: 'Project Proof', val: '92%' },
                  { label: 'Overall Rank', val: 'Tier-1' },
                ].map((m, i) => (
                  <div key={i} className="p-3 rounded-xl bg-black/30 border border-white/10 text-center">
                    <div className="text-xs text-slate-400 font-medium">{m.label}</div>
                    <div className="text-base font-bold text-amber-300 mt-0.5">{m.val}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-400">Benchmarked on 14 technical domains</span>
                <Link
                  to="/skills"
                  className="text-xs font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1"
                >
                  <span>Calculate Your Score</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* =========================================================================
          7. ROLE PORTALS: 6 ACCESS WORKSPACES
      ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#090b10] border-b border-white/10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-mono uppercase text-amber-300 font-semibold tracking-widest">
              Dedicated Workspaces
            </span>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-[#f8f7f4] mt-2">
              Six Specialized Role Environments
            </h2>
            <p className="mt-2 text-base text-slate-400">
              Explore the tools and services available to each member type.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                role: 'student',
                label: 'Student Portal',
                desc: 'Apply for internships, submit hackathon projects, analyze resumes, and earn verified certificates.',
                icon: GraduationCap,
                badge: 'Career Accelerator',
              },
              {
                role: 'professional',
                label: 'Professional Portal',
                desc: 'Access senior engineering roles, bid on technical consulting sprints, and showcase verified proof of work.',
                icon: Users,
                badge: 'Senior Talent',
              },
              {
                role: 'company',
                label: 'Employer & Company Suite',
                desc: 'Post internships and jobs, screen applicant pipelines, download candidate portfolios, and host hackathons.',
                icon: Building2,
                badge: 'Hiring OS',
              },
              {
                role: 'consultant',
                label: 'Consultant Practice OS',
                desc: 'Manage advisory availability, set consultation fees, host 1:1 strategy calls, and track monthly earnings.',
                icon: UserCheck,
                badge: 'Advisory Suite',
              },
              {
                role: 'client',
                label: 'Client Engagement Portal',
                desc: 'Book multidisciplinary consultations, track project milestones, release escrow funds, and download tax invoices.',
                icon: ShieldCheck,
                badge: 'Enterprise Client',
              },
              {
                role: 'admin',
                label: 'Super Admin Console',
                desc: 'Platform governance, verify companies and consultants, approve postings, inspect security audit logs and revenue.',
                icon: Shield,
                badge: 'Administration',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.role}
                  to={`/portal/${item.role}`}
                  className="card-interactive p-7 rounded-3xl flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-white/[0.05] text-amber-300 border border-white/10 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300">
                        {item.badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white">{item.label}</h3>
                    <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-amber-300">
                    <span>Open workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          8. FOUNDER SPOTLIGHT
      ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0c0f17] border-b border-white/10">
        <div className="mx-auto max-w-7xl">
          <div className="card-interactive p-8 sm:p-12 rounded-3xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

              {/* Founder Image & Credential */}
              <div className="lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start">
                <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
                  <img
                    src={founderImage}
                    alt="Nikhil Kumar - Founder & CEO"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                </div>

                <div className="mt-5">
                  <h3 className="text-2xl font-heading font-bold text-white">Nikhil Kumar</h3>
                  <div className="text-sm font-semibold text-amber-300 mt-0.5">Founder &amp; Chief Executive Officer</div>
                  <div className="text-xs text-slate-400 font-mono mt-1">JUSTSKILL &amp; Co.</div>
                </div>

                {/* LinkedIn Reference */}
                <div className="mt-4">
                  <a
                    href="https://www.linkedin.com/in/nikhil-kumar-ab1490376"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#0A66C2] hover:bg-[#004182] transition-colors"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0 0-3.28 1.64 1.64 0 0 0 0 3.28m1.4 9.74v-8.37H5.06v8.37h2.8z" />
                    </svg>
                    <span>Connect on LinkedIn</span>
                  </a>
                </div>
              </div>

              {/* Founder Statement */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-slate-300 text-xs font-medium">
                  <Compass className="w-3.5 h-3.5 text-amber-300" />
                  <span>Founder's Perspective</span>
                </div>

                <blockquote className="text-xl sm:text-2xl font-heading font-medium text-slate-100 leading-relaxed italic border-l-4 border-amber-400 pl-5">
                  "Skills become meaningful only when they translate into real opportunities. JUSTSKILL &amp; Co. was built to close the gap between ambition and enterprise demand."
                </blockquote>

              </div>

            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          9. COMMUNITY VOICES & KNOWLEDGE INSIGHTS
      ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#090b10] border-b border-white/10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-mono uppercase text-amber-300 font-semibold tracking-widest">
              Community &amp; Insights
            </span>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-[#f8f7f4] mt-2">
              Proven Outcomes Across the Ecosystem
            </h2>
            <p className="mt-2 text-base text-slate-400">
              Hear from candidates, hiring managers, and explore recent thought leadership articles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote: 'The JUSTSKILL Score benchmark made my profile stand out immediately. I secured an AI research internship within two weeks.',
                author: 'Ananya Sharma',
                role: 'Student, IIIT (Score: 84/100)',
              },
              {
                quote: 'We stopped sifting through thousands of generic resumes. JUSTSKILL pre-filters verified engineers with proof of work.',
                author: 'Aarav Mehta',
                role: 'VP of Talent, Nexus AI Cloud',
              },
              {
                quote: 'The multidisciplinary consulting ecosystem allows senior architects like me to advise high-growth startups on clear retainers.',
                author: 'Dr. Rajesh Nair',
                role: 'Principal Technology Consultant',
              },
            ].map((t, idx) => (
              <div key={idx} className="card-interactive p-7 rounded-3xl flex flex-col justify-between group">
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed italic">"{t.quote}"</p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/10">
                  <div className="text-sm font-bold text-white">{t.author}</div>
                  <div className="text-xs text-slate-400">{t.role}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Insights Link */}
          <div className="mt-12 p-6 rounded-3xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-white">Explore the JUSTSKILL Knowledge Hub</div>
              <div className="text-xs text-slate-400 mt-0.5">Articles on AI Search visibility, ATS optimization, and hiring frameworks.</div>
            </div>
            <Link
              to="/resources"
              className="px-6 py-2.5 rounded-full text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors shrink-0"
            >
              Read Resources →
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          10. NEWSLETTER & CLOSING CONCLUDING CALL TO ACTION
      ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0c0f17] border-b border-white/10">
        <div className="mx-auto max-w-4xl card-interactive p-8 sm:p-12 rounded-3xl text-center">
          <span className="text-xs font-mono uppercase text-amber-300 font-semibold tracking-widest">
            Stay Connected
          </span>
          <h3 className="text-2xl sm:text-3xl font-heading font-bold text-[#f8f7f4] mt-2">
            The JUSTSKILL Opportunity Dispatch
          </h3>
          <p className="mt-2 text-sm text-slate-400 max-w-lg mx-auto">
            Weekly digest of verified internships, hackathon deadlines, consulting case studies, and career benchmarks.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="mt-6 max-w-md mx-auto flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              placeholder="Enter your corporate or university email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="flex-1 px-4 py-3 rounded-full text-sm bg-black/40 text-white border border-white/15 focus:outline-none focus:border-amber-400 placeholder:text-slate-500"
              required
            />
            <button
              type="submit"
              className="px-8 py-3 rounded-full text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors"
            >
              Subscribe
            </button>
          </form>

          {newsletterSubscribed && (
            <div className="mt-3 text-xs font-semibold text-emerald-400">
              ✓ Thank you! You have been subscribed to the weekly opportunity dispatch.
            </div>
          )}
        </div>
      </section>

      {/* Concluding Grand CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-[#090b10] text-white text-center border-t border-white/10">
        <div className="mx-auto max-w-4xl space-y-6">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-300 font-semibold">
            Connect Skills with Real Opportunities
          </span>

          <h2 className="text-3xl sm:text-5xl font-heading font-bold text-[#f8f7f4] tracking-tight leading-tight">
            Ready to <span className="text-amber-300">Build, Compete, or Consult?</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Join students, professionals, and organizations scaling real capability within JUSTSKILL &amp; Co.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/opportunities"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors"
            >
              Explore Opportunities →
            </Link>

            <Link
              to="/consultants"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full text-sm font-bold text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 hover:text-white transition-colors"
            >
              Book Consultation →
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
