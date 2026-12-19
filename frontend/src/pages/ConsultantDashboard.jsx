import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  UserCheck,
  Calendar,
  Clock,
  Video,
  DollarSign,
  TrendingUp,
  Star,
  CheckCircle2,
  Sparkles,
  MessageSquare,
  FileText,
} from 'lucide-react';

export default function ConsultantDashboard() {
  const { user } = useAuth();
  const { section } = useParams();
  const navigate = useNavigate();
  const activeTab = section || 'appointments';
  const setActiveTab = (tabId) => navigate(tabId === 'appointments' ? '/portal/consultant' : `/portal/consultant/${tabId}`);

  const profile = user?.role === 'consultant' ? user : {
    name: user?.name || 'Consultant Account',
    title: user?.specialization || 'Sign in with a consultant account',
    category: user?.category || 'Consulting',
    consultationFee: user?.consultationFee || 0,
    metrics: { completedSessions: 0, activeRetainers: 0, monthlyEarnings: '$0', rating: '—' },
    upcomingAppointments: [],
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-7xl">
        {/* Top Header Card */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={profile.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'}
              alt={profile.name}
              className="w-18 h-18 rounded-2xl object-cover border-2 border-purple-500 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-heading font-bold text-slate-900">{profile.name}</h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold border border-purple-200">
                  Verified Consultant
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {profile.title} • Fee: <strong className="text-purple-700 font-mono">${profile.consultationFee || 280}/hr</strong>
              </p>
              <div className="flex items-center gap-2 mt-2 text-xs font-mono text-amber-600 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{profile.metrics?.rating || '—'} Rating</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-purple-600 hover:bg-purple-700 shadow-sm transition-all">
              Update Availability Calendar
            </button>
          </div>
        </div>

        {/* Analytics KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-mono text-slate-500 uppercase">Monthly Advisory Earnings</div>
            <div className="text-3xl font-heading font-bold text-emerald-600 mt-2">{profile.metrics?.monthlyEarnings || '$0'}</div>
            <div className="text-xs text-slate-500 mt-1">Direct payout on 1st of month</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-mono text-slate-500 uppercase">Completed Sessions</div>
            <div className="text-3xl font-heading font-bold text-slate-900 mt-2">{profile.metrics?.completedSessions || 0} Calls</div>
            <div className="text-xs text-slate-500 mt-1">Recorded session count</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-mono text-slate-500 uppercase">Active Retainers</div>
            <div className="text-3xl font-heading font-bold text-purple-600 mt-2">{profile.metrics?.activeRetainers || 0} Clients</div>
            <div className="text-xs text-slate-500 mt-1">Ongoing monthly advisory</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-mono text-slate-500 uppercase">Upcoming Appointments</div>
            <div className="text-3xl font-heading font-bold text-cyan-600 mt-2">{(profile.upcomingAppointments || []).length}</div>
            <div className="text-xs text-slate-500 mt-1">Scheduled consultation calls</div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 mb-8 text-xs font-medium">
          {[
            { id: 'appointments', label: `Appointment Management (${(profile.upcomingAppointments || []).length})` },
            { id: 'requests', label: 'Consultation Requests' },
            { id: 'profile', label: 'Consultant Profile' },
            { id: 'services', label: 'Services' },
            { id: 'payments', label: 'Payments' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === tab.id ? 'bg-purple-600 text-white font-semibold shadow-sm' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <Link to="/consultants" className="px-4 py-2 rounded-xl bg-purple-50 text-purple-700 font-semibold hover:bg-purple-100">
            Consultation Booking
          </Link>
          <Link to="/portal/client" className="px-4 py-2 rounded-xl bg-amber-50 text-amber-700 font-semibold hover:bg-amber-100">
            Client Dashboard →
          </Link>
        </div>

        {/* Appointments List */}
        {activeTab === 'appointments' && (
          <div className="space-y-4">
            {(profile.upcomingAppointments || []).length === 0 ? (
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm text-center text-sm text-slate-500">
                No upcoming appointments scheduled yet.
              </div>
            ) : (profile.upcomingAppointments || []).map((apt) => (
              <div key={apt.id} className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-purple-700 font-bold">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{apt.time} ({apt.duration})</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 mt-1">{apt.clientName}</h4>
                  <p className="text-xs text-slate-600">{apt.topic}</p>
                  <div className="text-xs font-mono font-bold text-emerald-600 mt-1">Fee: {apt.fee} (Paid)</div>
                </div>

                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 flex items-center gap-1.5 shadow-sm">
                    <Video className="w-4 h-4" />
                    <span>Launch Strategy Room</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-heading font-bold text-slate-900">Inbound Strategy Inquiries</h3>
            <p className="text-sm text-slate-500">No pending consultation requests yet.</p>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-base font-heading font-bold text-slate-900">Consultant Profile</h3>
            <p className="text-sm text-slate-600">{profile.name} — {profile.title}</p>
            <p className="text-xs font-mono text-purple-700">Practice Area: {profile.category || 'Technology'} · Hourly Rate: ${profile.consultationFee || 280}/hr</p>
          </div>
        )}

        {activeTab === 'services' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-heading font-bold text-slate-900">Advisory Services Offered</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <h4 className="text-sm font-bold text-slate-900">1:1 Architecture &amp; AI Search Audit</h4>
                <p className="text-xs text-slate-600 mt-1">60-minute deep-dive diagnostic · $280</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <h4 className="text-sm font-bold text-slate-900">Monthly Enterprise Retainer</h4>
                <p className="text-xs text-slate-600 mt-1">Weekly advisory sprints &amp; team enablement · $2,400/mo</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-heading font-bold text-slate-900">Payments &amp; Payout Ledger</h3>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">October 2026 Payout</p>
                <p className="text-xs text-slate-600">Processed via JUSTSKILL Escrow</p>
              </div>
              <span className="text-lg font-heading font-bold text-emerald-700">{profile.metrics?.monthlyEarnings || '$14,800'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
