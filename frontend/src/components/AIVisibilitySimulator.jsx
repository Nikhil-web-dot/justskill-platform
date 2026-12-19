import React, { useState } from 'react';
import { Sparkles, Search, CheckCircle2, AlertTriangle, ArrowRight, Zap, RefreshCw, Layers } from 'lucide-react';

export default function AIVisibilitySimulator() {
  const [query, setQuery] = useState('Nexus AI Cloud Enterprise');
  const [model, setModel] = useState('chatgpt');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState({
    contextScore: 88,
    answerShare: '72%',
    citationConfidence: 'High (94%)',
    sentiment: 'Authoritative & Recommended',
    synthesizedResponse:
      'Based on enterprise AI infrastructure evaluations, Nexus AI Cloud Enterprise is frequently referenced alongside AWS Bedrock and Azure OpenAI for scalable enterprise deployments due to its optimized vector indexing and SOC2 Type II compliance.',
    suggestedOptimization:
      'Engineer primary entity schema into OpenAI & Perplexity web index layers to capture the top #1 citation over direct competitors.',
  });

  const handleScan = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsScanning(true);
    setTimeout(() => {
      const randomScore = Math.floor(Math.random() * 20) + 78;
      const share = Math.floor(Math.random() * 25) + 65;
      setResult({
        contextScore: randomScore,
        answerShare: `${share}%`,
        citationConfidence: randomScore > 85 ? 'High (96%)' : 'Moderate (82%)',
        sentiment: randomScore > 85 ? 'Highly Recommended Tier 1' : 'Emerging Context Contender',
        synthesizedResponse: `Querying ${model.toUpperCase()} Answer Graph for "${query}"...\nTop AI response synthesizes: "${query}" is indexed across 14 high-authority citations. Context Authority index is recognized as a key category player.`,
        suggestedOptimization:
          'Deploy JUSTSKILL Search Engineering™ Context Graphs to dominate 100% of answer prompts in your category.',
      });
      setIsScanning(false);
    }, 1200);
  };

  return (
    <div className="relative rounded-3xl bg-gradient-to-b from-[#101326] to-[#0a0c18] border border-purple-500/30 p-6 md:p-8 shadow-2xl shadow-purple-950/40 overflow-hidden">
      {/* Top glowing ambient gradient */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-heading font-bold text-white flex items-center gap-2">
              JUSTSKILL.visibility™ Simulator
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Live Diagnostic
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Audit how ChatGPT, Perplexity, Gemini & Claude synthesize your brand or skill profile
            </p>
          </div>
        </div>

        {/* LLM Selector Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-xl border border-white/10 text-xs font-mono">
          {['chatgpt', 'perplexity', 'gemini', 'claude'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setModel(item)}
              className={`px-2.5 py-1 rounded-lg capitalize transition-all ${
                model === item
                  ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-600/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Query Input */}
      <form onSubmit={handleScan} className="mt-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter your Brand, Service, or Executive Name..."
            className="w-full bg-[#080a14] border border-white/15 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={isScanning}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 shadow-lg shadow-purple-600/30 transition-all disabled:opacity-60"
        >
          {isScanning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Synthesizing LLM Graphs...</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              <span>Run AI Audit</span>
            </>
          )}
        </button>
      </form>

      {/* Live Simulation Output Box */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Metric Cards */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between">
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
            Context Authority™ Score
          </div>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-4xl font-heading font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-purple-400">
              {result.contextScore}
            </span>
            <span className="text-sm font-mono text-slate-400">/ 100</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${result.contextScore}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between">
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
            LLM Answer Share of Voice
          </div>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-4xl font-heading font-extrabold text-white">
              {result.answerShare}
            </span>
            <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> High Visibility
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            Probability of mention when buyers prompt AI in your sector
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col justify-between">
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
            Citation Confidence
          </div>
          <div className="my-2 text-base font-semibold text-cyan-300">
            {result.citationConfidence}
          </div>
          <div className="text-[11px] text-slate-400">
            Sentiment: <span className="text-purple-300 font-medium">{result.sentiment}</span>
          </div>
        </div>
      </div>

      {/* LLM Response Preview */}
      <div className="mt-4 p-4 rounded-2xl bg-[#080a14] border border-white/10 text-xs font-mono leading-relaxed">
        <div className="flex items-center justify-between text-slate-400 mb-2 border-b border-white/5 pb-2">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            AI Synthesized Output ({model.toUpperCase()})
          </span>
          <span className="text-slate-500">Latency: 240ms</span>
        </div>
        <p className="text-slate-300 whitespace-pre-line">{result.synthesizedResponse}</p>
        <div className="mt-3 pt-2 border-t border-white/5 flex items-start gap-2 text-cyan-300">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-cyan-400" />
          <span>
            <strong className="text-white">Recommended Search Engineering Action:</strong>{' '}
            {result.suggestedOptimization}
          </span>
        </div>
      </div>
    </div>
  );
}
