import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  UserCheck,
  Calendar,
  Clock,
  Video,
  FileText,
  Star,
  CheckCircle2,
  Plus,
  DollarSign,
  Download,
} from 'lucide-react';

export default function ClientDashboard() {
  const { user } = useAuth();
  const [reviewModal, setReviewModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [submittedReview, setSubmittedReview] = useState(false);

  const profile = user?.role === 'client' ? user : {
    name: user?.name || 'Client Account',
    companyName: user?.companyName || '',
    title: user?.title || 'Client Portal',
    consultationsBooked: user?.consultationsBooked || [],
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-7xl">
        {/* Top Header Card */}
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"
              alt={profile.name}
              className="w-18 h-18 rounded-2xl object-cover border-2 border-amber-500 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-heading font-bold text-slate-900">{profile.name}</h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold border border-amber-200">
                  Client Account
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {profile.title} • {profile.companyName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/consultants"
              className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-amber-600 hover:bg-amber-700 shadow-sm transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Book New Advisory Session</span>
            </Link>
          </div>
        </div>

        {/* Booked Consultations List */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6 mb-8">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-heading font-bold text-slate-900">
              My Booked Consultations & Strategy Sessions
            </h3>
            <span className="text-xs font-mono text-slate-500">Workflow: Request → Confirmed → Meeting → Review</span>
          </div>

          <div className="space-y-4">
            {(profile.consultationsBooked || []).map((b) => (
              <div
                key={b.id}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-indigo-600 font-bold uppercase">{b.category}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                      {b.status}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 mt-1">{b.topic}</h4>
                  <p className="text-xs text-slate-600">With Consultant: <strong>{b.consultantName}</strong> • Date: {b.date}</p>
                  <div className="text-xs font-mono text-slate-500 mt-1 flex items-center gap-3">
                    <span className="text-emerald-700 font-bold">{b.paymentStatus}</span>
                    <span>Invoice: {b.invoiceId}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {b.status === 'Scheduled' ? (
                    <button className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center gap-1.5 shadow-sm">
                      <Video className="w-4 h-4" />
                      <span>Join Strategy Room</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setReviewModal(b);
                        setSubmittedReview(false);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200"
                    >
                      {b.reviewed ? '★ Review Submitted' : '★ Write Client Review'}
                    </button>
                  )}
                  <button className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100" title="Download Invoice">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Review Modal */}
        {reviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-4">
              <h3 className="text-lg font-heading font-bold text-slate-900">
                Rate & Review Consultation
              </h3>
              {!submittedReview ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Session with <strong>{reviewModal.consultantName}</strong> ({reviewModal.category})
                  </p>
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-500 mb-1">Rating (1 to 5 Stars)</label>
                    <div className="flex gap-2 text-amber-400 cursor-pointer">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          onClick={() => setRating(star)}
                          className={`w-6 h-6 ${star <= rating ? 'fill-amber-400' : 'text-slate-300'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-500 mb-1">Written Feedback</label>
                    <textarea
                      rows="3"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Share your experience and strategic value delivered..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setSubmittedReview(true)}
                      className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700"
                    >
                      Submit Review
                    </button>
                    <button
                      onClick={() => setReviewModal(null)}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-3 py-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-slate-900">Thank you for your review!</h4>
                  <p className="text-xs text-slate-500">Your feedback helps maintain institutional excellence across our consultant network.</p>
                  <button
                    onClick={() => setReviewModal(null)}
                    className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
