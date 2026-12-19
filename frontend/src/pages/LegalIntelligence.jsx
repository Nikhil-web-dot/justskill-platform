import React from 'react';
import { Sparkles, Brain, ArrowRight, Layers, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const categories = [
  'Search Engineering™ Protocols',
  'OpenAI & ChatGPT Indexing Updates',
  'Perplexity Pro Citation Graphs',
  'Google Gemini & AI Overviews',
  'Enterprise Vector Embeddings (Pinecone, Qdrant)',
  'Context Layer & Entity Graph Modeling',
  'AI Hallucination Defense & Brand Safety',
  'Enterprise Workforce Skill Benchmarks',
  'Account-Based Marketing (ABM) for AI Era',
  'Talent OS & Prompt Engineering Certifications',
];

export default function LegalIntelligence() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#07080f] text-slate-100">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-purple mb-4 text-xs font-mono">
            <Brain className="w-3.5 h-3.5 text-purple-300" />
            <span>JUSTSKILL Intelligence Network</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-heading font-extrabold text-white">
            Skill & AI <span className="text-gradient-purple">Intelligence Hub.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
            Continuous algorithmic updates, frontier model indexing shifts, and actionable analysis on dominating conversational search engines.
          </p>
        </div>

        {/* Categories Matrix */}
        <div className="p-8 rounded-3xl bg-[#0c0e1e] border border-white/10 mb-12">
          <h3 className="text-sm font-mono uppercase tracking-wider text-cyan-400 font-semibold mb-6">
            Active Research & Intelligence Streams
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((label, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-black/40 border border-white/5 hover:border-purple-500/40 transition-colors flex items-center gap-3 text-xs text-slate-300 font-medium"
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-purple-950/30 to-cyan-950/30 border border-purple-500/30 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-heading font-bold text-white">
              Subscribe to Weekly LLM Indexing Bulletins
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Delivered every Tuesday directly to 40,000+ AI executives and engineers.
            </p>
          </div>
          <Link
            to="/book-consultation"
            className="px-6 py-3 rounded-full font-semibold text-xs text-white bg-gradient-to-r from-purple-600 to-cyan-500 shadow"
          >
            Get Advisory Access
          </Link>
        </div>
      </div>
    </div>
  );
}
