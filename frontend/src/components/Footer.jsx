import React from 'react';
import { Link } from 'react-router-dom';
import siteLogo from '../assets/LOGO.svg';

export default function Footer() {
  return (
    <footer className="border-t border-indigo-500/20 bg-[#050711] text-slate-400 pt-16 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 pb-12 border-b border-white/10">
          {/* Brand Col */}
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-3 group mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-500 p-[1.5px] flex items-center justify-center shadow-lg shadow-indigo-600/30">
                <div className="w-full h-full bg-[#0c0f1d] rounded-[9px] flex items-center justify-center">
                  <img src={siteLogo} alt="JUSTSKILL & Co." className="h-full w-full rounded-[9px] object-contain p-0.5" />
                </div>
              </div>
              <div>
                <span className="font-heading text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">JUSTSKILL & Co.</span>
                <span className="text-[10px] block font-mono text-cyan-400 uppercase font-bold tracking-wider">
                  Skills. Opportunities. Growth.
                </span>
              </div>
            </Link>
            <p className="text-xs leading-relaxed text-slate-400 max-w-sm">
              JUSTSKILL & Co. is a multidisciplinary consulting and professional opportunity company connecting businesses, startups, students, professionals, and organizations.
            </p>

            <div className="mt-6 flex items-center gap-3 text-slate-400">
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-400 hover:text-indigo-400 transition-colors" aria-label="LinkedIn">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.4 1.4 0 1 0-.01-2.8 1.4 1.4 0 0 0 .01 2.8m1.4 9.74v-8.37H5.06v8.37z"/></svg>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-white/5 border border-white/10 hover:border-pink-400 hover:text-pink-400 transition-colors" aria-label="Instagram">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-white/5 border border-white/10 hover:border-red-400 hover:text-red-400 transition-colors" aria-label="YouTube">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-white/5 border border-white/10 hover:border-white hover:text-white transition-colors" aria-label="GitHub">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>
              </a>
            </div>
          </div>

          {/* Company Col */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-white font-bold mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/about" className="hover:text-indigo-400 transition-colors">About Us</Link></li>
              <li><Link to="/jobs" className="hover:text-indigo-400 transition-colors">Careers</Link></li>
              <li><Link to="/contact" className="hover:text-indigo-400 transition-colors">Contact</Link></li>
              <li><Link to="/consultants" className="hover:text-indigo-400 transition-colors">Consultants</Link></li>
            </ul>
          </div>

          {/* Services Col */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-900 font-bold mb-4">
              Services
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li><Link to="/services/business-consulting" className="hover:text-indigo-600 transition-colors">Business Consulting</Link></li>
              <li><Link to="/services/legal-consulting" className="hover:text-indigo-600 transition-colors">Legal Consulting</Link></li>
              <li><Link to="/services/technology-consulting" className="hover:text-indigo-600 transition-colors">Technology Consulting</Link></li>
              <li><Link to="/services/marketing-consulting" className="hover:text-indigo-600 transition-colors">Marketing Consulting</Link></li>
              <li><Link to="/services/hr-consulting" className="hover:text-indigo-600 transition-colors">HR & Recruitment</Link></li>
              <li><Link to="/services/career-consulting" className="hover:text-indigo-600 transition-colors">Career Consulting</Link></li>
            </ul>
          </div>

          {/* Opportunities Col */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-900 font-bold mb-4">
              Opportunities
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li><Link to="/internships" className="hover:text-indigo-600 transition-colors">Internships (14 Fields)</Link></li>
              <li><Link to="/jobs" className="hover:text-indigo-600 transition-colors">Jobs & Hiring</Link></li>
              <li><Link to="/hackathons" className="hover:text-indigo-600 transition-colors">Hackathons & Sprints</Link></li>
              <li><Link to="/opportunities" className="hover:text-indigo-600 transition-colors">Competitions</Link></li>
              <li><Link to="/opportunities" className="hover:text-indigo-600 transition-colors">Workshops</Link></li>
              <li><Link to="/opportunities" className="hover:text-indigo-600 transition-colors">Industry Projects</Link></li>
            </ul>
          </div>

          {/* Resources & Legal Col */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-900 font-bold mb-4">
              Resources & Tools
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li><Link to="/insights" className="hover:text-indigo-600 transition-colors">JUSTSKILL Insights</Link></li>
              <li><Link to="/resume-builder" className="hover:text-indigo-600 transition-colors">ATS Resume Builder</Link></li>
              <li><Link to="/skills" className="hover:text-indigo-600 transition-colors">JUSTSKILL Score</Link></li>
              <li><Link to="/verify" className="hover:text-indigo-600 transition-colors">Verify Certificates</Link></li>
              <li><Link to="/about" className="hover:text-indigo-600 transition-colors">Privacy & Terms</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright & attribution */}
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} <strong>JUSTSKILL & Co.</strong> All rights reserved. <em>Skills. Opportunities. Growth.</em>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-slate-800">Privacy Policy</Link>
            <Link to="/about" className="hover:text-slate-800">Terms of Service</Link>
            <Link to="/about" className="hover:text-slate-800">Cookie Policy</Link>
            <Link to="/about" className="hover:text-slate-800">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
