import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  ArrowRight,
  TrendingUp,
  Brain,
  Video,
  FileText,
  Sparkles,
  Award,
  ExternalLink,
  Search,
  CheckCircle2,
  Calendar,
  Layers,
} from 'lucide-react';

export default function FounderHub() {
  const [activeFilter, setActiveFilter] = useState('all');

  const FOUNDER_POSTS = [
    {
      id: 'f1',
      title: 'Why AI Answers Change Even When Your Content Stays the Same',
      type: 'article',
      category: 'Search Engineering™',
      date: 'Oct 04, 2026',
      readTime: '6 min read',
      excerpt: 'AI models dynamically reweight entity vectors based on real-time conversational context, not static page ranking. Here is how to lock in your authority.',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600',
    },
    {
      id: 'f2',
      title: 'Keynote: Winning the Zero-Click World in the AI Age',
      type: 'video',
      category: 'Keynote & Media',
      date: 'Sep 28, 2026',
      readTime: '18 min keynote',
      excerpt: 'Why winning attention no longer depends on winning the click. Brands need to be cited as the definitive source when nobody visits a website.',
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600',
    },
    {
      id: 'f3',
      title: 'How AI Answer Engines Decide Which Content Gets Used',
      type: 'article',
      category: 'LLM Mechanics',
      date: 'Sep 19, 2026',
      readTime: '8 min read',
      excerpt: 'Inside the retrieval augmented generation (RAG) and entity clustering pipelines of ChatGPT, Perplexity, and Gemini.',
      image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600',
    },
    {
      id: 'f4',
      title: 'Why Do Strong Brands Suddenly Vanish From AI Answers?',
      type: 'article',
      category: 'Search Engineering™',
      date: 'Aug 30, 2026',
      readTime: '5 min read',
      excerpt: 'Entity decay and citation gap analysis: why legacy brands lose their spot to nimbler competitors with tighter semantic graphs.',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600',
    },
    {
      id: 'f5',
      title: 'The Future of Talent: Why Resume Keywords Fail in Modern Hiring',
      type: 'article',
      category: 'Talent & Skills',
      date: 'Aug 14, 2026',
      readTime: '7 min read',
      excerpt: 'How JUSTSKILL Context Scoring evaluates verified problem-solving and technical proofs rather than inflated keyword lists.',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600',
    },
    {
      id: 'f6',
      title: 'The Room Where It Happens: Building the Multidisciplinary Ecosystem',
      type: 'video',
      category: 'Leadership & Scale',
      date: 'Jul 26, 2026',
      readTime: '24 min fireside',
      excerpt: 'Connecting strategy consulting, legal frameworks, and engineer opportunities into a single unified innovation engine.',
      image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600',
    },
  ];

  const filteredPosts =
    activeFilter === 'all'
      ? FOUNDER_POSTS
      : FOUNDER_POSTS.filter((p) => p.type === activeFilter || p.category.toLowerCase().includes(activeFilter));

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#050711] text-slate-100">
      <div className="mx-auto max-w-7xl">
        {/* Top Hero Banner */}
        <div className="relative p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#090d20] via-indigo-950/40 to-[#070913] border border-cyan-500/30 shadow-2xl overflow-hidden mb-12">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 blur-[120px] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-xs font-mono mb-4">
                <Brain className="w-3.5 h-3.5" />
                <span>Founder's Hub • Leadership & Unfiltered Perspectives</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-white tracking-tight">
                From the Founder's Desk: <br />
                <span className="text-gradient-fta">Navigating the Chaos of AI Growth.</span>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl font-light leading-relaxed">
                Welcome to my personal collection of frameworks, unfiltered lessons from the AI and talent trenches, and daily reflections on engineering Context Authority for modern organizations.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/consultants"
                  className="px-6 py-3 rounded-full text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-300 shadow-lg shadow-cyan-400/20 transition-all hover:scale-105"
                >
                  Book 1:1 Strategy Advisory →
                </Link>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-full text-xs font-semibold text-slate-200 bg-white/10 hover:bg-white/20 border border-white/10 transition-all"
                >
                  Follow on LinkedIn
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-3xl blur opacity-40 group-hover:opacity-75 transition duration-500" />
                <div className="relative rounded-3xl overflow-hidden border border-white/20 bg-[#090d20]">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500"
                    alt="Founder & MD - JUSTSKILL & Co."
                    className="w-72 h-80 object-cover object-top"
                  />
                  <div className="p-4 bg-[#090d20]/90 backdrop-blur-md border-t border-white/10 text-center">
                    <div className="font-heading font-bold text-white text-base">Senthil Kumar / Founder</div>
                    <div className="text-[11px] font-mono text-cyan-400 mt-0.5">Founder & Managing Director</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-8 overflow-x-auto text-xs">
          {[
            { id: 'all', label: 'All Perspectives' },
            { id: 'article', label: 'Frameworks & Articles' },
            { id: 'video', label: 'Keynotes & Talks' },
            { id: 'search', label: 'Search Engineering™' },
            { id: 'talent', label: 'Talent & Skills' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-4 py-2 rounded-full transition-all whitespace-nowrap font-medium ${
                activeFilter === tab.id
                  ? 'bg-cyan-500 text-black font-bold shadow-md shadow-cyan-500/20'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Articles & Media Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="glass-panel-dark rounded-3xl overflow-hidden border border-white/10 hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-[#050711]/80 backdrop-blur-md text-cyan-400 font-bold border border-cyan-500/30">
                      {post.category}
                    </span>
                  </div>
                  {post.type === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <div className="w-12 h-12 rounded-full bg-cyan-400 text-black flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Video className="w-5 h-5 ml-0.5" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                    <span>{post.date}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-3 font-light leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0">
                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-cyan-400 font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                    <span>Read Full Perspective</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
