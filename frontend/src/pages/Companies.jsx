import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCircle2, MapPin, Search, Users } from 'lucide-react';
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
          focus: opp.description
            ? opp.description.slice(0, 140)
            : 'Actively hiring verified talent through JUSTSKILL & Co.',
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
    <div className="min-h-screen bg-[#f6f5f0] text-[#13161c]">
      {/* Charcoal Header */}
      <section className="relative overflow-hidden bg-[#13161c] pt-28 pb-14 px-4 sm:px-6 lg:px-8 text-white">
        <svg
          className="pointer-events-none absolute -bottom-28 -right-24 h-80 w-80 opacity-30"
          viewBox="0 0 320 320"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="210" cy="210" r="55" stroke="#f05a28" strokeWidth="1.5" />
          <circle cx="210" cy="210" r="95" stroke="#f05a28" strokeWidth="1.2" strokeOpacity="0.65" />
          <circle cx="210" cy="210" r="135" stroke="#f05a28" strokeWidth="1" strokeOpacity="0.35" />
        </svg>

        <div className="mx-auto max-w-6xl relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight">
              Hiring Companies
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#b2b5be]">
              Verified organizations recruiting students and professionals across JUSTSKILL &amp; Co.
            </p>
          </div>

          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f05a28] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#d94d1f] shrink-0"
          >
            <span>Register as Company</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 rounded-2xl border border-[#e6e4dd] bg-white p-2 shadow-sm">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8c8a82] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search companies, industries, or locations..."
              className="w-full rounded-xl bg-[#f6f5f0] pl-10 pr-4 py-2.5 text-sm text-[#13161c] placeholder:text-[#8c8a82] focus:border-[#f05a28] focus:bg-white focus:outline-none border border-transparent"
            />
          </div>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-[#e6e4dd] bg-white p-12 text-center text-sm text-[#6e6c65] shadow-sm">
            Loading verified companies...
          </div>
        ) : companies.length === 0 ? (
          <div className="rounded-3xl border border-[#e6e4dd] bg-white p-12 text-center shadow-sm space-y-3">
            <h2 className="font-heading text-xl font-bold text-[#13161c]">
              No partner companies listed yet
            </h2>
            <p className="text-sm text-[#6e6c65] max-w-md mx-auto">
              Companies with active job or internship postings will appear here automatically.
            </p>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#f05a28] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#d94d1f]"
              >
                <span>Create Company Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {companies.map((company) => (
              <div
                key={company.name}
                className="rounded-3xl border border-[#e6e4dd] bg-white p-7 shadow-sm flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-heading text-xl font-bold text-[#13161c]">{company.name}</h2>
                        {company.verified && (
                          <CheckCircle2 className="w-4 h-4 text-[#146c43] shrink-0" title="Verified Company" />
                        )}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#f05a28]">{company.industry}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#fff1ec] px-3 py-1 text-xs font-bold text-[#f05a28]">
                      {company.openRoles} Open {company.openRoles === 1 ? 'Role' : 'Roles'}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#6e6c65]">{company.focus}</p>
                </div>

                <div className="pt-4 border-t border-[#efede6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6e6c65]">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {company.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      {company.size}
                    </span>
                  </div>

                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 font-bold text-[#f05a28] hover:text-[#d94d1f]"
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Explore Opportunities</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
