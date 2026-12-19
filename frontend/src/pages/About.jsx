import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Zap, Target, Globe, Users, Award, ShieldCheck, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900 animate-fade-in-up">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-indigo mb-3 text-xs font-mono font-semibold">
            <Zap className="w-3.5 h-3.5 text-indigo-600" />
            <span>About JUSTSKILL & Co.</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-slate-900">
            Skills. Opportunities. Growth.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            <strong>JUSTSKILL & Co.</strong> is a multidisciplinary consulting and professional opportunity company that connects businesses, startups, students, professionals, and organizations.
          </p>
        </div>

        {/* Vision & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="p-8 rounded-3xl card-interactive space-y-3 group">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-xs">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-heading font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Our Mission</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              To build a cohesive global ecosystem where talent acquires verified high-demand capabilities, startups scale with institutional advisory, and enterprises access top 2% pre-screened professionals seamlessly.
            </p>
          </div>

          <div className="p-8 rounded-3xl card-interactive space-y-3 group">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-cyan-600 group-hover:text-white transition-all duration-300 shadow-xs">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-heading font-bold text-slate-900 group-hover:text-cyan-600 transition-colors">Integrated Ecosystem</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bridging the gap between consulting practices (Business, Legal, Tech, Marketing, HR, Career) and real-world opportunities (Internships, Jobs, Hackathons, Projects).
            </p>
          </div>
        </div>

        {/* 5 Core Ecosystem Verticals */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm mb-12 space-y-6">
          <h3 className="text-xl font-heading font-bold text-slate-900">The JUSTSKILL & Co. Advantage</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="font-bold text-indigo-700">1. Multidisciplinary Consulting</div>
              <p className="text-slate-600 mt-1">Institutional strategy across legal, AI/cloud tech, HR, and growth marketing.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="font-bold text-cyan-700">2. Opportunity Marketplace</div>
              <p className="text-slate-600 mt-1">High-stipend internships, full-time engineering jobs, and competitive hackathons.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="font-bold text-emerald-700">3. Verified JUSTSKILL Score</div>
              <p className="text-slate-600 mt-1">Deterministic capability scoring ensuring merit-based corporate recruitment.</p>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center">
          <Link
            to="/opportunities"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 shadow-md transition-all"
          >
            <span>Explore JUSTSKILL Opportunities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
