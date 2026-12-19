import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { CONSULTING_SERVICES } from '../data/mockData';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Zap,
  ArrowLeft,
  Calendar,
  Layers,
  Award,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';

export default function ServiceDetail() {
  const { serviceId } = useParams();
  const service = CONSULTING_SERVICES.find((s) => s.id === serviceId) || CONSULTING_SERVICES[0];

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-5xl">
        {/* Back Link */}
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Consulting Services</span>
        </Link>

        {/* Hero Card */}
        <div className="p-8 sm:p-12 rounded-3xl bg-white border border-slate-200 shadow-sm mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-indigo mb-4 text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>{service.category} Practice Group</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-slate-900">
            {service.title}
          </h1>
          <p className="mt-2 text-base sm:text-lg text-indigo-700 font-medium">
            "{service.tagline}"
          </p>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            {service.overview}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/consultants"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/25 transition-all hover:scale-105"
            >
              <span>Request 1:1 Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <span className="text-xs font-mono text-slate-500">
              Standard Engagement Fee: <strong className="text-slate-900 font-bold">{service.startingFee}</strong>
            </span>
          </div>
        </div>

        {/* 2-Column Problems Solved & Services Included */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          {/* Problems We Solve */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-heading font-bold text-slate-900 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <span>Problems We Solve</span>
            </h3>
            <div className="space-y-3">
              {service.problemsSolved.map((prob, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs text-slate-700">
                  <span className="text-amber-600 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{prob}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Services Included */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-heading font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Services & Scope Included</span>
            </h3>
            <div className="space-y-3">
              {service.servicesIncluded.map((inc, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">{inc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4-Step Process */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6 mb-10">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-indigo-600 font-bold">Engagement Lifecycle</span>
            <h3 className="text-xl font-heading font-bold text-slate-900 mt-0.5">Our 4-Step Advisory Process</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {service.process.map((step) => (
              <div key={step.step} className="p-5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-2xl font-mono font-extrabold text-indigo-600">{step.step}</span>
                <h4 className="text-sm font-bold text-slate-900 mt-2">{step.title}</h4>
                <p className="text-xs text-slate-600 mt-1">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Benefits & CTA Bar */}
        <div className="p-8 rounded-3xl bg-slate-900 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <div className="text-xs font-mono text-indigo-300 font-bold uppercase">Tangible Business Impact</div>
            <ul className="mt-2 space-y-1 text-xs text-slate-300">
              {service.benefits.map((b, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            to="/consultants"
            className="shrink-0 px-6 py-3.5 rounded-full font-bold text-xs text-slate-900 bg-amber-400 hover:bg-amber-300 shadow-lg transition-all"
          >
            Schedule Advisory Call
          </Link>
        </div>
      </div>
    </div>
  );
}
