import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserCheck,
  Search,
  Star,
  Clock,
  MapPin,
  Calendar,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Scale,
  Cpu,
  BarChart3,
  Users,
  GraduationCap,
} from 'lucide-react';
import { CONSULTANTS } from '../data/mockData';

const EXPERTISE_FILTERS = ['All', 'Technology', 'Legal', 'Business', 'Marketing', 'HR & Recruitment', 'Career'];

export default function Consultants() {
  const [selectedExpertise, setSelectedExpertise] = useState('All');
  const [search, setSearch] = useState('');
  const [bookingConsultant, setBookingConsultant] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookedSuccess, setBookedSuccess] = useState(false);

  const filtered = CONSULTANTS.filter((c) => {
    const matchesExp = selectedExpertise === 'All' || c.category.toLowerCase().includes(selectedExpertise.toLowerCase());
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.expertise.some((e) => e.toLowerCase().includes(search.toLowerCase()));
    return matchesExp && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#070913] text-slate-100 animate-fade-in-up">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full badge-pill-purple mb-3 text-xs font-mono font-semibold backdrop-blur-md">
            <UserCheck className="w-3.5 h-3.5 text-purple-400" />
            <span>Verified Advisory Marketplace</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-white">
            Consult with <span className="text-gradient-purple">World-Class Experts</span>
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            Book 1:1 strategy consultations across Business, Corporate Law, AI/Cloud Technology, Growth Marketing, HR, and Executive Career Trajectory.
          </p>
        </div>

        {/* Search & Category Pills */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search consultant name, specific expertise (e.g. Search Engineering, Term Sheets, AI/ML)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-400 shadow-lg backdrop-blur-md"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 text-xs font-medium scrollbar-none">
            {EXPERTISE_FILTERS.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedExpertise(cat)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  selectedExpertise === cat
                    ? 'bg-purple-600 text-white font-semibold shadow-lg shadow-purple-600/30'
                    : 'bg-white/5 text-slate-400 hover:text-white border border-white/10 hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Consultant Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="card-interactive p-6 rounded-3xl flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start gap-4 mb-4">
                  <img
                    src={c.photo}
                    alt={c.name}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-purple-500/30 group-hover:scale-105 transition-transform duration-300 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{c.rating}</span>
                      <span className="text-slate-400 font-normal font-mono">({c.reviewsCount} reviews)</span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-0.5 group-hover:text-purple-300 transition-colors">{c.name}</h3>
                    <p className="text-xs font-mono text-purple-400 font-semibold">{c.category} Consultant</p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 font-medium">{c.title}</p>
                <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{c.bio}</p>

                <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap gap-1">
                  {c.expertise.map((exp, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300"
                    >
                      {exp}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Consultation Fee</div>
                  <div className="text-sm font-heading font-bold text-white">${c.startingFee} <span className="text-xs text-slate-400 font-normal">/ hr</span></div>
                </div>
                <button
                  onClick={() => {
                    setBookingConsultant(c);
                    setSelectedSlot(c.availableSlots[0]);
                    setBookedSuccess(false);
                  }}
                  className="btn-glow px-4 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 shadow-sm transition-all"
                >
                  Book 1:1 Session
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Booking Modal & Checkout Workflow */}
        {bookingConsultant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="w-full max-w-lg p-6 sm:p-8 rounded-3xl bg-[#0c0f1d] border border-white/15 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
              {!bookedSuccess ? (
                <>
                  <div className="flex items-start justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={bookingConsultant.photo}
                        alt={bookingConsultant.name}
                        className="w-12 h-12 rounded-xl object-cover border border-purple-500/30"
                      />
                      <div>
                        <h3 className="text-base font-bold text-white">{bookingConsultant.name}</h3>
                        <p className="text-xs text-purple-400 font-mono">{bookingConsultant.category} • ${bookingConsultant.startingFee}/hr</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setBookingConsultant(null)}
                      className="text-slate-400 hover:text-white text-sm font-bold"
                    >
                      ✕
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-400 mb-2">
                      Select Available Time Slot
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {bookingConsultant.availableSlots.map((slot, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`p-2.5 rounded-xl border text-xs font-mono transition-all ${
                            selectedSlot === slot
                              ? 'bg-purple-500/20 border-purple-500 text-purple-300 font-bold'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/20'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-400 mb-1">
                      Consultation Topic & Objectives
                    </label>
                    <textarea
                      rows="3"
                      placeholder="Briefly describe what you would like to cover (e.g. strategy audit, contract review, vector indexing)..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-400"
                    />
                  </div>

                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs font-mono flex items-center justify-between">
                    <span className="text-slate-400">Total Consultation Fee:</span>
                    <span className="font-bold text-cyan-400 text-sm">${bookingConsultant.startingFee}.00 USD</span>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setBookedSuccess(true)}
                      className="flex-1 py-3 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-600/30 transition-all"
                    >
                      Proceed to Secure Payment & Confirm →
                    </button>
                    <button
                      onClick={() => setBookingConsultant(null)}
                      className="px-4 py-3 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/10 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center space-y-4 py-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-heading font-bold text-white">
                    Consultation Booked & Confirmed!
                  </h3>
                  <p className="text-xs text-slate-300 max-w-sm mx-auto">
                    Your appointment with <strong className="text-white">{bookingConsultant.name}</strong> is reserved for <strong className="text-indigo-400">{selectedSlot}</strong>. Invoice <strong>INV-JS-9420</strong> generated.
                  </p>
                  <div className="flex gap-3 pt-2">
                    <Link
                      to="/portal/client"
                      className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-600/30 transition-all"
                    >
                      View in Client Portal
                    </Link>
                    <button
                      onClick={() => setBookingConsultant(null)}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/10 transition-all"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
