import React from 'react';
import { ShieldCheck, Award, Zap, Building2, Globe2, Sparkles } from 'lucide-react';

const BRANDS = [
  { name: 'NEXUS CLOUD AI', badge: 'Enterprise SaaS' },
  { name: 'FINMETRIC GLOBAL', badge: 'Fintech & BFSI' },
  { name: 'QUANTUM HEALTH', badge: 'Lifesciences' },
  { name: 'HYPERSCALE LABS', badge: 'AI Infrastructure' },
  { name: 'AURA MOBILITY', badge: 'EV & Aviation' },
  { name: 'VORTEX COMMERCE', badge: 'E-commerce & Retail' },
  { name: 'SYNERGY CAPITAL', badge: 'Private Equity' },
];

export default function MarqueeTicker() {
  return (
    <div className="relative w-full overflow-hidden border-y border-white/10 bg-[#080913]/80 py-6 backdrop-blur-md">
      {/* Side gradient overlays for seamless fade */}
      <div className="absolute top-0 bottom-0 left-0 w-24 bg-gradient-to-r from-[#07080f] to-transparent z-10 pointer-events-none" />
      <div className="absolute top-0 bottom-0 right-0 w-24 bg-gradient-to-l from-[#07080f] to-transparent z-10 pointer-events-none" />

      <div className="flex items-center gap-12 animate-marquee">
        {[...BRANDS, ...BRANDS].map((brand, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3 px-5 py-2 rounded-xl bg-white/[0.03] border border-white/5 hover:border-purple-500/30 transition-colors whitespace-nowrap group"
          >
            <Building2 className="w-4 h-4 text-purple-400 group-hover:text-cyan-400 transition-colors" />
            <span className="font-heading font-bold text-sm tracking-wider text-slate-300 group-hover:text-white transition-colors">
              {brand.name}
            </span>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-purple-950/40 text-purple-300 border border-purple-500/20">
              {brand.badge}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
