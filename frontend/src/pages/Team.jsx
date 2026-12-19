import React from 'react';
import { Sparkles, ArrowRight, Award, Zap, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

const LEADERSHIP = [
  {
    name: 'Vikramaditya Singhania',
    role: 'Founder & Group Managing Director',
    bio: 'Pioneer of the Search Engineering™ framework and Context Authority architecture across global enterprise markets.',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    tags: ['Search Engineering', 'Entity Graphs', 'LLM Retrieval'],
  },
  {
    name: 'Dr. Rajesh Nair',
    role: 'Chief AI Architect & Principal Consultant',
    bio: 'Ex-AI Research Lead with 14+ years in conversational IR, vector database retrieval, and enterprise semantic indexing.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    tags: ['Generative IR', 'Vector Search', 'AI Defense'],
  },
  {
    name: 'Aarav Mehta',
    role: 'Head of Demand Labs & Enterprise Partnerships',
    bio: 'Architecting B2B pipeline acceleration and workforce AI transformation programs for Fortune 500 accounts.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    tags: ['Demand Labs', 'Workforce Upskilling', 'ABM'],
  },
  {
    name: 'Ananya Sharma',
    role: 'Lead Search Visibility Engineer & Talent Squads',
    bio: 'Specialist in multi-model prompt graph optimization, context layering, and developer skill certification benchmarks.',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    tags: ['Prompt Engineering', 'Talent OS', 'Context Layer'],
  },
];

export default function Team() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#07080f] text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-purple mb-4 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            <span>Leadership & Engineering Pods</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-heading font-extrabold text-white">
            Pioneers of <span className="text-gradient-purple">Search Engineering™.</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300">
            A multidisciplinary team of AI researchers, search engineers, enterprise demand architects, and executive brand strategists.
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {LEADERSHIP.map((member, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-[#0c0e1e] border border-white/10 overflow-hidden flex flex-col justify-between hover:border-purple-500/40 transition-all duration-300 group"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e1e] via-transparent to-transparent" />
              </div>

              <div className="p-6">
                <h3 className="text-lg font-heading font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {member.name}
                </h3>
                <p className="text-xs font-mono text-purple-400 mt-0.5">{member.role}</p>
                <p className="text-xs text-slate-400 mt-3 leading-relaxed">{member.bio}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {member.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/5"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="p-8 rounded-3xl bg-[#0b0d18] border border-purple-500/30 text-center">
          <h3 className="text-xl font-heading font-bold text-white">Join Our Engineering Pods</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-lg mx-auto">
            We are continuously hiring senior Search Engineers, AI Prompt Specialists, and Enterprise Consultants.
          </p>
          <Link
            to="/contact"
            className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-xs text-white bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 shadow transition-all"
          >
            <span>Explore Open Roles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
