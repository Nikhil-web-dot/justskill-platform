import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Briefcase, MapPin, ShieldCheck, ArrowRight, Search, Sparkles, Users } from 'lucide-react';
import { fetchCompanyOpportunities } from '../utils/opportunityApi';

export default function Companies() {
  const [query, setQuery] = useState('');
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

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
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const companies = useMemo(() => {
    const map = new Map();
    for (const opp of opportunities) {
      const name = (opp.company || '').trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (map.has(key)) {
        const existing = map.get(key);
        existing.openRoles = (existing.openRoles || 0) + 1;
      } else {
        map.set(key, {
          name,
          industry: opp.department || 'Technology & Operations',
          location: opp.location || 'Remote / Hybrid',
          size: 'Verified Partner',
          verified: true,
          openRoles: 1,
          focus: opp.description ? opp.description.slice(0, 120) : 'Actively hiring verified talent through JUSTSKILL & Co.',
        });
      }
    }
    const list = Array.from(map.values());
    if (!query.trim()) return list;
    const q = query.trim().toLowerCase();
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
    );
  }, [opportunities, query]);

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#07080f] text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-cyan mb-4 text-xs font-mono">
            <Building2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Verified Employer Network</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-heading font-extrabold text-white">
            Hiring <span className="text-gradient-cyan">Companies &amp; Partners.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300">
            Explore verified organizations recruiting students, professionals, and specialized consultants across the JUSTSKILL &amp; Co. ecosystem.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search companies, industries, or locations..."
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <Link
              to="/portal/company"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Employer Portal</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="p-10 rounded-3xl bg-[#0c0e1e] border border-white/10 text-center text-sm text-slate-400">
            Loading verified companies...
          </div>
        ) : companies.length === 0 ? (
          <div className="p-10 rounded-3xl bg-[#0c0e1e] border border-white/10 text-center space-y-2">
            <p className="text-sm font-semibold text-white">No partner companies listed yet</p>
            <p className="text-xs text-slate-400">Companies with active postings will appear here automatically.</p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {companies.map((company) => (
            <div
              key={company.name}
              className="p-7 rounded-3xl bg-[#0c0e1e] border border-white/10 hover:border-cyan-500/40 transition-all flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-heading font-bold text-white">{company.name}</h2>
                      {company.verified && (
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" title="Verified Company" />
                      )}
                    </div>
                    <p className="text-xs font-mono text-cyan-400 mt-1">{company.industry}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shrink-0">
                    {company.openRoles} Open {company.openRoles === 1 ? 'Role' : 'Roles'}
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-300 leading-relaxed">{company.focus}</p>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {company.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {company.size}
                  </span>
                </div>

                <Link
                  to={`/opportunities?search=${encodeURIComponent(company.name)}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>View Opportunities</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}
