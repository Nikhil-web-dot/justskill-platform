import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, Search, UserCheck } from 'lucide-react';
import ProfileAvatar from '../components/ProfileAvatar';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export default function Consultants() {
  const [consultants, setConsultants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/consultations/consultants`)
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Could not load consultants.');
        if (active) setConsultants(Array.isArray(result.consultants) ? result.consultants : []);
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setConsultants([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = consultants.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(c.name || '').toLowerCase().includes(q) ||
      String(c.specialization || '').toLowerCase().includes(q) ||
      String(c.profession || '').toLowerCase().includes(q) ||
      (c.skills || []).some((s) => String(s).toLowerCase().includes(q))
    );
  });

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
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-[#d4d6dd] mb-4">
              <UserCheck className="w-3.5 h-3.5 text-[#f05a28]" />
              <span>Consultant Directory</span>
            </div>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight">
              Registered Consultants
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#b2b5be]">
              Only real, registered consultant accounts appear here — no pre-filled or sample profiles.
            </p>
          </div>

          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f05a28] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#d94d1f] shrink-0"
          >
            <span>Register as Consultant</span>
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
              placeholder="Search by name, specialization, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl bg-[#f6f5f0] pl-10 pr-4 py-2.5 text-sm text-[#13161c] placeholder:text-[#8c8a82] focus:border-[#f05a28] focus:bg-white focus:outline-none border border-transparent"
            />
          </div>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-[#e6e4dd] bg-white p-12 text-center text-sm text-[#6e6c65] shadow-sm">
            Loading consultants...
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-800">
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#e6e4dd] bg-white p-12 text-center shadow-sm space-y-3">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#faf9f6] border border-[#e6e4dd] flex items-center justify-center text-[#f05a28]">
              <UserCheck className="w-6 h-6" />
            </div>
            <h2 className="font-heading text-xl font-bold text-[#13161c]">
              {consultants.length === 0 ? 'No consultants registered yet' : 'No matching consultants found'}
            </h2>
            <p className="text-sm text-[#6e6c65] max-w-md mx-auto">
              {consultants.length === 0
                ? 'As verified consultants create accounts on JUSTSKILL & Co., their live profiles will appear here automatically.'
                : 'Try clearing your search filter to see all registered consultants.'}
            </p>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#f05a28] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#d94d1f]"
              >
                <span>Join as a Consultant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-3.5 mb-4">
                    <ProfileAvatar user={c} className="h-12 w-12 rounded-2xl border border-[#e6e4dd] text-xl shrink-0" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="font-heading text-base font-bold text-[#13161c] truncate">{c.name}</h3>
                        {c.verified && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#e8f5ee] px-2 py-0.5 text-[10px] font-bold text-[#146c43]">
                            <CheckCircle2 className="w-3 h-3" /> Verified
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-[#f05a28] mt-0.5">{c.specialization}</p>
                      {c.location && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#6e6c65]">
                          <MapPin className="w-3 h-3" /> {c.location}
                        </p>
                      )}
                    </div>
                  </div>

                  {c.summary && (
                    <p className="text-xs leading-relaxed text-[#6e6c65] line-clamp-3">{c.summary}</p>
                  )}

                  {c.skills?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {c.skills.slice(0, 5).map((skill, idx) => (
                        <span
                          key={idx}
                          className="rounded-md border border-[#e6e4dd] bg-[#faf9f6] px-2 py-0.5 text-[11px] font-medium text-[#4a4842]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#efede6] flex items-center justify-between">
                  <span className="text-[11px] text-[#6e6c65]">
                    {c.yearsExperience != null ? `${c.yearsExperience} yrs experience` : 'Registered Advisor'}
                  </span>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#13161c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#232833]"
                  >
                    <span>Connect</span>
                    <ArrowRight className="w-3 h-3" />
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
