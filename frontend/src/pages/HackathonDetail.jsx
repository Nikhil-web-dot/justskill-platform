import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { submitOpportunityApplication } from '../utils/applicationApi';
import {
  Trophy,
  Calendar,
  Users,
  Award,
  CheckCircle2,
  ArrowLeft,
  Upload,
  Link2,
  Video,
  FileText,
  Clock,
  Sparkles,
  Building2,
} from 'lucide-react';
import { fetchCompanyOpportunity } from '../utils/opportunityApi';

export default function HackathonDetail() {
  const { refreshNotifications } = useAuth();
  const { hackId } = useParams();
  const [hack, setHack] = useState(null);
  const [loadingHack, setLoadingHack] = useState(true);
  const [hackLoadError, setHackLoadError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingHack(true);
    fetchCompanyOpportunity(hackId).then((item) => { if (active) setHack(item); })
      .catch((error) => { if (active) setHackLoadError(error.message); })
      .finally(() => { if (active) setLoadingHack(false); });
    return () => { active = false; };
  }, [hackId]);

  const [registerModal, setRegisterModal] = useState(false);
  const [submitModal, setSubmitModal] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [submittedProject, setSubmittedProject] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [registrationError, setRegistrationError] = useState('');
  const [registrationEmailSent, setRegistrationEmailSent] = useState(false);

  const registerTeam = async (event) => {
    event.preventDefault();
    setRegistering(true);
    setRegistrationError('');
    try {
      const result = await submitOpportunityApplication(hack, 'hackathon', {
        teamName,
        teamMembers: members.split(',').map((email) => email.trim()).filter(Boolean),
      });
      setRegistrationEmailSent(result.emailSent);
      setRegistered(true);
      setRegisterModal(false);
      await refreshNotifications();
    } catch (error) {
      setRegistrationError(error.message);
    } finally {
      setRegistering(false);
    }
  };

  // Form states
  const [teamName, setTeamName] = useState('');
  const [members, setMembers] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [presentationUrl, setPresentationUrl] = useState('');

  if (loadingHack) return <div className="min-h-screen pt-32 px-4 text-center text-slate-500">Loading company hackathon…</div>;
  if (!hack) return <div className="min-h-screen pt-32 px-4 text-center"><p className="text-slate-700">{hackLoadError || 'This company hackathon is no longer available.'}</p><Link to="/hackathons" className="mt-4 inline-block text-indigo-600 underline">Browse company hackathons</Link></div>;

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] text-slate-900">
      <div className="mx-auto max-w-5xl">
        {/* Back Link */}
        <Link
          to="/hackathons"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Hackathons</span>
        </Link>

        {/* Hero Banner */}
        <div className="rounded-3xl bg-slate-900 text-white overflow-hidden shadow-2xl mb-10">
          <div className="relative h-64 sm:h-80 overflow-hidden">
            {hack.banner ? <img src={hack.banner} alt={hack.title} className="w-full h-full object-cover opacity-60" /> : <div className="h-full w-full bg-gradient-to-br from-slate-800 to-indigo-900" aria-hidden="true" />}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="flex gap-2 mb-2">
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-emerald-500 text-white font-bold">
                    {hack.status}
                  </span>
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-white/20 text-white backdrop-blur">
                    {hack.mode}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-heading font-bold text-white">{hack.title}</h1>
                <p className="text-xs sm:text-sm text-indigo-300 font-medium mt-1">{hack.theme}</p>
              </div>

              <div className="flex gap-2">
                {!registered ? (
                  <button
                    onClick={() => setRegisterModal(true)}
                    className="px-6 py-3 rounded-full text-xs font-bold text-slate-900 bg-amber-400 hover:bg-amber-300 shadow-lg transition-all"
                  >
                    Register Team Now
                  </button>
                ) : (
                  <button
                    onClick={() => setSubmitModal(true)}
                    className="px-6 py-3 rounded-full text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg transition-all"
                  >
                    Submit Project Work →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {registered && <p role="status" className="mb-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Your team registration was saved. A notification was added to your account.{registrationEmailSent ? ' A confirmation email was sent.' : ' Email confirmation is unavailable; check your SMTP settings.'}</p>}

        {/* Details Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Problem Statements */}
            <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-lg font-heading font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span>Problem Statements & Challenge Tracks</span>
              </h2>
              <div className="space-y-3">
                {(hack.problemStatements || [hack.description]).map((ps, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs font-medium text-slate-800 leading-relaxed">{ps}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Rules & Guidelines */}
            <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-lg font-heading font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Sprint Rules & Submission Criteria</span>
              </h2>
              <ul className="space-y-2.5 text-xs text-slate-700">
                {(hack.rules || []).map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Prize Card */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 shadow-sm space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-amber-800 font-bold flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-600" />
                <span>Prize Pool Breakdown</span>
              </div>
              <div className="text-xl font-heading font-bold text-slate-900">{hack.prizePool}</div>
              <ul className="text-xs text-slate-700 space-y-1 pt-2 border-t border-amber-200/60">
                <li>• 1st Place: ₹5,00,000 + Venture Fast-Track</li>
                <li>• 2nd Place: ₹3,00,000 + Cloud Credits</li>
                <li>• 3rd Place: ₹2,00,000 + Swag Pods</li>
                <li>• Verifiable Certificates for all participants</li>
              </ul>
            </div>

            {/* Timeline */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-600" />
                <span>Sprint Timeline</span>
              </h3>
              <div className="space-y-3 text-xs font-mono">
                {(hack.timeline || []).map((t, idx) => (
                  <div key={idx} className="pb-2 border-b border-slate-100 last:border-0">
                    <div className="text-indigo-600 font-bold">{t.date}</div>
                    <div className="text-slate-700 font-sans mt-0.5">{t.event}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sponsors */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold">
                Official Sponsors & Partners
              </h3>
              <div className="flex flex-wrap gap-2">
                {(hack.sponsors || [hack.company]).map((sp, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium">
                    {sp}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Register Modal */}
        {registerModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-4">
              <h3 className="text-lg font-heading font-bold text-slate-900">
                Register Team for Hackathon
              </h3>
              <form onSubmit={registerTeam} className="space-y-3">
                {registrationError && <p role="alert" className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{registrationError} {registrationError.includes('sign in') && <Link to="/login" className="font-semibold underline">Sign in</Link>}</p>}
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-500 mb-1">Team Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VectorCrafters"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-500 mb-1">Team Member Emails (comma separated)</label>
                  <input
                    type="text"
                    required
                    placeholder="alex@univ.edu, rohan@univ.edu"
                    value={members}
                    onChange={(e) => setMembers(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button type="submit" disabled={registering} className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60">
                    {registering ? 'Registering…' : 'Confirm Registration'}
                  </button>
                  <button type="button" onClick={() => setRegisterModal(false)} className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Project Submission Modal */}
        {submitModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="w-full max-w-lg p-6 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-4">
              <h3 className="text-lg font-heading font-bold text-slate-900">
                Submit Hackathon Final Project
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmittedProject(true);
                  setSubmitModal(false);
                }}
                className="space-y-3"
              >
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-500 mb-1">Project Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ContextGuard AI"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-500 mb-1">GitHub Repository Link *</label>
                  <input
                    type="url"
                    required
                    placeholder="https://github.com/team/contextguard"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-500 mb-1">Demo Video URL</label>
                    <input
                      type="url"
                      placeholder="https://youtube.com/watch?v=..."
                      value={demoUrl}
                      onChange={(e) => setDemoUrl(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-500 mb-1">Slide Deck / Pitch</label>
                    <input
                      type="url"
                      placeholder="https://pitch.com/deck/..."
                      value={presentationUrl}
                      onChange={(e) => setPresentationUrl(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button type="submit" className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700">
                    Submit Project for Jury Evaluation
                  </button>
                  <button type="button" onClick={() => setSubmitModal(false)} className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
