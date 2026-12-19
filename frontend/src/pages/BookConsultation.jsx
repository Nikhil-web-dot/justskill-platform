import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  UserCheck,
  Shield,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BookConsultation() {
  const [role, setRole] = useState('company');
  const [service, setService] = useState('Search Engineering™');
  const [date, setDate] = useState('2026-10-12');
  const [time, setTime] = useState('03:30 PM');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#07080f] text-slate-100">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-purple mb-3 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            <span>High-Impact Strategy Session</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-white">
            Book a 1:1 Strategy Consultation
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            Meet with our Principal Search Engineers and Growth Architects. Includes a free AI Visibility Audit for your brand or workforce.
          </p>
        </div>

        {submitted ? (
          <div className="p-10 rounded-3xl bg-gradient-to-b from-[#10142b] to-[#0a0c18] border border-cyan-500/40 text-center shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-heading font-bold text-white">
              Strategy Session Confirmed!
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
              We've reserved your 30-minute consultation on <strong className="text-white">{date} at {time}</strong>. A calendar invite & Zoom link have been sent to <span className="text-cyan-300">{email || 'your email'}</span>.
            </p>

            <div className="mt-8 p-4 rounded-2xl bg-black/40 border border-white/10 max-w-md mx-auto text-xs font-mono text-left space-y-1">
              <div>Topic: <span className="text-purple-300">{service}</span></div>
              <div>Role Profile: <span className="text-cyan-300 capitalize">{role}</span></div>
              <div>Diagnostic Engine: <span className="text-emerald-400">Context Authority Pre-Scan Active</span></div>
            </div>

            <div className="mt-8 flex justify-center gap-4">
              <Link
                to="/"
                className="px-6 py-3 rounded-full font-semibold text-xs text-white bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 shadow transition-all"
              >
                Return to Home
              </Link>
              <button
                onClick={() => setSubmitted(false)}
                className="px-6 py-3 rounded-full font-semibold text-xs text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10"
              >
                Schedule Another
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="p-8 md:p-10 rounded-3xl bg-[#0c0e1e] border border-white/10 shadow-2xl space-y-6"
          >
            {/* 1. Select Stakeholder Role */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                1. Select Your Role / Account Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'company', label: 'Company / Employer', icon: Briefcase },
                  { id: 'candidate', label: 'Student / Candidate', icon: GraduationCap },
                  { id: 'consultant', label: 'Consultant / Advisor', icon: UserCheck },
                  { id: 'admin', label: 'Enterprise Partner', icon: Shield },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id)}
                      className={`p-3 rounded-2xl border text-xs font-medium flex flex-col items-center gap-2 transition-all ${
                        role === item.id
                          ? 'bg-purple-600/20 border-purple-500 text-white shadow-lg shadow-purple-950/40'
                          : 'bg-black/40 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-cyan-400" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Select Service Focus */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                2. Select Core Focus Area
              </label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="Search Engineering™">Search Engineering™ (ChatGPT, Gemini, Perplexity AI Visibility)</option>
                <option value="Demand Labs & Enterprise Skill Transformation">Demand Labs & Enterprise Workforce Upskilling</option>
                <option value="Performance Labs & Algorithmic Paid Media">Performance Labs & Paid Growth Funnels</option>
                <option value="Creative Labs & Founder Branding">Creative Labs & Executive Video/Personal Branding</option>
                <option value="Direct AI Talent Placement & Gigs">Direct AI Talent Placement & Contract Squads</option>
                <option value="JUSTSKILL.visibility Platform Audit">JUSTSKILL.visibility Platform & Citation Audit</option>
              </select>
            </div>

            {/* 3. Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Mehta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* 4. Company & Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Company / Institution Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Nexus AI Solutions"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Time Slot
                  </label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option>10:00 AM</option>
                    <option>11:30 AM</option>
                    <option>02:00 PM</option>
                    <option>03:30 PM</option>
                    <option>05:00 PM</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                Specific Objectives / Current Visibility Challenges
              </label>
              <textarea
                rows="3"
                placeholder="Tell us about your brand positioning, keywords, or talent upskilling objectives..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-full font-bold text-sm text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 shadow-xl shadow-purple-600/30 transition-all hover:scale-[1.01]"
            >
              Confirm 1:1 Strategy Consultation →
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
