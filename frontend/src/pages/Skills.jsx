import React, { useState } from 'react';
import {
  Brain,
  Sparkles,
  CheckCircle2,
  Award,
  TrendingUp,
  Cpu,
  Users,
  Shield,
  ArrowRight,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Skills() {
  const [selectedDomain, setSelectedDomain] = useState('AI & Search Engineering');
  const [skillInputs, setSkillInputs] = useState({
    skillsCount: 8,
    projectsCount: 4,
    hackathonsCount: 2,
    internshipsCount: 1,
    certificationsCount: 3,
  });

  const [calculating, setCalculating] = useState(false);
  const [scoreResult, setScoreResult] = useState({
    score: 84,
    percentile: 'Top 4% of Candidates',
    breakdown: {
      technical: 88,
      professional: 82,
      communication: 86,
      leadership: 79,
      problemSolving: 85,
    },
    recommendation: 'Highly qualified for Tier-1 AI & Full Stack Engineering Squads. Direct profile visibility enabled for 420+ hiring companies.',
  });

  const handleRecalculate = (e) => {
    e.preventDefault();
    setCalculating(true);
    setTimeout(() => {
      const base = 70;
      const calculated = Math.min(
        98,
        base +
          skillInputs.skillsCount * 1.5 +
          skillInputs.projectsCount * 2 +
          skillInputs.hackathonsCount * 3 +
          skillInputs.certificationsCount * 2 +
          skillInputs.internshipsCount * 4
      );
      setScoreResult({
        score: Math.round(calculated),
        percentile: calculated > 85 ? 'Top 2% Elite Candidate' : 'Top 6% Strong Contender',
        breakdown: {
          technical: Math.min(99, Math.round(calculated + 4)),
          professional: Math.min(99, Math.round(calculated - 2)),
          communication: Math.min(99, Math.round(calculated + 2)),
          leadership: Math.min(99, Math.round(calculated - 4)),
          problemSolving: Math.min(99, Math.round(calculated + 1)),
        },
        recommendation:
          'Your profile demonstrates outstanding project rigor and verifiable assessment credentials.',
      });
      setCalculating(false);
    }, 800);
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#070913] text-slate-100 animate-fade-in-up">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full badge-pill-purple mb-3 text-xs font-mono font-semibold backdrop-blur-md">
            <Brain className="w-3.5 h-3.5 text-purple-400" />
            <span>The JUSTSKILL Score System</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-white">
            Skills. Assessments. <span className="text-gradient-purple">Verified Mastery.</span>
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            A deterministic 0–100 benchmark evaluating candidate capabilities across 5 core dimensions. Helping companies discover pre-vetted talent without resume screening bias.
          </p>
        </div>

        {/* Live Score Simulator & Radar Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14">
          {/* Left Calculator Form */}
          <div className="lg:col-span-6 p-8 rounded-3xl card-interactive space-y-6">
            <div>
              <h3 className="text-lg font-heading font-bold text-white">
                JUSTSKILL Score Calculator
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Adjust your verified inputs to simulate your candidate score benchmark.
              </p>
            </div>

            <form onSubmit={handleRecalculate} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Target Tech Domain</label>
                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option className="bg-[#0c0f1d] text-white">AI & Search Engineering</option>
                  <option className="bg-[#0c0f1d] text-white">Full Stack Web & Microservices</option>
                  <option className="bg-[#0c0f1d] text-white">IoT, Embedded Systems & Robotics</option>
                  <option className="bg-[#0c0f1d] text-white">Cybersecurity & Zero-Trust Defense</option>
                  <option className="bg-[#0c0f1d] text-white">Business Strategy & Management Consulting</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Verified Skills ({skillInputs.skillsCount})</label>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    value={skillInputs.skillsCount}
                    onChange={(e) => setSkillInputs({ ...skillInputs, skillsCount: parseInt(e.target.value) })}
                    className="w-full accent-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Live Projects ({skillInputs.projectsCount})</label>
                  <input
                    type="range"
                    min="0"
                    max="8"
                    value={skillInputs.projectsCount}
                    onChange={(e) => setSkillInputs({ ...skillInputs, projectsCount: parseInt(e.target.value) })}
                    className="w-full accent-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Hackathons ({skillInputs.hackathonsCount})</label>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    value={skillInputs.hackathonsCount}
                    onChange={(e) => setSkillInputs({ ...skillInputs, hackathonsCount: parseInt(e.target.value) })}
                    className="w-full accent-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Certifications ({skillInputs.certificationsCount})</label>
                  <input
                    type="range"
                    min="0"
                    max="6"
                    value={skillInputs.certificationsCount}
                    onChange={(e) => setSkillInputs({ ...skillInputs, certificationsCount: parseInt(e.target.value) })}
                    className="w-full accent-purple-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={calculating}
                className="btn-glow w-full py-3 rounded-xl font-bold text-xs text-white bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2"
              >
                {calculating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Recalculate JUSTSKILL Score</span>
              </button>
            </form>
          </div>

          {/* Right Score Visual Card */}
          <div className="lg:col-span-6 p-8 rounded-3xl card-glass border border-white/15 text-white shadow-2xl flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-mono text-purple-400 uppercase font-bold">Simulated Output</span>
                  <div className="text-xl font-heading font-bold text-white mt-0.5">{selectedDomain}</div>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-heading font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                    {scoreResult.score} <span className="text-sm font-mono text-slate-400 font-normal">/ 100</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300 font-bold">{scoreResult.percentile}</span>
                </div>
              </div>

              {/* 5 Dimension Pillars */}
              <div className="mt-6 space-y-3 text-xs font-mono">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-300">1. Technical Competency</span>
                    <span className="text-emerald-400 font-bold">{scoreResult.breakdown.technical}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5"><div className="bg-emerald-400 h-1.5 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.5)]" style={{ width: `${scoreResult.breakdown.technical}%` }} /></div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-300">2. Professional & Execution Rigor</span>
                    <span className="text-indigo-400 font-bold">{scoreResult.breakdown.professional}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5"><div className="bg-indigo-400 h-1.5 rounded-full shadow-[0_0_8px_rgba(129,140,248,0.5)]" style={{ width: `${scoreResult.breakdown.professional}%` }} /></div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-300">3. Communication & Stakeholder Alignment</span>
                    <span className="text-cyan-400 font-bold">{scoreResult.breakdown.communication}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5"><div className="bg-cyan-400 h-1.5 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.5)]" style={{ width: `${scoreResult.breakdown.communication}%` }} /></div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-300">4. Leadership & Initiative</span>
                    <span className="text-amber-400 font-bold">{scoreResult.breakdown.leadership}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5"><div className="bg-amber-400 h-1.5 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.5)]" style={{ width: `${scoreResult.breakdown.leadership}%` }} /></div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-300">5. Problem Solving & System Architecture</span>
                    <span className="text-purple-400 font-bold">{scoreResult.breakdown.problemSolving}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5"><div className="bg-purple-400 h-1.5 rounded-full shadow-[0_0_8px_rgba(192,132,252,0.5)]" style={{ width: `${scoreResult.breakdown.problemSolving}%` }} /></div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <Link
                to="/portal/student"
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold"
              >
                <span>Save to Profile Passport</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/resume-builder"
                className="btn-glow px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30"
              >
                Embed on Resume
              </Link>
            </div>
          </div>
        </div>

        {/* 5 Core Pillars Breakdown Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl card-interactive">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mb-4">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">1. Technical Rigor</h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Assesses clean code architecture, vector search pipelines, system latency benchmarks, and hands-on GitHub commits.
            </p>
          </div>

          <div className="p-6 rounded-3xl card-interactive">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 flex items-center justify-center mb-4">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">2. Professional Standards</h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Measures adherence to deadlines, milestone completions in hackathons and industry project sprints.
            </p>
          </div>

          <div className="p-6 rounded-3xl card-interactive">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">3. Communication</h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Evaluates technical documentation clarity, pitch video presentations, and stakeholder reviews.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
