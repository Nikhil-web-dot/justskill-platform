import React from 'react';
import AIVisibilitySimulator from '../components/AIVisibilitySimulator';
import { Cpu, Sparkles, CheckCircle2, ShieldCheck, Zap, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AIVisibilityPlatform() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#07080f] text-slate-100">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-cyan mb-4 text-xs font-mono">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Proprietary LLM Diagnostic Platform</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-heading font-extrabold text-white">
            JUSTSKILL<span className="text-gradient-cyan">.visibility™</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300">
            Real-time diagnostics across OpenAI ChatGPT, Perplexity Pro, Google Gemini 1.5, and Anthropic Claude 3.5. Audit citations, measure answer share of voice, and benchmark Context Authority against your category rivals.
          </p>
        </div>

        {/* Live Simulator Widget */}
        <div className="mb-14">
          <AIVisibilitySimulator />
        </div>

        {/* Feature pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-[#0c0e1e] border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-heading font-bold text-white">Multi-LLM Crawling</h3>
            <p className="text-xs text-slate-400 mt-2">
              Automated crawlers simulate real buyer inquiry prompts across all frontier AI models to calculate truthful share of voice.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[#0c0e1e] border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-heading font-bold text-white">Citation Graph Analysis</h3>
            <p className="text-xs text-slate-400 mt-2">
              Pinpoint exactly which web sources, review sites, and entity datasets the LLMs reference when recommending competitors.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[#0c0e1e] border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-heading font-bold text-white">Hallucination Defense</h3>
            <p className="text-xs text-slate-400 mt-2">
              Prevent toxic or outdated LLM hallucinations from misrepresenting your brand or enterprise skill capabilities.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
