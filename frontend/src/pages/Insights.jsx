import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  Sparkles,
  ArrowRight,
  Clock,
  User,
  BookOpen,
} from 'lucide-react';
import { BLOG_POSTS } from '../data/mockData';

const CATEGORIES = ['All', 'Career', 'Technology', 'Business', 'Legal', 'Marketing', 'AI', 'Entrepreneurship', 'Jobs', 'Internships', 'Hackathons'];

export default function Insights() {
  const [selectedCat, setSelectedCat] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = BLOG_POSTS.filter((p) => {
    const matchesCat = selectedCat === 'All' || p.category.toLowerCase().includes(selectedCat.toLowerCase());
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.summary.toLowerCase().includes(search.toLowerCase()) || p.author.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-indigo mb-3 text-xs font-mono font-semibold">
            <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
            <span>JUSTSKILL Insights Hub</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-slate-900">
            Intelligence, Strategy & Career Playbooks
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            Authoritative analysis on Search Engineering™, startup governance, technology architectures, and high-impact hiring.
          </p>
        </div>

        {/* Search & Categories */}
        <div className="mb-8">
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search insights by topic, author, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 shadow-sm"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 text-xs font-medium scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all ${
                  selectedCat === cat
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filtered.map((post) => (
            <div
              key={post.id}
              className="card-premium rounded-3xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="text-[10px] font-mono uppercase px-3 py-1 rounded-full bg-white/95 text-indigo-700 font-bold shadow-sm backdrop-blur">
                      {post.category}
                    </span>
                  </div>
                </div>

                <div className="p-7">
                  <div className="flex items-center gap-3 text-xs font-mono text-slate-400 mb-2">
                    <span>{post.date}</span>
                    <span>• {post.readTime}</span>
                  </div>
                  <h3 className="text-xl font-heading font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">{post.summary}</p>
                </div>
              </div>

              <div className="p-7 pt-0 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-700">
                  <span className="font-semibold">{post.author}</span>
                  <span className="text-slate-400 font-mono text-[11px]">({post.authorRole})</span>
                </div>
                <button className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
