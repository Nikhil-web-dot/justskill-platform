import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import siteLogo from '../assets/LOGO.svg';
import CompanyProfileEditor from '../components/CompanyProfileEditor';
import StudentResumeDirectory from '../components/StudentResumeDirectory';
import {
  Building2,
  LogOut,
  Plus,
  Search,
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

function resumeHref(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function applicationDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

export default function CompanyDashboard() {
  const { user, setUser, logout } = useAuth();
  const { section } = useParams();
  const navigate = useNavigate();
  const activeTab = section || 'resumes';
  const setActiveTab = (tabId) => navigate(tabId === 'resumes' ? '/portal/company' : `/portal/company/${tabId}`);
  const [recruiterSearch, setRecruiterSearch] = useState('');
  const [modalType, setModalType] = useState(null); // 'job', 'internship', 'hackathon'
  const [successMsg, setSuccessMsg] = useState('');
  const [postingError, setPostingError] = useState('');
  const [posting, setPosting] = useState(false);
  const [companyPostings, setCompanyPostings] = useState([]);
  const [postingsLoading, setPostingsLoading] = useState(true);
  const [bannerPreview, setBannerPreview] = useState('');
  const [bannerError, setBannerError] = useState('');
  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [applicationsError, setApplicationsError] = useState('');
  const [applicationTotal, setApplicationTotal] = useState(0);
  const [updatingApplicationId, setUpdatingApplicationId] = useState(null);
  const [applicationActionError, setApplicationActionError] = useState('');
  const [certificateApplication, setCertificateApplication] = useState(null);
  const [certificateCompletionDate, setCertificateCompletionDate] = useState('');
  const [certificateGrade, setCertificateGrade] = useState('');
  const [certificateSkills, setCertificateSkills] = useState('');
  const [issuingCertificate, setIssuingCertificate] = useState(false);
  const [certificateError, setCertificateError] = useState('');
  const [instituteAmbassadors, setInstituteAmbassadors] = useState([]);
  const [ambassadorsLoading, setAmbassadorsLoading] = useState(true);
  const [ambassadorsError, setAmbassadorsError] = useState('');
  const [companyInstitutes, setCompanyInstitutes] = useState([]);
  const [institutesLoading, setInstitutesLoading] = useState(true);
  const [institutesError, setInstitutesError] = useState('');
  const [selectedInstituteFilter, setSelectedInstituteFilter] = useState('');

  const updateApplicationStatus = async (application, status) => {
    setUpdatingApplicationId(application.id);
    setApplicationActionError('');
    try {
      const token = localStorage.getItem('justskill_auth_token');
      const response = await fetch(`${API_BASE_URL}/companies/applications/${application.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`,
        },
        body: JSON.stringify({ status }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not update this application.');
      setApplications((current) => current.map((item) => item.id === application.id
        ? { ...item, status: result.application?.status || status }
        : item));
    } catch (error) {
      setApplicationActionError(error.message || 'Could not update this application.');
    } finally {
      setUpdatingApplicationId(null);
    }
  };

  const handleIssueCertificate = async (event) => {
    event.preventDefault();
    if (!certificateApplication) return;
    setIssuingCertificate(true);
    setCertificateError('');
    try {
      const token = localStorage.getItem('justskill_auth_token');
      const response = await fetch(`${API_BASE_URL}/companies/applications/${certificateApplication.id}/certificate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`,
        },
        body: JSON.stringify({
          completionDate: certificateCompletionDate,
          grade: certificateGrade,
          skillsVerified: certificateSkills.split(',').map((skill) => skill.trim()).filter(Boolean),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not issue the certificate.');
      setApplications((current) => current.map((item) => item.id === certificateApplication.id
        ? { ...item, certificateId: result.certificate?.id || '' }
        : item));
      setCertificateApplication(null);
      setCertificateCompletionDate('');
      setCertificateGrade('');
      setCertificateSkills('');
    } catch (error) {
      setCertificateError(error.message || 'Could not issue the certificate.');
    } finally {
      setIssuingCertificate(false);
    }
  };

  useEffect(() => {
    let active = true;
    const loadPostings = async () => {
      setPostingsLoading(true);
      try {
        const token = localStorage.getItem('justskill_auth_token');
        const response = await fetch(`${API_BASE_URL}/opportunities/company`, { headers: { Authorization: `Bearer ${token || ''}` } });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Could not load your postings.');
        if (active) setCompanyPostings(Array.isArray(result.opportunities) ? result.opportunities : []);
      } catch (error) {
        if (active) setPostingError(error.message);
      } finally {
        if (active) setPostingsLoading(false);
      }
    };
    loadPostings();
    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    const loadApplications = async () => {
      setApplicationsLoading(true);
      setApplicationsError('');
      try {
        const token = localStorage.getItem('justskill_auth_token');
        const response = await fetch(`${API_BASE_URL}/companies/applications`, {
          headers: { Authorization: `Bearer ${token || ''}` },
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Could not load your applications.');
        if (active) {
          setApplications(Array.isArray(result.applications) ? result.applications : []);
          setApplicationTotal(Number(result.total) || 0);
        }
      } catch (error) {
        if (active) {
          setApplications([]);
          setApplicationsError(error.message);
        }
      } finally {
        if (active) setApplicationsLoading(false);
      }
    };
    loadApplications();
    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    const loadCompanyInstitutes = async (showLoading = false) => {
      if (showLoading) setInstitutesLoading(true);
      setInstitutesError('');
      try {
        const token = localStorage.getItem('justskill_auth_token');
        const response = await fetch(`${API_BASE_URL}/companies/institutes`, {
          headers: { Authorization: `Bearer ${token || ''}` },
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Could not load institutes.');
        if (active) setCompanyInstitutes(Array.isArray(result.institutes) ? result.institutes : []);
      } catch (error) {
        if (active) {
          setCompanyInstitutes([]);
          setInstitutesError(error.message);
        }
      } finally {
        if (active) setInstitutesLoading(false);
      }
    };
    loadCompanyInstitutes(true);
    const refreshTimer = window.setInterval(() => loadCompanyInstitutes(), 60000);
    const refreshOnFocus = () => loadCompanyInstitutes();
    window.addEventListener('focus', refreshOnFocus);
    return () => {
      active = false;
      window.clearInterval(refreshTimer);
      window.removeEventListener('focus', refreshOnFocus);
    };
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    const loadInstituteRepresentatives = async (showLoading = false) => {
      if (showLoading) setAmbassadorsLoading(true);
      setAmbassadorsError('');
      try {
        const token = localStorage.getItem('justskill_auth_token');
        const response = await fetch(`${API_BASE_URL}/companies/institute-ambassadors`, {
          headers: { Authorization: `Bearer ${token || ''}` },
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Could not load institute ambassadors.');
        if (active) setInstituteAmbassadors(Array.isArray(result.ambassadors) ? result.ambassadors : []);
      } catch (error) {
        if (active) {
          setInstituteAmbassadors([]);
          setAmbassadorsError(error.message);
        }
      } finally {
        if (active) setAmbassadorsLoading(false);
      }
    };
    loadInstituteRepresentatives(true);
    const refreshTimer = window.setInterval(() => loadInstituteRepresentatives(), 60000);
    const refreshOnFocus = () => loadInstituteRepresentatives();
    window.addEventListener('focus', refreshOnFocus);
    return () => {
      active = false;
      window.clearInterval(refreshTimer);
      window.removeEventListener('focus', refreshOnFocus);
    };
  }, [user?.id]);

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    setPosting(true);
    setPostingError('');
    const form = new FormData(e.currentTarget);
    try {
      const token = localStorage.getItem('justskill_auth_token');
      const response = await fetch(`${API_BASE_URL}/opportunities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` },
        body: JSON.stringify({
          type: modalType,
          title: form.get('title'),
          department: form.get('department'),
          compensation: form.get('compensation'),
          duration: form.get('duration'),
          eligibility: form.get('eligibility'),
          location: form.get('location'),
          workMode: form.get('workMode'),
          internshipType: form.get('internshipType'),
          deadline: form.get('deadline'),
          additionalInfo: form.get('additionalInfo'),
          skills: String(form.get('skills') || '').split(',').map((skill) => skill.trim()).filter(Boolean),
          description: form.get('description'),
          banner: bannerPreview,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not publish this opportunity.');
      setCompanyPostings((current) => [result.opportunity, ...current]);
      setSuccessMsg('Opportunity published and is now visible to students.');
      window.setTimeout(() => {
        setModalType(null);
        setSuccessMsg('');
        setBannerPreview('');
        setBannerError('');
      }, 1200);
    } catch (error) {
      setPostingError(error.message);
    } finally {
      setPosting(false);
    }
  };

  const handleBannerSelect = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setBannerError('');
    if (!file) return;
    setBannerPreview('');
    if (file.type !== 'image/png' || !file.name.toLowerCase().endsWith('.png')) {
      setBannerError('Choose a PNG image for the internship banner.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setBannerError('The PNG image must be 2 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setBannerPreview(String(reader.result || ''));
    reader.onerror = () => setBannerError('Could not read the selected image. Please try another PNG.');
    reader.readAsDataURL(file);
  };

  const registeredInstituteStudentCount = companyInstitutes.reduce((total, institute) => total + institute.studentCount, 0);

  return (
    <div className="min-h-screen bg-[#f6f5f0] text-[#13161c] pb-20">
      {/* Recruiter Hub Top Bar (Matches Screenshot) */}
      <header className="sticky top-0 z-40 border-b border-[#e6e4dd] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4 flex-1 min-w-[240px]">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <img src={siteLogo} alt="JUSTSKILL" className="h-8 w-auto rounded-lg object-contain" />
              <span className="font-heading text-sm font-bold tracking-tight text-[#13161c]">JUSTSKILL</span>
            </Link>

            <div className="relative flex-1 max-w-sm hidden sm:block">
              <Search className="w-4 h-4 text-[#8c8a82] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={recruiterSearch}
                onChange={(e) => {
                  setRecruiterSearch(e.target.value);
                  if (activeTab !== 'resumes') setActiveTab('resumes');
                }}
                placeholder="Search by verified skill, institute, batch"
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f6f5f0] pl-9 pr-3 py-1.5 text-xs text-[#13161c] placeholder-[#8c8a82] focus:outline-none focus:border-[#13161c]"
              />
            </div>
          </div>

          <nav className="flex items-center gap-1.5 overflow-x-auto">
            {[
              { id: 'resumes', label: 'Candidates' },
              { id: 'shortlisted', label: 'Shortlist' },
              { id: 'manage', label: 'Open roles' },
              { id: 'pipeline', label: `Applications (${applicationTotal})` },
              { id: 'profile', label: 'Company' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab.id ? 'bg-[#13161c] text-white' : 'text-[#5c5a53] hover:bg-[#f0efe9] hover:text-[#13161c]'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <span className="hidden md:inline-flex items-center rounded-full bg-[#eef0ff] px-3 py-1 text-[11px] font-bold text-[#4338ca]">
              Recruiter Hub
            </span>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login');
              }}
              title="Sign out"
              className="ml-1 rounded-xl p-1.5 text-[#7a7870] hover:bg-[#f0efe9] hover:text-[#13161c]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        {activeTab === 'resumes' && (
          <StudentResumeDirectory
            initialInstituteFilter={selectedInstituteFilter}
            externalSearch={recruiterSearch}
          />
        )}

        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-white border border-[#e6e4dd] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#e6e4dd] bg-[#faf9f6] text-[#6e6c65]">
                  {user?.companyLogo ? <img src={user.companyLogo} alt={`${user.companyName || 'Company'} logo`} className="h-full w-full object-contain p-1" /> : <Building2 className="h-7 w-7" />}
                </div>
                <div>
                  <h1 className="text-xl font-heading font-bold text-[#13161c]">{user?.companyName || 'Company profile'}</h1>
                  <p className="text-xs text-[#6e6c65] mt-0.5">
                    Representative: <strong>{user?.name || 'Recruiter'}</strong>{user?.industry ? ` · ${user.industry}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setModalType('internship')} className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#13161c] hover:bg-[#2a2e38] flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Post Internship</span>
                </button>
                <button type="button" onClick={() => setModalType('job')} className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#f05a28] hover:bg-[#d94d1f] flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Post Job</span>
                </button>
              </div>
            </div>
            <CompanyProfileEditor user={user} setUser={setUser} />
          </div>
        )}

        {activeTab === 'manage' && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-heading text-2xl font-bold text-[#13161c]">Open roles &amp; postings</h1>
              <p className="text-xs text-[#6e6c65]">Publish internships, full-time roles, and hackathons for verified candidates.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setModalType('internship')} className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#13161c] hover:bg-[#2a2e38] flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                <span>Post Internship</span>
              </button>
              <button type="button" onClick={() => setModalType('job')} className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#f05a28] hover:bg-[#d94d1f] flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                <span>Post Job</span>
              </button>
              <button type="button" onClick={() => setModalType('hackathon')} className="px-4 py-2 rounded-xl text-xs font-bold border border-[#dcdad2] bg-white text-[#13161c] flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                <span>Host Hackathon</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'shortlisted' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-heading font-bold text-slate-900">Shortlisted Candidates</h3>
            {applications.filter((a) => String(a.status || '').toLowerCase().includes('shortlist')).length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-6 text-sm text-slate-500">
                No shortlisted candidates yet. Mark applicants as shortlisted in Applicant Management to track them here.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {applications
                  .filter((a) => String(a.status || '').toLowerCase().includes('shortlist'))
                  .map((a) => (
                    <div key={a.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{a.applicantName || a.name || 'Candidate'}</p>
                        <p className="text-xs text-slate-500">{a.opportunityTitle || a.title} · {a.applicantEmail || a.email}</p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Shortlisted</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <div className="text-xs font-mono uppercase text-slate-500">Total Applicants</div>
              <div className="text-3xl font-heading font-extrabold text-slate-900 mt-2">{applicationTotal}</div>
              <p className="text-xs text-slate-500 mt-1">Across jobs, internships, and hackathons</p>
            </div>
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <div className="text-xs font-mono uppercase text-slate-500">Active Postings</div>
              <div className="text-3xl font-heading font-extrabold text-indigo-600 mt-2">{companyPostings.length}</div>
              <p className="text-xs text-slate-500 mt-1">Live opportunities visible to candidates</p>
            </div>
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <div className="text-xs font-mono uppercase text-slate-500">Shortlist Conversion</div>
              <div className="text-3xl font-heading font-extrabold text-emerald-600 mt-2">
                {applicationTotal > 0
                  ? `${Math.round((applications.filter((a) => String(a.status || '').toLowerCase().includes('shortlist')).length / applicationTotal) * 100)}%`
                  : '0%'}
              </div>
              <p className="text-xs text-slate-500 mt-1">Applicants moved to shortlist stage</p>
            </div>
          </div>
        )}

        {/* Tab 1: Applicant Pipeline Table */}
        {activeTab === 'pipeline' && (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-heading font-bold text-slate-900">
                Candidate Applications & Screening
              </h3>
              <span className="text-xs font-mono text-slate-500">Applications for your jobs, internships, and hackathons</span>
            </div>

            {applicationsError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{applicationsError}</p>}
            {applicationActionError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{applicationActionError}</p>}
            {!applicationsError && !applicationsLoading && applications.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                <p className="font-semibold text-slate-800">No student applications yet</p>
                <p className="mt-1 text-sm text-slate-500">Applications for your published opportunities will appear here.</p>
              </div>
            )}
            {applicationsLoading ? <p className="py-8 text-center text-sm text-slate-500">Loading applications…</p> : applications.length > 0 && <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-mono text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Applied Role</th>
                    <th className="py-3 px-4">Institute</th>
                    <th className="py-3 px-4">Application Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Resume</th>
                    <th className="py-3 px-4 text-right">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((application) => {
                    const student = application.student || {};
                    const href = resumeHref(student.resumeUrl);
                    return <tr key={application.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div>{student.name || 'Student'}</div>
                        <div className="text-[11px] text-slate-500 font-normal">{student.profession || student.currentRole || student.domain || 'Profession not listed'}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">{application.title}</td>
                      <td className="py-3.5 px-4 text-slate-600">{student.institute || 'Not listed'}</td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">{applicationDate(application.createdAt)}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border ${application.status === 'accepted' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : application.status === 'rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'}`}>
                          {String(application.status || 'submitted').replaceAll('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5">
                        {href ? <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-slate-700 hover:text-slate-950">Open resume</a> : <span className="text-slate-400">Not provided</span>}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {application.status === 'accepted'
                          ? application.certificateId
                            ? <a href={`/verify/${encodeURIComponent(application.certificateId)}`} className="font-semibold text-indigo-700 hover:text-indigo-900">View certificate</a>
                            : <button type="button" onClick={() => { setCertificateApplication(application); setCertificateError(''); }} className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700">Issue certificate</button>
                          : application.status === 'rejected'
                            ? <span className="text-slate-400">Decision recorded</span>
                          : <div className="inline-flex gap-2">
                            <button type="button" onClick={() => updateApplicationStatus(application, 'accepted')} disabled={updatingApplicationId === application.id} className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60">
                              {updatingApplicationId === application.id ? 'Saving…' : 'Approve'}
                            </button>
                            <button type="button" onClick={() => updateApplicationStatus(application, 'rejected')} disabled={updatingApplicationId === application.id} className="rounded-lg border border-rose-200 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60">
                              Reject
                            </button>
                          </div>}
                      </td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>}
          </div>
        )}

        {/* Tab 2: Manage Active Postings */}
        {activeTab === 'manage' && (
          <div className="space-y-4">
            {postingError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{postingError}</p>}
            {postingsLoading ? <p className="py-8 text-center text-sm text-slate-500">Loading your posts…</p> : companyPostings.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">You have not published any jobs, internships, or hackathons yet.</div> : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {['internship', 'job', 'hackathon'].map((type) => {
                  const posts = companyPostings.filter((item) => item.type === type);
                  return <div key={type} className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                    <h3 className="text-base font-bold text-slate-900 capitalize flex items-center justify-between"><span>{type === 'hackathon' ? 'Hosted Hackathons' : `Active ${type} postings`}</span><span className="text-xs font-mono text-slate-500 font-semibold">{posts.length}</span></h3>
                    {posts.length ? <div className="space-y-3">{posts.map((item) => <div key={item.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100"><div className="text-xs font-bold text-slate-900">{item.title}</div><div className="mt-1 text-[11px] text-slate-500">{item.compensation || 'Compensation not listed'} · Posted {applicationDate(item.createdAt)}</div></div>)}</div> : <p className="text-xs text-slate-500">No {type} posts yet.</p>}
                  </div>;
                })}
              </div>
            )}
          </div>
        )}
        {/* Create Posting Modal */}
        {modalType && (
          <div className="fixed inset-0 z-50 overflow-y-auto overscroll-contain p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="flex min-h-full justify-center">
              <div className="my-auto w-full max-w-lg p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-4">
              <h3 className="text-lg font-heading font-bold text-slate-900 capitalize">
                Create & Publish {modalType} Posting
              </h3>
              {successMsg ? (
                <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-700 text-xs font-mono text-center font-bold">
                  {successMsg}
                </div>
              ) : (
                <form onSubmit={handlePostSubmit} className="space-y-3 text-xs">
                  {postingError && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{postingError}</p>}
                  <div>
                    <label className="block text-slate-500 font-mono uppercase mb-1">Title *</label>
                    <input
                      type="text"
                      name="title"
                      required
                      placeholder={`e.g. Senior ${modalType === 'job' ? 'Engineer' : 'Research Intern'}`}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  {modalType && (
                    <div>
                      <label className="mb-1 flex items-center gap-1.5 font-mono uppercase text-slate-500">
                        <ImagePlus className="h-4 w-4" /> Optional {modalType} banner or image (PNG)
                      </label>
                      <p className="mb-2 text-[11px] text-slate-500">Choose a PNG image up to 2 MB.</p>
                      <input type="file" accept="image/png,.png" onChange={handleBannerSelect} className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-semibold file:text-slate-700 hover:file:bg-slate-200" />
                      {bannerError && <p role="alert" className="mt-2 text-xs font-medium text-rose-600">{bannerError}</p>}
                      {bannerPreview && (
                        <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                          <img src={bannerPreview} alt={`${modalType} banner preview`} className="max-h-40 w-full object-cover" />
                          <div className="flex items-center justify-between bg-slate-50 px-3 py-2">
                            <span className="text-xs font-medium text-slate-600">Banner preview</span>
                            <button type="button" onClick={() => setBannerPreview('')} className="text-xs font-semibold text-rose-600 hover:text-rose-700">Remove image</button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-500 font-mono uppercase mb-1">Department</label>
                      <input
                        type="text"
                        name="department"
                        placeholder="e.g. Engineering / R&D"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-mono uppercase mb-1">
                        {modalType === 'internship' ? 'Stipend' : modalType === 'job' ? 'Salary Range' : 'Prize Pool'}
                      </label>
                      <input
                        type="text"
                        name="compensation"
                        placeholder={modalType === 'internship' ? '₹40,000/mo' : '₹30,00,000/yr'}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                      />
                    </div>
                  </div>
                  {modalType === 'internship' && <div className="space-y-3 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
                    <div><p className="text-xs font-bold uppercase tracking-wide text-indigo-800">Internship details</p><p className="mt-1 text-[11px] text-slate-500">Optional fields. Add only what applies to this internship.</p></div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="text-[11px] font-semibold text-slate-600">Duration
                        <input type="text" name="duration" placeholder="e.g. 3 months" className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-normal" />
                      </label>
                      <label className="text-[11px] font-semibold text-slate-600">Location (if different from company location)
                        <input type="text" name="location" placeholder="City, state or remote" className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-normal" />
                      </label>
                      <label className="text-[11px] font-semibold text-slate-600">Work arrangement
                        <select name="workMode" defaultValue="" className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-normal"><option value="">Not specified</option><option value="On-site">On-site</option><option value="Hybrid">Hybrid</option><option value="Remote">Remote</option></select>
                      </label>
                      <label className="text-[11px] font-semibold text-slate-600">Internship type
                        <select name="internshipType" defaultValue="" className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-normal"><option value="">Not specified</option><option value="Full-time">Full-time</option><option value="Part-time">Part-time</option><option value="Flexible">Flexible</option></select>
                      </label>
                      <label className="text-[11px] font-semibold text-slate-600">Eligibility
                        <input type="text" name="eligibility" placeholder="e.g. Final-year CS students" className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-normal" />
                      </label>
                      <label className="text-[11px] font-semibold text-slate-600">Application deadline
                        <input type="date" name="deadline" className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-normal" />
                      </label>
                    </div>
                    <label className="block text-[11px] font-semibold text-slate-600">Other details or requirements
                      <textarea name="additionalInfo" rows="2" placeholder="Schedule, documents, or other role-specific details" className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-normal" />
                    </label>
                  </div>}
                  <div>
                    <label className="block text-slate-500 font-mono uppercase mb-1">Required Skills (comma separated)</label>
                    <input
                      type="text"
                      name="skills"
                      placeholder="Python, Vector DBs, React 19, FastAPI"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-mono uppercase mb-1">Description & Requirements</label>
                    <textarea
                      rows="3"
                      name="description"
                      required
                      placeholder="Detailed overview of the role or problem statement..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={posting}
                      className="flex-1 py-3 rounded-xl font-bold text-white bg-slate-900 hover:bg-slate-800"
                    >
                      Publish to Marketplace →
                    </button>
                    <button
                      type="button"
                      onClick={() => { setModalType(null); setBannerPreview(''); setBannerError(''); }}
                      className="px-4 py-3 rounded-xl font-semibold text-slate-700 bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
              </div>
            </div>
          </div>
        )}

        {certificateApplication && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !issuingCertificate) setCertificateApplication(null); }}>
            <div role="dialog" aria-modal="true" aria-labelledby="certificate-dialog-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="certificate-dialog-title" className="text-xl font-bold text-slate-900">Issue completion certificate</h2>
                  <p className="mt-1 text-sm text-slate-500">For {certificateApplication.student?.name || 'the approved student'} · {certificateApplication.title}</p>
                </div>
                <button type="button" aria-label="Close" disabled={issuingCertificate} onClick={() => setCertificateApplication(null)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">×</button>
              </div>
              <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">Issue this after the student has completed the internship, job, or hackathon. The completion date is required for verification.</p>
              <form onSubmit={handleIssueCertificate} className="mt-5 space-y-4">
                <label className="block text-sm font-semibold text-slate-700">Completion date
                  <input type="date" required max={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)} value={certificateCompletionDate} onChange={(event) => setCertificateCompletionDate(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
                </label>
                <label className="block text-sm font-semibold text-slate-700">Grade or result <span className="font-normal text-slate-400">(optional)</span>
                  <input type="text" maxLength="120" value={certificateGrade} onChange={(event) => setCertificateGrade(event.target.value)} placeholder="e.g. Excellent, A grade" className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
                </label>
                <label className="block text-sm font-semibold text-slate-700">Verified skills <span className="font-normal text-slate-400">(optional, comma separated)</span>
                  <textarea rows="3" maxLength="2400" value={certificateSkills} onChange={(event) => setCertificateSkills(event.target.value)} placeholder="React, teamwork, data analysis" className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
                </label>
                {certificateError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{certificateError}</p>}
                <div className="flex justify-end gap-2 pt-1">
                  <button type="button" disabled={issuingCertificate} onClick={() => setCertificateApplication(null)} className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-60">Cancel</button>
                  <button type="submit" disabled={issuingCertificate || !certificateCompletionDate} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">{issuingCertificate ? 'Issuing…' : 'Create certificate'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
