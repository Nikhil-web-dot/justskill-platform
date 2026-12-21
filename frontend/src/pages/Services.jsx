import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, GraduationCap, Users } from 'lucide-react';
import { CONSULTING_SERVICES } from '../data/mockData';

export default function Services() {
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

        <div className="mx-auto max-w-6xl relative z-10 max-w-2xl">
          <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight">
            Consulting Services
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#b2b5be]">
            Focused advisory in 1:1 Career Consulting and HR &amp; Recruitment.
          </p>
        </div>
      </section>

      {/* Two Core Services */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CONSULTING_SERVICES.map((svc) => {
            const isCareer = svc.id === 'career-consulting';
            const Icon = isCareer ? GraduationCap : Users;

            return (
              <div
                key={svc.id}
                className="rounded-3xl border border-[#e6e4dd] bg-white p-8 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="h-12 w-12 rounded-2xl bg-[#faf9f6] border border-[#e6e4dd] text-[#f05a28] flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" />
                  </div>

                  <p className="text-xs font-bold uppercase tracking-wider text-[#f05a28]">
                    {svc.category}
                  </p>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-[#13161c]">
                    {svc.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#6e6c65]">
                    {svc.overview}
                  </p>

                  <ul className="mt-6 pt-5 border-t border-[#efede6] space-y-2.5">
                    {svc.servicesIncluded.map((inc, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4a4842]">
                        <CheckCircle2 className="w-4 h-4 text-[#146c43] shrink-0 mt-0.5" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-5 border-t border-[#efede6] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium text-[#8c8a82] uppercase tracking-wider">Starting fee</p>
                    <p className="font-heading text-lg font-bold text-[#13161c]">{svc.startingFee}</p>
                  </div>
                  <Link
                    to={`/services/${svc.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#f05a28] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#d94d1f]"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
