import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { submitOpportunityApplication } from '../utils/applicationApi';
import {
  Briefcase,
  Search,
  MapPin,
  Clock,
  DollarSign,
  CheckCircle2,
  Filter,
  Sparkles,
  Building2,
  TrendingUp,
} from 'lucide-react';
import { fetchCompanyOpportunities } from '../utils/opportunityApi';

export default function Jobs() {
  const { refreshNotifications } = useAuth();
  const [search, setSearch] = useState('');
  const [empType, setEmpType] = useState('all');
  const [appliedJob, setAppliedJob] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [applicationError, setApplicationError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    fetchCompanyOpportunities('job').then((items) => { if (active) setJobs(items); })
      .catch((error) => { if (active) setLoadError(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const applyForJob = async (job) => {
    setApplyingId(job.id);
    setApplicationError('');
    try {
      const result = await submitOpportunityApplication(job, 'job');
      setEmailSent(result.emailSent);
      setAppliedJob(job);
      await refreshNotifications();
    } catch (error) {
      setApplicationError(error.message);
    } finally {
      setApplyingId(null);
    }
  };

  const filtered = jobs.filter((job) => {
    const matchesEmp = empType === 'all' || (job.employmentType || '').toLowerCase().includes(empType.toLowerCase());
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase()) ||
      (job.department || '').toLowerCase().includes(search.toLowerCase()) ||
      job.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    return matchesEmp && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-cyan mb-3 text-xs font-mono font-semibold">
            <Briefcase className="w-3.5 h-3.5 text-cyan-600" />
            <span>Professional Career Portal</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-slate-900">
            Top-Tier Roles & High-Impact Careers
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            Connecting senior engineers, strategy consultants, product leaders, and specialists with verified enterprises.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="mb-8 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search job title, skills, or industry..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 shadow-sm"
            />
          </div>
          <select
            value={empType}
            onChange={(e) => setEmpType(e.target.value)}
            className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 focus:outline-none focus:border-cyan-500 shadow-sm"
          >
            <option value="all">All Employment Types (Full-time / Contract)</option>
            <option value="full-time">Full-time Only</option>
            <option value="part-time">Part-time Only</option>
            <option value="contract">Contract / Consulting Squad</option>
          </select>
        </div>

        {/* Jobs List */}
        {applicationError && <p role="alert" className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{applicationError} {applicationError.includes('sign in') && <Link to="/login" className="font-semibold underline">Sign in</Link>}</p>}
        {loadError && <p role="alert" className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{loadError}</p>}
        {loading ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Loading company job posts…</p> : !loadError && filtered.length === 0 ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">No company job posts match your search yet.</p> : <div className="space-y-4">
          {filtered.map((job) => (
            <div
              key={job.id}
              className="card-premium p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              {job.banner && <img src={job.banner} alt={`${job.title} banner`} className="h-36 w-full rounded-2xl object-cover md:h-24 md:w-36" />}
              <div className="flex items-start gap-4 flex-1">
                {job.companyLogo ? <img src={job.companyLogo} alt={job.company} className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0" /> : <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 shrink-0" aria-hidden="true" />}
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-700 font-bold border border-cyan-100">
                      {job.department}
                    </span>
                    <span className="text-xs text-slate-500">• {job.industry}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                  <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-slate-800">{job.company}</span>
                    <span>• {job.location}</span>
                    <span>• Exp: {job.experience}</span>
                    <span className="text-indigo-600 font-mono font-bold">{job.salary}</span>
                  </div>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 max-w-2xl">
                    {job.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {job.skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col items-end justify-between gap-3 shrink-0">
                <span className="text-[11px] font-mono text-slate-400">
                  {job.postedDate || 'Recently posted'}
                </span>
                <button
                  onClick={() => applyForJob(job)}
                  disabled={applyingId === job.id}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 shadow-sm transition-all disabled:opacity-60"
                >
                  {applyingId === job.id ? 'Submitting…' : 'Apply for Position'}
                </button>
              </div>
            </div>
          ))}
        </div>}

        {/* Modal */}
        {appliedJob && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-3xl bg-white border border-slate-200 shadow-2xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-cyan-50 text-cyan-600 border border-cyan-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-heading font-bold text-slate-900">
                Application received
              </h3>
              <p className="text-xs text-slate-600">
                Your application for <strong>{appliedJob.title}</strong> at <strong>{appliedJob.company}</strong> was saved.
              </p>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                A notification was added to your account. {emailSent ? 'A confirmation email was sent.' : 'Email confirmation is unavailable; check your SMTP settings.'}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setAppliedJob(null)}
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
