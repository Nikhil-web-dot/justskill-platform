import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CONSULTING_SERVICES } from '../data/mockData';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Scale,
  Cpu,
  BarChart3,
  Users,
  GraduationCap,
} from 'lucide-react';

export default function Services() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Business', 'Legal', 'Technology', 'Marketing', 'HR & Recruitment', 'Career'];

  const filtered = CONSULTING_SERVICES.filter((s) => {
    return selectedCategory === 'All' || s.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  const getIcon = (category) => {
    switch (category) {
      case 'Business': return <TrendingUp className="w-5 h-5 text-indigo-400" />;
      case 'Legal': return <Scale className="w-5 h-5 text-purple-400" />;
      case 'Technology': return <Cpu className="w-5 h-5 text-cyan-400" />;
      case 'Marketing': return <BarChart3 className="w-5 h-5 text-emerald-400" />;
      case 'HR & Recruitment': return <Users className="w-5 h-5 text-amber-400" />;
      case 'Career': return <GraduationCap className="w-5 h-5 text-sky-400" />;
      default: return <Sparkles className="w-5 h-5 text-indigo-400" />;
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#070913] text-slate-100 animate-fade-in-up">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full badge-pill-indigo mb-3 text-xs font-mono font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Institutional Consulting Practices</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-white">
            Multidisciplinary <span className="text-gradient-brand">Consulting Services</span>
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            From strategic business expansion and corporate legal counsel to AI software architecture, growth marketing, and executive talent design.
          </p>

          {/* Category Filter Pills */}
          <div className="mt-8 flex flex-wrap justify-center gap-2 text-xs font-medium">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl transition-all ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-600/30'
                    : 'bg-white/5 text-slate-400 hover:text-white border border-white/10 hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((svc) => (
            <div
              key={svc.id}
              className="card-interactive p-8 rounded-3xl flex flex-col justify-between group"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                  {getIcon(svc.category)}
                </div>

                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 font-bold">
                  {svc.category} Practice
                </span>
                <h3 className="text-xl font-heading font-bold text-white mt-1 group-hover:text-indigo-300 transition-colors">
                  {svc.title}
                </h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed line-clamp-3">
                  {svc.overview}
                </p>

                <div className="mt-5 pt-4 border-t border-white/10 space-y-2">
                  <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider font-bold">
                    Key Scope & Capabilities:
                  </div>
                  {svc.servicesIncluded.slice(0, 3).map((inc, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Starting Fee</div>
                  <div className="text-sm font-heading font-bold text-cyan-400">{svc.startingFee}</div>
                </div>
                <Link
                  to={`/services/${svc.id}`}
                  className="btn-glow px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all inline-flex items-center gap-1.5"
                >
                  <span>Explore Practice Pod</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
