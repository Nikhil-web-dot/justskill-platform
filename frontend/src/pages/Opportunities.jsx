import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { submitOpportunityApplication } from '../utils/applicationApi';
import {
  Sparkles,
  Search,
  GraduationCap,
  Briefcase,
  Trophy,
  Award,
  Layers,
  CheckCircle2,
  ArrowRight,
  Filter,
  Bookmark,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
} from 'lucide-react';
import { fetchCompanyOpportunities } from '../utils/opportunityApi';

export default function Opportunities() {
  const { refreshNotifications } = useAuth();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [appliedModal, setAppliedModal] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [applicationError, setApplicationError] = useState('');
  const [companyOpportunities, setCompanyOpportunities] = useState([]);
  const [opportunitiesLoading, setOpportunitiesLoading] = useState(true);
  const [opportunitiesError, setOpportunitiesError] = useState('');

  useEffect(() => {
    let active = true;
    fetchCompanyOpportunities().then((items) => { if (active) setCompanyOpportunities(items); })
      .catch((error) => { if (active) setOpportunitiesError(error.message); })
      .finally(() => { if (active) setOpportunitiesLoading(false); });
    return () => { active = false; };
  }, []);

  const search = searchQuery.trim().toLowerCase();
  const matchesSearch = (item) => !search || [item.title, item.company, item.description, item.department, ...(item.skills || [])]
    .filter(Boolean).some((value) => String(value).toLowerCase().includes(search));
  const internships = companyOpportunities.filter((item) => item.type === 'internship' && matchesSearch(item));
  const jobs = companyOpportunities.filter((item) => item.type === 'job' && matchesSearch(item));
  const hackathons = companyOpportunities.filter((item) => item.type === 'hackathon' && matchesSearch(item));

  const applyToOpportunity = async (opportunity, type) => {
    setApplyingId(opportunity.id);
    setApplicationError('');
    try {
      const result = await submitOpportunityApplication(opportunity, type);
      setAppliedModal({ ...opportunity, emailSent: result.emailSent });
      await refreshNotifications();
    } catch (error) {
      setApplicationError(error.message);
    } finally {
      setApplyingId(null);
    }
  };

  const workshops = [
    {
      id: 'ws-01',
      title: 'Full Stack Generative AI & Vector Databases Masterclass',
      host: 'JUSTSKILL Tech Labs & Dr. Rajesh Nair',
      date: 'Oct 18, 2026',
      time: '04:00 PM - 07:00 PM IST',
      type: 'Live Virtual Workshop',
      fee: 'Free for Students',
      skills: ['LangChain', 'FastAPI', 'Pinecone', 'React 19'],
    },
    {
      id: 'ws-02',
      title: 'Venture Capital Term Sheet & Corporate Law Bootcamp',
      host: 'JUSTSKILL Advisory & Adv. Meenakshi Sundaram',
      date: 'Oct 25, 2026',
      time: '11:00 AM - 02:00 PM IST',
      type: 'Interactive Masterclass',
      fee: 'Certificate Included',
      skills: ['Term Sheets', 'Due Diligence', 'Shareholders Agreements'],
    },
  ];

  const projects = [
    {
      id: 'proj-01',
      title: 'Autonomous Context Authority™ Crawler for Multi-LLM Indexing',
      company: 'Nexus AI Cloud Solutions',
      duration: '4 Weeks Sprint',
      stipend: '₹25,000 Milestone Grant',
      mentor: 'Principal AI Architect',
      skills: ['Python', 'Asyncio', 'Vector DBs', 'OpenAI API'],
    },
    {
      id: 'proj-02',
      title: 'Low-Latency Microservices Gateway with Zero-Trust Authentication',
      company: 'FinMetric Global Systems',
      duration: '6 Weeks Sprint',
      stipend: '₹30,000 Milestone Grant',
      mentor: 'VP of Engineering',
      skills: ['Go / Node.js', 'Redis', 'Docker', 'JWT / OAuth2'],
    },
  ];

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#070913] text-slate-100 animate-fade-in-up">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full badge-pill-indigo mb-3 text-xs font-mono font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Central Opportunity Marketplace</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-white">
            Discover Your Next <span className="text-gradient-brand">Big Leap</span>
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            Explore verified internships, high-growth jobs, national hackathons, expert workshops, and real-world industry projects.
          </p>
        </div>

        {/* Search & Tabs */}
        {applicationError && <p role="alert" className="mb-4 rounded-xl bg-rose-950/50 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">{applicationError} {applicationError.includes('sign in') && <Link to="/login" className="font-semibold underline text-white">Sign in</Link>}</p>}
        {opportunitiesError && <p role="alert" className="mb-4 rounded-xl bg-rose-950/50 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">{opportunitiesError}</p>}
        <div className="mb-10 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title, skills, technology, company, or domain..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 shadow-lg backdrop-blur-md"
              />
            </div>
          </div>

          {/* Opportunity Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4 text-xs font-medium">
            {[
              { id: 'all', label: 'All Opportunities' },
              { id: 'internships', label: `Internships (${internships.length})` },
              { id: 'jobs', label: `Jobs & Hiring (${jobs.length})` },
              { id: 'hackathons', label: `Hackathons (${hackathons.length})` },
              { id: 'workshops', label: `Workshops (${workshops.length})` },
              { id: 'projects', label: `Industry Projects (${projects.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl transition-all ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-600/30'
                    : 'bg-white/5 text-slate-400 hover:text-white border border-white/10 hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Opportunities List */}
        <div className="space-y-6">
          {opportunitiesLoading && <p className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-sm text-slate-400">Loading company opportunities…</p>}
          {!opportunitiesLoading && !opportunitiesError && companyOpportunities.length === 0 && <p className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-sm text-slate-400">No companies have posted jobs, internships, or hackathons yet.</p>}
          {/* Internships Section */}
          {(activeTab === 'all' || activeTab === 'internships') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-indigo-400" />
                  <span>Featured Internships</span>
                </h2>
                <Link to="/internships" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:underline">
                  View Internships Marketplace →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {internships.map((item) => (
                  <div key={item.id} className="card-interactive p-6 rounded-3xl flex flex-col justify-between group">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full badge-pill-indigo font-bold">
                          {item.category}
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400">{item.stipend}</span>
                      </div>
                      <Link to={`/internships/${item.id}`} className="mt-1 block text-base font-bold text-white group-hover:text-indigo-300 transition-colors">{item.title}</Link>
                      <p className="text-xs font-medium text-slate-400 mt-0.5">{item.company} • {item.workMode}</p>
                      <p className="text-xs text-slate-300 mt-2 line-clamp-2">{item.description}</p>

                      <div className="mt-4 flex flex-wrap gap-1">
                        {item.skills.slice(0, 3).map((s, idx) => (
                          <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-400">Deadline: {item.deadline}</span>
                      <button
                        onClick={() => applyToOpportunity(item, 'internship')}
                        disabled={applyingId === item.id}
                        className="btn-glow px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-xs"
                      >
                        {applyingId === item.id ? 'Submitting…' : '1-Click Apply'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Jobs Section */}
          {(activeTab === 'all' || activeTab === 'jobs') && (
            <div className="space-y-4 pt-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-cyan-400" />
                  <span>High-Impact Job Openings</span>
                </h2>
                <Link to="/jobs" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 hover:underline">
                  View Full Job Portal →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {jobs.map((job) => (
                  <div key={job.id} className="card-interactive p-6 rounded-3xl flex flex-col justify-between group">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full badge-pill-cyan font-bold">
                          {job.department}
                        </span>
                        <span className="text-xs font-mono font-bold text-cyan-400">{job.salary}</span>
                      </div>
                      <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">{job.title}</h3>
                      <p className="text-xs font-medium text-slate-400 mt-0.5">{job.company} • {job.location} • {job.experience}</p>
                      <p className="text-xs text-slate-300 mt-2">{job.description}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-400">{job.applicantsCount} Applicants</span>
                      <button
                        onClick={() => applyToOpportunity(job, 'job')}
                        disabled={applyingId === job.id}
                        className="btn-glow px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 transition-all shadow-xs"
                      >
                        {applyingId === job.id ? 'Submitting…' : 'Apply for Job'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hackathons Section */}
          {(activeTab === 'all' || activeTab === 'hackathons') && (
            <div className="space-y-4 pt-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <span>Live & Upcoming Hackathons</span>
                </h2>
                <Link to="/hackathons" className="text-xs font-semibold text-amber-400 hover:text-amber-300 hover:underline">
                  View Hackathon Hub →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {hackathons.map((h) => (
                  <div key={h.id} className="card-interactive p-6 rounded-3xl flex flex-col justify-between group">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-bold border border-amber-500/30">
                          {h.status}
                        </span>
                        <span className="text-xs font-mono text-slate-400">{h.teamSize}</span>
                      </div>
                      <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">{h.title}</h3>
                      <p className="text-xs text-slate-300 mt-1">{h.theme}</p>
                      <div className="mt-3 text-xs font-mono font-bold text-emerald-400">
                        Prize: {h.prizePool}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-400">{h.eventDate}</span>
                      <Link
                        to={`/hackathons/${h.id}`}
                        className="btn-glow px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 transition-all shadow-xs"
                      >
                        Register Team
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Workshops & Projects */}
          {(activeTab === 'all' || activeTab === 'workshops' || activeTab === 'projects') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
              <div className="p-6 rounded-3xl card-interactive space-y-4">
                <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-400" />
                  <span>Certified Workshops & Masterclasses</span>
                </h3>
                {workshops.map((ws) => (
                  <div key={ws.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/30 transition-all">
                    <div className="text-xs font-bold text-white">{ws.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">By {ws.host}</div>
                    <div className="mt-2 flex items-center justify-between text-xs font-mono text-purple-300">
                      <span>{ws.date} • {ws.time}</span>
                      <button
                        onClick={() => applyToOpportunity({ ...ws, company: ws.host }, 'other')}
                        disabled={applyingId === ws.id}
                        className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-[11px] transition-colors"
                      >
                        {applyingId === ws.id ? 'Registering…' : 'Register Free'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-3xl card-interactive space-y-4">
                <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-400" />
                  <span>Real-World Industry Projects</span>
                </h3>
                {projects.map((pr) => (
                  <div key={pr.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-all">
                    <div className="text-xs font-bold text-white">{pr.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Company: {pr.company} • Mentor: {pr.mentor}</div>
                    <div className="mt-2 flex items-center justify-between text-xs font-mono text-emerald-400">
                      <span>{pr.stipend} ({pr.duration})</span>
                      <button
                        onClick={() => applyToOpportunity(pr, 'other')}
                        disabled={applyingId === pr.id}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] transition-colors"
                      >
                        {applyingId === pr.id ? 'Submitting…' : 'Submit Proposal'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 1-Click Application Success Modal */}
        {appliedModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="w-full max-w-md p-6 rounded-3xl bg-[#0c0f1d] border border-white/15 shadow-2xl text-center space-y-4 animate-in fade-in zoom-in duration-200">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-heading font-bold text-white">
                Application Successfully Submitted!
              </h3>
              <p className="text-xs text-slate-300">
                Your submission for <strong className="text-white">{appliedModal.title}</strong> at <strong className="text-white">{appliedModal.company}</strong> has been saved.
              </p>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-400">
                A notification was added to your account. {appliedModal.emailSent ? 'A confirmation email was sent.' : 'Email confirmation is unavailable; check your SMTP settings.'}
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setAppliedModal(null)}
                  className="w-full px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-all border border-white/10"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
