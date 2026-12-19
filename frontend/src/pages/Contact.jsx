import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, Zap, Globe, MessageSquare } from 'lucide-react';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full badge-pill-indigo mb-3 text-xs font-mono font-semibold">
            <Mail className="w-3.5 h-3.5 text-indigo-600" />
            <span>Connect with JUSTSKILL & Co.</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-slate-900">
            Get in Touch with Our Team
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            For corporate consulting retainers, enterprise hiring inquiries, hackathon sponsorships, and university partnerships.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Info Side */}
          <div className="lg:col-span-5 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-lg font-heading font-bold text-slate-900">Global Hubs & Direct Lines</h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">Bengaluru Headquarters</div>
                  <div className="text-slate-500 mt-0.5">Indiranagar 100ft Road, Bengaluru 560038, India</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-cyan-50 text-cyan-600 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">Direct Inquiries</div>
                  <div className="text-slate-500 mt-0.5">contact@justskill.co</div>
                  <div className="text-slate-500">advisory@justskill.co</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">Telephone / Advisory Hotline</div>
                  <div className="text-slate-500 mt-0.5">+91 (80) 4129 8800 / +91 (22) 6744 1200</div>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7 p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
            {submitted ? (
              <div className="text-center py-10 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Inquiry Transmitted</h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Our corporate advisory desk will review your inquiry and connect within 4 business hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-4 text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="space-y-4 text-xs"
              >
                <h3 className="text-base font-heading font-bold text-slate-900 mb-2">Send an Inquiry</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 font-mono uppercase mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vikramaditya"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-mono uppercase mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="vikram@org.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-500 font-mono uppercase mb-1">Organization / Entity</label>
                  <input
                    type="text"
                    placeholder="Company, University, or Startup Name"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-mono uppercase mb-1">Message / Engagement Details</label>
                  <textarea
                    rows="4"
                    required
                    placeholder="Tell us about your consulting, hiring, or hackathon partnership requirements..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all"
                >
                  Transmit Message →
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
