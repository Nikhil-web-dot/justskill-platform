import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Briefcase,
  Sparkles,
  Brain,
  CheckCircle2,
  Trophy,
  Users,
  Building2,
  TrendingUp,
  FileText,
  DollarSign,
  ArrowUpRight,
} from 'lucide-react';
import { CONSULTANTS } from '../data/mockData';
import { fetchCompanyOpportunities } from '../utils/opportunityApi';

export default function ProfessionalDashboard() {
  const { user } = useAuth();
  const { section } = useParams();
  const navigate = useNavigate();
  const activeTab = section || 'dashboard';
  const setActiveTab = (tabId) => navigate(tabId === 'dashboard' ? '/portal/professional' : `/portal/professional/${tabId}`);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    let active = true;
    fetchCompanyOpportunities('job').then((items) => { if (active) setJobs(items); }).catch(() => {});
    return () => { active = false; };
  }, []);

  const profile = ['professional', 'freelancer'].includes(user?.role) ? {
    ...user,
    title: user.title || user.profession || user.specialization || 'Professional',
    experience: user.experience || (user.yearsExperience ? `${user.yearsExperience} Years of Experience` : 'Experience not specified'),
    currentCompany: user.currentCompany || '',
    justskillScore: user.justskillScore || user.aiVisibilityScore || 0,
  } : {
    name: user?.name || 'Professional Account',
    title: user?.profession || 'Sign in with a professional account',
    experience: '',
    currentCompany: '',
    justskillScore: 0,
    skills: user?.skills || [],
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-7xl">
        {/* Top Header Card */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={profile.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
              alt={profile.name}
              className="w-18 h-18 rounded-2xl object-cover border-2 border-cyan-500 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-heading font-bold text-slate-900">{profile.name}</h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 font-bold border border-cyan-200">
                  Professional Account
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {profile.title} • {profile.experience}
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {(profile.skills || []).slice(0, 5).map((s, idx) => (
                  <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-gradient-to-r from-cyan-50 to-indigo-50 p-4 rounded-2xl border border-cyan-100">
            <Brain className="w-8 h-8 text-cyan-600 shrink-0" />
            <div>
              <div className="text-[10px] font-mono uppercase text-cyan-700 font-bold">Executive Skill Score</div>
              <div className="text-2xl font-heading font-extrabold text-slate-900">
                {profile.justskillScore || 0} <span className="text-xs text-slate-500 font-normal font-mono">/ 100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 mb-8 text-xs font-medium">
          {[
            { id: 'dashboard', label: 'Professional Dashboard' },
            { id: 'opportunities', label: 'Career Opportunities' },
            { id: 'portfolio', label: 'Portfolio' },
            { id: 'resume', label: 'Resume' },
            { id: 'assessments', label: 'Skill Assessment' },
            { id: 'networking', label: 'Networking' },
            { id: 'services', label: 'Career Services' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content: Professional Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <div className="text-xs font-mono uppercase text-cyan-700 font-bold">Executive Score</div>
              <div className="text-3xl font-heading font-extrabold text-slate-900 mt-2">{profile.justskillScore || 0} / 100</div>
              <p className="text-xs text-slate-500 mt-2">Verified across systems architecture &amp; leadership.</p>
            </div>
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <div className="text-xs font-mono uppercase text-indigo-700 font-bold">Matched Roles</div>
              <div className="text-3xl font-heading font-extrabold text-slate-900 mt-2">{jobs.length}</div>
              <p className="text-xs text-slate-500 mt-2">Active senior &amp; advisory opportunities.</p>
            </div>
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <div className="text-xs font-mono uppercase text-emerald-700 font-bold">Advisory Readiness</div>
              <div className="text-3xl font-heading font-extrabold text-slate-900 mt-2">Active</div>
              <p className="text-xs text-slate-500 mt-2">Eligible for executive sprints &amp; fractional leadership.</p>
            </div>
          </div>
        )}

        {/* Tab Content: Career Opportunities */}
        {activeTab === 'opportunities' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-heading font-bold text-slate-900">Career Opportunities</h3>
              <span className="text-xs text-slate-500 font-mono">Matched against your JUSTSKILL Score</span>
            </div>
            {jobs.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-sm text-slate-500">No company job posts are available yet.</p>}
            {jobs.map((job) => (
              <div key={job.id} className="card-premium p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono uppercase text-cyan-700 font-bold">{job.department}</div>
                  <h4 className="text-base font-bold text-slate-900 mt-0.5">{job.title}</h4>
                  <p className="text-xs text-slate-600">{job.company} • {job.location} • <strong className="text-indigo-600 font-mono">{job.salary}</strong></p>
                </div>
                <Link
                  to="/jobs"
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 transition-colors"
                >
                  1-Click Apply
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* Tab Content: Portfolio */}
        {activeTab === 'portfolio' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-heading font-bold text-slate-900">Executive Portfolio &amp; Case Studies</h3>
            {profile.portfolioUrl ? (
              <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-700 hover:underline">
                View Portfolio <ArrowUpRight className="w-4 h-4" />
              </a>
            ) : (
              <p className="text-xs text-slate-500">No portfolio links or case studies added yet.</p>
            )}
          </div>
        )}

        {/* Tab Content: Resume */}
        {activeTab === 'resume' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-heading font-bold text-slate-900">Executive Resume &amp; Capability Dossier</h3>
              <p className="text-xs text-slate-600 mt-1">Build, export, and benchmark your ATS-ready executive resume.</p>
            </div>
            <Link to="/resume-builder" className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-700">
              Open Resume Builder
            </Link>
          </div>
        )}

        {/* Tab Content: Skill Assessment */}
        {activeTab === 'assessments' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-heading font-bold text-slate-900">Skill Assessment &amp; Benchmarks</h3>
            {(profile.skills || []).length === 0 ? (
              <p className="text-xs text-slate-500">No skill assessments recorded yet. Add skills to your profile to get started.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span key={skill} className="px-3 py-1.5 rounded-xl bg-cyan-50 border border-cyan-200 text-xs font-semibold text-cyan-800">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Networking */}
        {activeTab === 'networking' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-heading font-bold text-slate-900">Executive &amp; Peer Networking</h3>
            <p className="text-xs text-slate-600">Connect with senior architects, hiring leaders, and JUSTSKILL advisory fellows.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/consultants" className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700">Browse Consultants</Link>
              <Link to="/companies" className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200">Explore Partner Companies</Link>
            </div>
          </div>
        )}

        {/* Tab Content: Career Services */}
        {activeTab === 'services' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-heading font-bold text-slate-900">Career Services &amp; Advisory Sprints</h3>
            <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-indigo-600 text-white font-bold">
                  Advisory Service
                </span>
                <h4 className="text-base font-bold text-slate-900 mt-1">
                  1:1 Executive Transition &amp; Fractional CTO Coaching
                </h4>
                <p className="text-xs text-slate-600">Book strategy sessions with JUSTSKILL senior partners.</p>
              </div>
              <Link to="/consultants" className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700">
                Book Consultation
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
