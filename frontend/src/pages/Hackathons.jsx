import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Search,
  Calendar,
  Users,
  Award,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { fetchCompanyOpportunities } from '../utils/opportunityApi';

const TECH_FILTERS = ['All', 'AI', 'IoT', 'Cybersecurity', 'Blockchain', 'Robotics', 'Web Development', 'Open Innovation'];

export default function Hackathons() {
  const [statusTab, setStatusTab] = useState('all'); // all, Live, Upcoming, Completed
  const [techFilter, setTechFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    fetchCompanyOpportunities('hackathon').then((items) => { if (active) setHackathons(items); })
      .catch((error) => { if (active) setLoadError(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = hackathons.filter((h) => {
    const matchesStatus = statusTab === 'all' || h.status.toLowerCase() === statusTab.toLowerCase();
    const matchesTech = techFilter === 'All' || h.category.toLowerCase().includes(techFilter.toLowerCase()) || h.theme.toLowerCase().includes(techFilter.toLowerCase());
    const matchesSearch = h.title.toLowerCase().includes(search.toLowerCase()) || h.theme.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesTech && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-emerald mb-3 text-xs font-mono font-semibold">
            <Trophy className="w-3.5 h-3.5 text-emerald-600" />
            <span>Hackathons & Innovation Sprints</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-slate-900">
            Compete, Build & Win Grand Prizes
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            Browse hackathons hosted by registered companies and apply directly.
          </p>
        </div>

        {/* Search & Status Tabs */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search hackathons, themes, technologies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 shadow-sm"
            />
          </div>

          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-2xl p-1 text-xs font-medium shadow-sm">
            {['all', 'Live', 'Upcoming', 'Completed'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusTab(tab)}
                className={`px-3.5 py-2 rounded-xl capitalize transition-colors ${
                  statusTab === tab
                    ? 'bg-amber-500 text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tech Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-8 text-xs font-medium scrollbar-none">
          {TECH_FILTERS.map((cat) => (
            <button
              key={cat}
              onClick={() => setTechFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all ${
                techFilter === cat
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Hackathon Cards Grid */}
        {loadError && <p role="alert" className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{loadError}</p>}
        {loading ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Loading company hackathons…</p> : !loadError && filtered.length === 0 ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">No company hackathons match your search yet.</p> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((hack) => (
            <div
              key={hack.id}
              className="card-premium rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 overflow-hidden">
                  {hack.banner ? <img src={hack.banner} alt={hack.title} className="w-full h-full object-cover" /> : <div className="h-full w-full bg-gradient-to-br from-slate-800 to-indigo-900" aria-hidden="true" />}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span
                      className={`text-[10px] font-mono uppercase px-2.5 py-1 rounded-full font-bold shadow-sm ${
                        hack.status === 'Live'
                          ? 'bg-emerald-500 text-white animate-pulse'
                          : 'bg-slate-900/80 text-white backdrop-blur'
                      }`}
                    >
                      {hack.status}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-1 rounded-full bg-white/90 text-slate-800 font-bold backdrop-blur">
                      {hack.mode}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-600 font-bold">
                    {hack.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{hack.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{hack.theme}</p>

                  <div className="mt-4 p-3 rounded-2xl bg-amber-50/70 border border-amber-100 text-xs font-mono">
                    <div className="text-[10px] text-amber-800 uppercase font-bold">Grand Prize Pool:</div>
                    <div className="text-sm font-heading font-bold text-emerald-700 mt-0.5">{hack.prizePool}</div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500 font-mono">
                    <span>Team: {hack.teamSize}</span>
                    <span>{hack.participantsCount} Registered</span>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-400">Date: {hack.eventDate}</span>
                <Link
                  to={`/hackathons/${hack.id}`}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-all"
                >
                  View Details & Register →
                </Link>
              </div>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
}
