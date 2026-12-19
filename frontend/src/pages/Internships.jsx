import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { submitOpportunityApplication } from '../utils/applicationApi';
import {
  GraduationCap,
  Search,
  MapPin,
  Clock,
  DollarSign,
  CheckCircle2,
  Bookmark,
  Sparkles,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { fetchCompanyOpportunities } from '../utils/opportunityApi';

const CATEGORIES = [
  'All',
  'Software Development',
  'Web Development',
  'AI/ML',
  'Data Science',
  'IoT',
  'Embedded Systems',
  'Robotics',
  'Cybersecurity',
  'Business',
  'Marketing',
  'Finance',
  'Legal',
  'HR',
];

export default function Internships() {
  const { user, refreshNotifications } = useAuth();
  const [selectedCat, setSelectedCat] = useState('All');
  const [workMode, setWorkMode] = useState('all');
  const [search, setSearch] = useState('');
  const [appliedItem, setAppliedItem] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [applicationError, setApplicationError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    fetchCompanyOpportunities('internship').then((items) => { if (active) setInternships(items); })
      .catch((error) => { if (active) setLoadError(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const applyForInternship = async (item) => {
    setApplyingId(item.id);
    setApplicationError('');
    try {
      const result = await submitOpportunityApplication(item, 'internship');
      setEmailSent(result.emailSent);
      setAppliedItem(item);
      await refreshNotifications();
    } catch (error) {
      setApplicationError(error.message);
    } finally {
      setApplyingId(null);
    }
  };

  const filtered = internships.filter((item) => {
    const category = item.category || '';
    const matchesCat = selectedCat === 'All' || category.toLowerCase().includes(selectedCat.toLowerCase()) || selectedCat.toLowerCase().includes(category.toLowerCase());
    const matchesMode = workMode === 'all' || (item.workMode || '').toLowerCase() === workMode.toLowerCase();
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) || item.company.toLowerCase().includes(search.toLowerCase()) || item.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    return matchesCat && matchesMode && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-indigo mb-3 text-xs font-mono font-semibold">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
            <span>Dedicated Internship Platform</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-slate-900">
            Launch Your Career with Premier Internships
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            High-stipend verified internships across AI, DeepTech, Web, IoT, Business, Marketing, and Legal consulting.
          </p>
        </div>

        {/* Search & Mode Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search internship role, required skills (e.g. Python, PyTorch, React)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 shadow-sm"
            />
          </div>
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 focus:outline-none focus:border-indigo-500 shadow-sm"
          >
            <option value="all">All Work Modes (Remote / Hybrid / Onsite)</option>
            <option value="remote">Remote Only</option>
            <option value="hybrid">Hybrid Only</option>
            <option value="onsite">Onsite Only</option>
          </select>
        </div>

        {/* 14 Category Horizontal Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-8 text-xs font-medium scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all ${
                selectedCat === cat
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Internships Grid */}
        {applicationError && <p role="alert" className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{applicationError} {applicationError.includes('sign in') && <Link to="/login" className="font-semibold underline">Sign in</Link>}</p>}
        {loadError && <p role="alert" className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{loadError}</p>}
        {loading ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Loading company internship posts…</p> : !loadError && filtered.length === 0 ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">No company internship posts match your search yet.</p> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="card-premium p-6 rounded-3xl flex flex-col justify-between"
            >
              {item.banner && <img src={item.banner} alt={`${item.title} banner`} className="mb-5 h-36 w-full rounded-2xl object-cover" />}
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    {item.companyLogo ? <img src={item.companyLogo} alt={item.company} className="w-10 h-10 rounded-xl object-cover border border-slate-200" /> : <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200" aria-hidden="true" />}
                    <div>
                      <div className="text-xs font-bold text-slate-900">{item.company}</div>
                      <div className="text-[11px] text-slate-500">{item.location}</div>
                    </div>
                  </div>
                  {item.workMode && <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-100">{item.workMode}</span>}
                </div>

                <Link to={`/internships/${item.id}`} className="text-base font-bold text-slate-900 hover:text-indigo-700">{item.title}</Link>
                <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                  {item.description}
                </p>

                <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-mono space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Stipend:</span>
                    <span className="font-bold text-emerald-600">{item.stipend || 'Not specified'}</span>
                  </div>
                  {item.duration && <div className="flex justify-between"><span className="text-slate-500">Duration:</span><span className="text-slate-800">{item.duration}</span></div>}
                  {item.eligibility && <div className="flex justify-between"><span className="text-slate-500">Eligibility:</span><span className="max-w-[170px] truncate text-slate-700">{item.eligibility}</span></div>}
                  {item.internshipType && <div className="flex justify-between"><span className="text-slate-500">Type:</span><span className="text-slate-800">{item.internshipType}</span></div>}
                </div>

                <div className="mt-4 flex flex-wrap gap-1">
                  {item.skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-400">{item.deadline ? `Apply by: ${item.deadline}` : 'Recently posted'}</span>
                <Link to={`/internships/${item.id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-center text-[11px] font-semibold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-700">View details</Link>
                {user?.role === 'company' ? (
                  <span className="rounded-xl bg-slate-100 px-3 py-2 text-center text-[11px] font-semibold text-slate-500" title="Company accounts can host internships but cannot apply">For students</span>
                ) : (
                  <button
                    onClick={() => applyForInternship(item)}
                    disabled={applyingId === item.id}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all disabled:opacity-60"
                  >
                    {applyingId === item.id ? 'Submitting…' : 'Apply Now'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>}

        {/* Application Modal */}
        {appliedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-3xl bg-white border border-slate-200 shadow-2xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-heading font-bold text-slate-900">
                Application Received!
              </h3>
              <p className="text-xs text-slate-600">
                Your application for <strong>{appliedItem.title}</strong> at <strong>{appliedItem.company}</strong> was saved.
              </p>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                A notification was added to your account. {emailSent ? 'A confirmation email was sent.' : 'Email confirmation is unavailable; check your SMTP settings.'}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setAppliedItem(null)}
                  className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
