import React from 'react';
import { Sparkles, CheckCircle2, ArrowRight, Zap, Shield, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Premium() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#07080f] text-slate-100">
      <div className="mx-auto max-w-5xl">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-purple mb-4 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            <span>Enterprise Plans & Retainers</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-heading font-extrabold text-white">
            JUSTSKILL <span className="text-gradient-purple">Prime™</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300">
            Dedicated Search Engineering squads, enterprise workforce upskilling, and 24/7 Context Authority monitoring.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Growth Tier */}
          <div className="p-8 rounded-3xl bg-[#0c0e1e] border border-white/10 flex flex-col justify-between">
            <div>
              <div className="text-xs font-mono uppercase text-slate-400 font-bold">Growth Pod</div>
              <h3 className="text-2xl font-heading font-bold text-white mt-1">AI Search Starter</h3>
              <div className="my-4 text-3xl font-heading font-extrabold text-cyan-300">$3,500 <span className="text-xs text-slate-400 font-mono font-normal">/ mo</span></div>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>5 Target Brand & Category LLM Entity Graphs</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>OpenAI & Perplexity Answer Layer Seeding</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Bi-weekly Context Authority Scoring</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>JUSTSKILL.visibility Platform (5 Seats)</span>
                </li>
              </ul>
            </div>
            <Link
              to="/book-consultation"
              className="mt-8 w-full py-3 rounded-xl text-center text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-colors"
            >
              Get Started with Growth Pod
            </Link>
          </div>

          {/* Enterprise Flagship Tier */}
          <div className="p-8 rounded-3xl bg-gradient-to-b from-[#12162e] to-[#0a0d1c] border border-purple-500/50 flex flex-col justify-between shadow-2xl shadow-purple-950/40 relative">
            <div className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 text-[10px] font-mono font-bold text-white uppercase tracking-wider">
              Most Popular
            </div>
            <div>
              <div className="text-xs font-mono uppercase text-purple-300 font-bold">Enterprise Retainer</div>
              <h3 className="text-2xl font-heading font-bold text-white mt-1">Full-Scale Category Domination</h3>
              <div className="my-4 text-3xl font-heading font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-cyan-300">
                Custom Retainer
              </div>
              <ul className="space-y-3 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Dedicated Multidisciplinary Search Engineering Pod</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Omni-LLM Answer Domination (OpenAI, Anthropic, Gemini, Perplexity)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Enterprise Workforce AI Upskilling (Demand Labs)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Pre-screened Vetted Candidate Hiring Squads</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>24/7 Hallucination Defense & Executive SLA</span>
                </li>
              </ul>
            </div>
            <Link
              to="/book-consultation"
              className="mt-8 w-full py-3.5 rounded-xl text-center text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 shadow-xl transition-all"
            >
              Consult on Enterprise Retainer →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
