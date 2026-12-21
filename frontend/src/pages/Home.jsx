import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCompanyOpportunities } from '../utils/opportunityApi';
import {
  ArrowRight,
  ArrowUpRight,
  Brain,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  MapPin,
  Search,
  TrendingUp,
  Zap,
} from 'lucide-react';
import founderImage from '../assets/founder.png';
import sitePanelImage from '../assets/sitepanal.png';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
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

  return (
    <div className="min-h-screen bg-[#f6f5f0] text-[#13161c] selection:bg-[#f05a28] selection:text-white">
      {/* =========================================================================
          1. HERO SECTION — Matches Login / Register Charcoal + Coral Ring UI
      ========================================================================= */}
      <section className="relative overflow-hidden bg-[#13161c] pt-28 pb-20 md:pt-36 md:pb-24 px-4 sm:px-6 lg:px-8 text-white">
        {/* Subtle concentric coral rings echoing Login/Register */}
        <svg
          className="pointer-events-none absolute -bottom-32 -right-24 h-[460px] w-[460px] opacity-35"
          viewBox="0 0 320 320"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="210" cy="210" r="55" stroke="#f05a28" strokeWidth="1.5" />
          <circle cx="210" cy="210" r="95" stroke="#f05a28" strokeWidth="1.2" strokeOpacity="0.65" />
          <circle cx="210" cy="210" r="135" stroke="#f05a28" strokeWidth="1" strokeOpacity="0.35" />
          <circle cx="210" cy="210" r="175" stroke="#f05a28" strokeWidth="1" strokeOpacity="0.18" />
        </svg>

        <div className="mx-auto max-w-7xl relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#d4d6dd]">
                <span className="h-2 w-2 rounded-full bg-[#f05a28]" />
                <span>JUSTSKILL &amp; Co. · Verified Career Infrastructure</span>
              </div>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white">
                Real Skills. <br />
                <span className="text-[#f05a28]">Verified Work.</span> <br />
                Direct Careers.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#b2b5be] max-w-xl">
                Connect your institute network, prove your skills through real work, build an ATS-ready resume, and reach hiring companies and advisors in one place.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f05a28] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#d94d1f]"
                >
                  <span>Explore Opportunities</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <span>Sign in</span>
                  <ArrowUpRight className="w-4 h-4 text-[#b2b5be]" />
                </Link>
              </div>

              <ul className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#c7cad1]">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f05a28]" />
                  Students, alumni &amp; faculty of your institute
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f05a28]" />
                  Verified Skill Score &amp; badges
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f05a28]" />
                  Live company opportunities
                </li>
              </ul>
            </div>

            {/* Right Clean Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/10 bg-[#1c2029] p-3 shadow-2xl">
                <img
                  src={sitePanelImage}
                  alt="JUSTSKILL platform preview"
                  className="block aspect-[3/2] w-full rounded-2xl object-cover"
                  fetchPriority="high"
                />
                <div className="flex items-center justify-between gap-4 px-2 pt-3 pb-1 text-xs text-[#b2b5be]">
                  <span>Built for students, alumni, faculty &amp; recruiters</span>
                  <Link to="/register" className="shrink-0 font-semibold text-[#f05a28] hover:text-[#ff784b]">
                    Join free →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. CORE PILLARS — Clean Warm Ivory & White Cards
      ========================================================================= */}
      <section className="py-18 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#e6e4dd]">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-[#f05a28]">What you can do</p>
            <h2 className="mt-2 font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#13161c]">
              Everything in JUSTSKILL &amp; Co.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#6e6c65]">
              One simple platform built around verified capability, real opportunities, and direct advisory.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Brain,
                step: '01',
                title: 'Learn & Verify',
                desc: 'Take skill tests, link coding accounts, and earn admin-verified capability badges.',
                points: ['Skill verification tests', 'Live coding profile sync', 'AI-assisted ATS resume'],
                label: 'Open Skill Engine',
                to: '/skills',
              },
              {
                icon: Briefcase,
                step: '02',
                title: 'Opportunities',
                desc: 'Apply to real internships, jobs, and hackathons published directly by companies.',
                points: ['Internships & jobs', 'Hackathons & sprints', 'Direct application tracking'],
                label: 'Explore Opportunities',
                to: '/register',
              },
              {
                icon: TrendingUp,
                step: '03',
                title: 'Consultants',
                desc: 'Connect with registered advisors once they join and publish their availability.',
                points: ['Real registered advisors', '1:1 strategy sessions', 'Career & tech guidance'],
                label: 'View Consultants',
                to: '/consultants',
              },
              {
                icon: Zap,
                step: '04',
                title: 'Institute Network',
                desc: 'Reach students, alumni, and faculty from your college or university in one directory.',
                points: ['Department-wise faculty', 'Batch-wise alumni', 'Direct mentoring & referrals'],
                label: 'Create Account',
                to: '/register',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-sm flex flex-col justify-between transition hover:border-[#d5d2c8]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-10 w-10 rounded-xl bg-[#faf9f6] border border-[#e6e4dd] text-[#f05a28] flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#98968f]">{item.step}</span>
                    </div>

                    <h3 className="font-heading text-lg font-bold text-[#13161c]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#6e6c65]">{item.desc}</p>

                    <ul className="mt-4 space-y-1.5 text-xs text-[#4a4842]">
                      {item.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#146c43] shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-[#efede6] pt-4">
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f05a28] hover:text-[#d94d1f]"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. LIVE OPPORTUNITIES — Real Backend Feed (No Predata)
      ========================================================================= */}
      <section className="py-18 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#e6e4dd]">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#f05a28]">Live Board</p>
              <h2 className="mt-2 font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#13161c]">
                Opportunities posted by companies
              </h2>
              <p className="mt-2 text-sm text-[#6e6c65]">
                Only live, published listings appear here. Create an account to apply.
              </p>
            </div>

            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#13161c] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#232833] shrink-0"
            >
              <span>Explore Opportunities</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="mb-8 rounded-2xl border border-[#e6e4dd] bg-white p-2 shadow-sm flex flex-col sm:flex-row items-center gap-2">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#8c8a82] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by role, company, or skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-transparent bg-[#f6f5f0] pl-10 pr-4 py-2.5 text-sm text-[#13161c] placeholder:text-[#8c8a82] focus:border-[#f05a28] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              {['All', 'Internship', 'Job', 'Hackathon', 'Freelance'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedType(t)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition ${
                    selectedType.toLowerCase() === t.toLowerCase()
                      ? 'bg-[#f05a28] text-white'
                      : 'bg-[#f6f5f0] text-[#4a4842] hover:bg-[#eae8e0]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {opportunitiesLoading ? (
            <div className="rounded-3xl border border-[#e6e4dd] bg-white p-10 text-center text-sm text-[#6e6c65]">
              Loading live opportunities...
            </div>
          ) : filteredOpportunities.length === 0 ? (
            <div className="rounded-3xl border border-[#e6e4dd] bg-white p-10 text-center space-y-3 shadow-sm">
              <p className="text-sm font-bold text-[#13161c]">No live opportunities posted yet</p>
              <p className="text-xs text-[#6e6c65] max-w-md mx-auto">
                Listings published by registered companies will appear here automatically. Register now to get notified as soon as roles go live.
              </p>
              <div className="pt-1">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#f05a28] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#d94d1f]"
                >
                  <span>Register to explore opportunities</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredOpportunities.slice(0, 8).map((opp) => {
                const tags = Array.isArray(opp.skills) ? opp.skills : Array.isArray(opp.tags) ? opp.tags : [];
                return (
                  <div
                    key={opp.id}
                    className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="rounded-full bg-[#fff1ec] px-2.5 py-1 text-[11px] font-bold text-[#f05a28] capitalize">
                          {opp.type}
                        </span>
                        {opp.duration && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#6e6c65]">
                            <Clock className="w-3 h-3" />
                            {opp.duration}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-[#13161c] leading-snug">{opp.title}</h3>
                      <p className="text-xs font-medium text-[#6e6c65] mt-1">{opp.company}</p>

                      <div className="mt-4 pt-3 border-t border-[#efede6] space-y-1 text-xs">
                        {(opp.stipend || opp.salary) && (
                          <div className="font-mono text-sm font-bold text-[#146c43]">
                            {opp.stipend || opp.salary}
                          </div>
                        )}
                        {opp.location && (
                          <div className="flex items-center gap-1 text-[#6e6c65]">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{opp.location}</span>
                          </div>
                        )}
                      </div>

                      {tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {tags.slice(0, 4).map((tg, idx) => (
                            <span
                              key={idx}
                              className="rounded-md border border-[#e6e4dd] bg-[#faf9f6] px-2 py-0.5 text-[11px] font-medium text-[#4a4842]"
                            >
                              {tg}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#efede6] flex items-center justify-between">
                      <span className="text-[11px] text-[#6e6c65]">{opp.deadline || 'Open'}</span>
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-1 rounded-xl bg-[#f05a28] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#d94d1f]"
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
        </div>
      </section>

      {/* =========================================================================
          4. CAPABILITY TOOLS — Honest & Minimal (No Fake Scores)
      ========================================================================= */}
      <section className="py-18 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#e6e4dd]">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#e6e4dd] bg-white p-8 shadow-sm flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#e6e4dd] bg-[#faf9f6] px-3 py-1 text-xs font-semibold text-[#4a4842] mb-4">
                <FileText className="w-3.5 h-3.5 text-[#f05a28]" />
                <span>AI Resume Builder</span>
              </div>
              <h3 className="font-heading text-2xl font-bold text-[#13161c]">
                Build an ATS-friendly resume from your real record
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6e6c65]">
                Describe your projects and experience, generate a structured resume, and submit it for JUSTSKILL verification to receive a verified badge and downloadable PDF.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#efede6]">
              <Link
                to="/resume-builder"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f05a28] hover:text-[#d94d1f]"
              >
                <span>Open Resume Builder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-[#e6e4dd] bg-[#13161c] p-8 text-white shadow-sm flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-[#d4d6dd] mb-4">
                <Brain className="w-3.5 h-3.5 text-[#f05a28]" />
                <span>Verified Skill Score</span>
              </div>
              <h3 className="font-heading text-2xl font-bold text-white">
                Show proof of work instead of plain claims
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#b2b5be]">
                Link your coding profiles and complete JUSTSKILL assessments. Once verified by our admin team, your badges appear directly to recruiters.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10">
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f05a28] hover:text-[#ff784b]"
              >
                <span>Create account to start</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. FOUNDER'S PERSPECTIVE
      ========================================================================= */}
      <section className="py-18 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#e6e4dd]">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-3xl border border-[#e6e4dd] bg-white p-8 sm:p-12 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left">
                <div className="w-44 h-44 sm:w-48 sm:h-48 rounded-3xl overflow-hidden border border-[#e6e4dd] shadow-sm">
                  <img
                    src={founderImage}
                    alt="Nikhil Kumar - Founder & CEO"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-4">
                  <h3 className="font-heading text-xl font-bold text-[#13161c]">Nikhil Kumar</h3>
                  <p className="text-xs font-semibold text-[#f05a28] mt-0.5">Founder &amp; CEO · JUSTSKILL &amp; Co.</p>
                </div>
                <a
                  href="https://www.linkedin.com/in/nikhil-kumar-ab1490376"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#13161c] px-4 py-2 text-xs font-bold text-white hover:bg-[#232833] transition"
                >
                  <span>Connect on LinkedIn</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#e6e4dd] bg-[#faf9f6] px-3 py-1 text-xs font-semibold text-[#4a4842]">
                  <Compass className="w-3.5 h-3.5 text-[#f05a28]" />
                  <span>Founder&apos;s Perspective</span>
                </div>
                <blockquote className="border-l-4 border-[#f05a28] pl-5 font-heading text-xl sm:text-2xl font-medium leading-relaxed text-[#13161c]">
                  &ldquo;Skills become meaningful only when they translate into real opportunities. JUSTSKILL &amp; Co. was built to close the gap between ambition and verified demand.&rdquo;
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. CLOSING CTA
      ========================================================================= */}
      <section className="relative overflow-hidden bg-[#13161c] py-20 px-4 sm:px-6 lg:px-8 text-center text-white">
        <div className="mx-auto max-w-3xl space-y-5 relative z-10">
          <p className="text-xs font-bold uppercase tracking-wider text-[#f05a28]">
            Get Started
          </p>
          <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight">
            Create your account in two minutes.
          </h2>
          <p className="text-sm sm:text-base text-[#b2b5be] max-w-xl mx-auto">
            Join as a student, alumnus, faculty member, recruiter, or consultant on a clean, verified platform.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#f05a28] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#d94d1f]"
            >
              <span>Explore Opportunities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/consultants"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <span>View Consultants</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
