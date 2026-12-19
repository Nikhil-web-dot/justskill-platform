import React from 'react';
import { Sparkles, FileText, ArrowRight, Download, BookOpen, Video, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const RESOURCES = [
  {
    type: 'Search Trend Report',
    title: 'The 2026 State of Conversational Search & AI Visibility',
    description: 'Analyzing 2.4 million AI search prompts across ChatGPT, Perplexity, and Gemini. Why blue links lost 64% of high-intent enterprise queries.',
    badge: 'Flagship Report',
    date: 'Q3 2026',
    downloads: '14,200+ Downloads',
  },
  {
    type: 'Whitepaper',
    title: 'Context Authority™: The Mathematical Framework for LLM Answer Layer Dominance',
    description: 'A deep technical breakdown of vector embeddings, knowledge graph entity seeding, and algorithmic citation probability for brands.',
    badge: 'Technical Paper',
    date: 'Aug 2026',
    downloads: '8,400+ Downloads',
  },
  {
    type: 'Enterprise Playbook',
    title: 'The Chief Growth Officer’s Playbook to Hybrid ABM & AI Skill Transformation',
    description: 'How leading B2B companies are turning workforce skill readiness into 4.6x pipeline velocity.',
    badge: 'Executive Guide',
    date: 'Sep 2026',
    downloads: '6,100+ Downloads',
  },
  {
    type: 'Masterclass Video',
    title: 'Live Breakdown: How to Audit & Win ChatGPT Answer Graph for Your Category',
    description: '45-minute step-by-step masterclass hosted by Dr. Rajesh Nair on proprietary prompt diagnostic workflows.',
    badge: 'Video & Assets',
    date: 'Oct 2026',
    downloads: '18,900+ Views',
  },
];

export default function Resources() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#07080f] text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-cyan mb-4 text-xs font-mono">
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>Intelligence & Playbooks</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-heading font-extrabold text-white">
            Search Engineering™ <br />
            <span className="text-gradient-cyan">Knowledge Hub.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300">
            Access our benchmark reports, technical whitepapers, and operational playbooks on AI search visibility and enterprise capability engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {RESOURCES.map((item, idx) => (
            <div
              key={idx}
              className="p-8 rounded-3xl bg-[#0c0e1e] border border-white/10 hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between group shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                    {item.type}
                  </span>
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                    {item.badge}
                  </span>
                </div>

                <h3 className="text-xl font-heading font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-400 mt-3 leading-relaxed">{item.description}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">{item.downloads}</span>
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-cyan-500 hover:text-black font-semibold text-white transition-colors">
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Free</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
