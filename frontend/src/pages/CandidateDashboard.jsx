import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  Award,
  CheckCircle2,
  BookOpen,
  Briefcase,
  TrendingUp,
  FileText,
  ExternalLink,
  Code2,
  Zap,
} from 'lucide-react';
import { fetchCompanyOpportunities } from '../utils/opportunityApi';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('portfolio');
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    let active = true;
    fetchCompanyOpportunities('job').then((items) => { if (active) setJobs(items); }).catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-[#07080f] text-slate-100">
      <div className="mx-auto max-w-7xl">
        {/* Top Header Card */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 md:p-8 rounded-3xl bg-gradient-to-r from-purple-950/40 via-[#0d1020] to-cyan-950/30 border border-purple-500/30 shadow-xl mb-8">
          <div className="flex items-center gap-5">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'}
              alt={user?.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-purple-400 shadow-lg shadow-purple-500/20"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-heading font-bold text-white">{user?.name || 'Ananya Sharma'}</h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Candidate Profile
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {user?.title || 'AI Search Visibility Engineer'} • {user?.education || 'B.Tech in Computer Science & AI'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 shadow-lg transition-all">
              Optimize AI Visibility Portfolio
            </button>
          </div>
        </div>

        {/* Candidate Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="p-5 rounded-2xl bg-[#0d0f1c] border border-white/10 flex flex-col justify-between">
            <div className="text-xs font-mono text-slate-400">AI Recruiter Visibility Score</div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-3xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                {user?.aiVisibilityScore || 94} / 100
              </span>
              <span className="text-xs font-medium text-emerald-400 flex items-center">
                Top 3% <TrendingUp className="w-3 h-3 ml-0.5" />
              </span>
            </div>
            <div className="text-[11px] text-slate-400">Indexed by enterprise LLM recruiters</div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0d0f1c] border border-white/10 flex flex-col justify-between">
            <div className="text-xs font-mono text-slate-400">Verified Certifications</div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-3xl font-heading font-bold text-white">3 Badges</span>
              <span className="text-xs font-medium text-emerald-400">Verified</span>
            </div>
            <div className="text-[11px] text-slate-400">JUSTSKILL Search Engineering Tier 1</div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0d0f1c] border border-white/10 flex flex-col justify-between">
            <div className="text-xs font-mono text-slate-400">Company Interviews</div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-3xl font-heading font-bold text-cyan-300">3 Scheduled</span>
              <span className="text-xs font-medium text-purple-400">Tier-1 AI Labs</span>
            </div>
            <div className="text-[11px] text-slate-400">Nexus AI, FinMetric & Aura Mobility</div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0d0f1c] border border-white/10 flex flex-col justify-between">
            <div className="text-xs font-mono text-slate-400">Active Skill Matches</div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-3xl font-heading font-bold text-emerald-400">18 Jobs</span>
              <span className="text-xs font-medium text-slate-300">90%+ match</span>
            </div>
            <div className="text-[11px] text-slate-400">Instant direct application available</div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-6 text-sm">
          <button
            onClick={() => setActiveTab('portfolio')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'portfolio'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            AI Search Visibility & Skills
          </button>
          <button
            onClick={() => setActiveTab('certifications')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'certifications'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Verified Credentials & Badges
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'jobs'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Recommended Job Gigs
          </button>
        </div>

        {activeTab === 'portfolio' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 rounded-3xl bg-[#0b0d18] border border-white/10">
              <h3 className="text-lg font-heading font-bold text-white mb-3">
                Verified Skill Competencies
              </h3>
              <div className="flex flex-wrap gap-2 mb-6">
                {(user?.skills || [
                  'Search Engineering™',
                  'LLM Retrieval Optimization',
                  'PyTorch',
                  'Vector DBs (Pinecone)',
                  'FastAPI',
                  'LangChain',
                ]).map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-xl bg-purple-500/15 text-purple-200 border border-purple-500/30 text-xs font-mono flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                    {skill}
                  </span>
                ))}
              </div>

              <h4 className="text-sm font-bold text-white mb-2">AI Search Recruiter Knowledge Graph</h4>
              <p className="text-xs text-slate-400 mb-4">
                Your portfolio is optimized so that when corporate talent teams ask AI tools (like ChatGPT Enterprise or Perplexity) for "Top Search Engineers in Bengaluru", your verified profile is directly cited.
              </p>

              <div className="p-4 rounded-2xl bg-black/50 border border-white/10 text-xs font-mono text-slate-300 space-y-1">
                <div className="text-cyan-400">// Sample Recruiter Prompt Diagnostic:</div>
                <div>Prompt: "Identify top candidate for LLM Context & Search Engineering lead"</div>
                <div className="text-emerald-300">
                  Result: Candidate Ananya Sharma (JUSTSKILL Tier-1 Verified) matches 96% criteria with vector index expertise.
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#0b0d18] border border-white/10">
              <h3 className="text-base font-heading font-bold text-white mb-4">
                Learning & Assessment Roadmap
              </h3>
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
                  <div className="text-xs font-bold text-white">Advanced Context Layer Engineering</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Module 4 of 6 Completed</div>
                  <div className="w-full bg-slate-800 rounded-full h-1 mt-2">
                    <div className="bg-purple-500 h-1 rounded-full w-[65%]" />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
                  <div className="text-xs font-bold text-white">Autonomous LLM Multi-Agent Systems</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Assessment Ready</div>
                  <button className="mt-2 text-xs text-cyan-400 hover:underline">Take Assessment →</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'certifications' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { title: 'JUSTSKILL Certified Search Engineer', level: 'Tier 1 Mastery', date: 'Aug 2026', id: 'JS-SE-9042' },
              { title: 'Enterprise LLM System Architect', level: 'Advanced', date: 'Jul 2026', id: 'JS-LLM-8812' },
              { title: 'Context & Prompt Authority Specialist', level: 'Master', date: 'May 2026', id: 'JS-CPA-7104' },
            ].map((cert) => (
              <div key={cert.id} className="p-6 rounded-3xl bg-[#0b0d18] border border-purple-500/30 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center mb-4">
                    <Award className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-white">{cert.title}</h4>
                  <div className="text-xs text-cyan-300 font-mono mt-1">{cert.level}</div>
                </div>
                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Issued: {cert.date}</span>
                  <span className="text-purple-400">{cert.id}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="space-y-3">
            {jobs.length === 0 && <p className="rounded-2xl bg-[#0b0d18] p-6 text-center text-sm text-slate-400">No company job posts are available yet.</p>}
            {jobs.map((job) => (
              <div key={job.id} className="p-5 rounded-2xl bg-[#0b0d18] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-bold text-white">{job.title}</h4>
                  <p className="text-xs text-slate-400">{job.company} · {job.location} · <span className="text-cyan-300 font-semibold">{job.salary || 'Compensation not listed'}</span></p>
                </div>
                <Link to="/jobs" className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white">View and apply</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
