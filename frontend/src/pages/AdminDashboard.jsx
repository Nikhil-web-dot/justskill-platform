import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Activity, Award, BriefcaseBusiness, Building2, FileText, GraduationCap, LogOut, Pencil, Search, Shield, Users, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import siteLogo from '../assets/LOGO.svg'
import ProfileAvatar from '../components/ProfileAvatar'
import CareerSessionAdminPanel from '../components/CareerSessionAdminPanel'
import InstitutePicker, { DegreePicker, DepartmentPicker, SessionBatchPicker } from '../components/InstitutePicker'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
const PAGE_SIZE = 50
const ROLE_LABELS = {
  student: 'Student',
  candidate: 'Candidate',
  professional: 'Professional',
  freelancer: 'Freelancer',
  company: 'Company',
  consultant: 'Consultant',
  client: 'Client',
  faculty: 'Faculty',
  admin: 'Admin',
}

const dateLabel = (value) => value ? new Date(value).toLocaleDateString() : '—'
const safeLink = (value) => /^https?:\/\//i.test(value || '') ? value : null

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const { section } = useParams()
  const navigate = useNavigate()
  const activeSection = section || 'dashboard'
  const setActiveSection = (sec) => navigate(sec === 'dashboard' ? '/portal/admin' : `/portal/admin/${sec}`)
  const [users, setUsers] = useState([])
  const [roleCounts, setRoleCounts] = useState({})
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [role, setRole] = useState('all')
  const [searchDraft, setSearchDraft] = useState('')
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [actionBusy, setActionBusy] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [createForm, setCreateForm] = useState({ name: '', email: '', password: '', role: 'student', companyName: '', industry: '', institute: '' })
  const [createdCredentials, setCreatedCredentials] = useState(null)
  const [accessPlan, setAccessPlan] = useState('pro')
  const [accessDays, setAccessDays] = useState('30')
  const [couponDiscount, setCouponDiscount] = useState('20')
  const [couponDays, setCouponDays] = useState('30')
  const [blockReason, setBlockReason] = useState('')
  const [ambassadorTestName, setAmbassadorTestName] = useState('')
  const [ambassadorTestResult, setAmbassadorTestResult] = useState('')
  const [badgeLabel, setBadgeLabel] = useState('JUSTSKILL Verified Member')
  const [badgeMessage, setBadgeMessage] = useState('Your JUSTSKILL profile and credentials have been verified by our administration team.')
  const [editingMember, setEditingMember] = useState(false)
  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    let active = true
    const loadUsers = async () => {
      setLoading(true)
      setError('')
      const token = localStorage.getItem('justskill_auth_token')
      if (user?.role !== 'admin' || !token) {
        if (active) {
          setError('Sign in with your authorized Super Admin account to view member data.')
          setUsers([])
          setLoading(false)
        }
        return
      }

      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), role, search })
      try {
        const response = await fetch(`${API_BASE_URL}/admin/users?${params}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(result.message || 'Could not load member data.')
        if (active) {
          setUsers(Array.isArray(result.users) ? result.users : [])
          setRoleCounts(result.roleCounts || {})
          setPagination(result.pagination || { page: 1, pages: 1, total: 0 })
        }
      } catch (loadError) {
        if (active) setError(loadError.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadUsers()
    return () => { active = false }
  }, [user?.id, user?.role, page, role, search, refreshKey])

  const submitCreateUser = async (event) => {
    event.preventDefault()
    setActionError('')
    setActionMessage('')
    setActionBusy(true)
    try {
      const response = await fetch(`${API_BASE_URL}/admin/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('justskill_auth_token')}` },
        body: JSON.stringify(createForm),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not create the account.')
      setCreatedCredentials({ name: result.user.name, email: result.user.email, password: createForm.password })
      setCreateForm({ name: '', email: '', password: '', role: 'student', companyName: '', industry: '', institute: '' })
      setActionMessage(`Account created for ${result.user.name}. Share these sign-in details securely.`)
      setPage(1)
      setRefreshKey((value) => value + 1)
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setActionBusy(false)
    }
  }

  const manageSelectedUser = async (path, method = 'PATCH', body = {}) => {
    setActionError('')
    setActionMessage('')
    setActionBusy(true)
    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('justskill_auth_token')}` },
        body: JSON.stringify(body),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not update this account.')
      if (result.user) {
        setSelectedUser((current) => current ? { ...current, ...result.user } : current)
        setUsers((current) => current.map((member) => String(member.id) === String(result.user.id) ? { ...member, ...result.user } : member))
      }
      if (Object.hasOwn(result, 'instituteAmbassador')) {
        setSelectedUser((current) => current ? { ...current, instituteAmbassador: result.instituteAmbassador } : current)
        setUsers((current) => current.map((member) => String(member.id) === String(selectedUser?.id) ? { ...member, instituteAmbassador: result.instituteAmbassador } : member))
        setRefreshKey((value) => value + 1)
      }
      if (result.coupon?.code) setActionMessage(`Coupon ${result.coupon.code} issued for ${selectedUser.name}.`)
      else setActionMessage(result.message || 'Account settings updated.')
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setActionBusy(false)
    }
  }

  const openMember = (member) => {
    setSelectedUser(member)
    setEditingMember(false)
    setEditForm({
      name: member.name || '',
      email: member.email || '',
      phone: member.phone || '',
      location: member.location || '',
      role: member.role || 'student',
      institute: member.institute || '',
      department: member.department || '',
      batch: member.batch || '',
      degree: member.degree || '',
      education: member.education || '',
      currentSemester: member.currentSemester || '',
      careerStatus: member.careerStatus || 'student',
      currentRole: member.currentRole || '',
      currentCompany: member.currentCompany || '',
      domain: member.domain || '',
      profession: member.profession || '',
      specialization: member.specialization || '',
      yearsExperience: member.yearsExperience != null ? String(member.yearsExperience) : '',
      companyName: member.companyName || '',
      industry: member.industry || '',
      companySize: member.companySize || '',
      aiVisibilityScore: member.aiVisibilityScore != null ? String(member.aiVisibilityScore) : '',
      skills: Array.isArray(member.skills) ? member.skills.join(', ') : '',
      achievements: Array.isArray(member.achievements) ? member.achievements.join('\n') : '',
      certifications: Array.isArray(member.certifications) ? member.certifications.join('\n') : '',
      summary: member.summary || '',
      bio: member.bio || '',
      resumeUrl: member.resumeUrl || '',
      linkedin: member.linkedin || '',
      github: member.github || '',
      website: member.website || '',
      portfolioUrl: member.portfolioUrl || '',
      emailVerified: Boolean(member.emailVerified),
      newPassword: '',
      notifyUser: true,
      adminNote: '',
    })
    setAmbassadorTestName(member.instituteAmbassador?.testName || '')
    setAmbassadorTestResult(member.instituteAmbassador?.testResult || '')
    setActionError('')
    setActionMessage('')
  }

  const updateEditField = (event) => {
    const { name, value, type, checked } = event.target
    setEditForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submitEditMember = async (event) => {
    event.preventDefault()
    if (!selectedUser) return
    const payload = {
      ...editForm,
      skills: editForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
      achievements: editForm.achievements.split('\n').map((s) => s.trim()).filter(Boolean),
      certifications: editForm.certifications.split('\n').map((s) => s.trim()).filter(Boolean),
    }
    if (!payload.newPassword?.trim()) delete payload.newPassword
    await manageSelectedUser(`/admin/users/${selectedUser.id}`, 'PATCH', payload)
    setEditForm((current) => ({ ...current, newPassword: '', adminNote: '' }))
    setEditingMember(false)
  }

  const totalUsers = useMemo(() => Object.values(roleCounts).reduce((sum, count) => sum + Number(count || 0), 0), [roleCounts])
  const totalApplications = users.reduce((sum, member) => sum + (member.applications?.length || 0), 0)
  const totalConsultations = users.reduce((sum, member) => sum + (member.consultations?.length || 0), 0)
  const totalPosts = users.reduce((sum, member) => sum + (member.networkPosts?.length || 0), 0)

  const submitSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setSearch(searchDraft.trim())
  }

  return (
    <div className="min-h-screen bg-[#f6f5f0] pb-20 text-[#13161c]">
      {/* Sticky Admin Hub Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#e6e4dd] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4 flex-1 min-w-[220px]">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <img src={siteLogo} alt="JUSTSKILL" className="h-8 w-auto rounded-lg object-contain" />
              <span className="font-heading text-sm font-bold tracking-tight text-[#13161c]">JUSTSKILL</span>
            </Link>

            <form onSubmit={submitSearch} className="relative flex-1 max-w-xs hidden sm:block">
              <Search className="w-4 h-4 text-[#8c8a82] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder="Search members, email, institute"
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f6f5f0] pl-9 pr-3 py-1.5 text-xs text-[#13161c] placeholder-[#8c8a82] focus:outline-none focus:border-[#13161c]"
              />
            </form>
          </div>

          <nav aria-label="Administration sections" className="flex items-center gap-1.5 overflow-x-auto">
            {[
              { id: 'dashboard', label: 'Overview' },
              { id: 'users', label: 'Users' },
              { id: 'faculty', label: 'Faculty' },
              { id: 'companies', label: 'Companies' },
              { id: 'opportunities', label: 'Opportunities' },
              { id: 'payments', label: 'Payments' },
              { id: 'settings', label: 'Settings' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveSection(tab.id)
                  if (tab.id === 'companies') {
                    setPage(1)
                    setRole('company')
                  } else if (tab.id === 'faculty') {
                    setPage(1)
                    setRole('faculty')
                  } else if (['users', 'dashboard'].includes(tab.id) && ['company', 'faculty'].includes(role)) {
                    setPage(1)
                    setRole('all')
                  }
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeSection === tab.id ? 'bg-[#13161c] text-white' : 'text-[#5c5a53] hover:bg-[#f0efe9] hover:text-[#13161c]'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <span className="hidden md:inline-flex items-center rounded-full bg-[#fff1ec] px-3 py-1 text-[11px] font-bold text-[#c2410c]">
              Admin Hub
            </span>
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/login')
              }}
              title="Sign out"
              className="ml-1 rounded-xl p-1.5 text-[#7a7870] hover:bg-[#f0efe9] hover:text-[#13161c]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-6">
        <header className="relative overflow-hidden flex flex-col justify-between gap-5 rounded-3xl bg-[#13161c] p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-center gap-4 relative z-10">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-[#f05a28]"><Shield className="h-7 w-7" /></div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f05a28]">Restricted admin access</p>
              <h1 className="mt-1 font-heading text-2xl font-bold text-white">Super Admin · Member Directory</h1>
              <p className="mt-1 text-xs text-[#b2b5be]">Signed in as {user?.name || user?.email || 'Super Admin'}</p>
            </div>
          </div>
          <span className="relative z-10 inline-flex items-center gap-2 self-start rounded-full bg-[#e8f5ee] px-3.5 py-1.5 text-xs font-bold text-[#146c43] sm:self-center">
            <span className="h-2 w-2 rounded-full bg-[#146c43]" /> Protected account data
          </span>
          <svg className="pointer-events-none absolute -bottom-16 right-8 h-60 w-60 opacity-40" viewBox="0 0 260 260" fill="none">
            <circle cx="150" cy="150" r="40" stroke="#f05a28" strokeWidth="1.5" />
            <circle cx="150" cy="150" r="75" stroke="#f05a28" strokeWidth="1.2" strokeOpacity="0.6" />
            <circle cx="150" cy="150" r="110" stroke="#f05a28" strokeWidth="1" strokeOpacity="0.3" />
          </svg>
        </header>

        {error && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}{!localStorage.getItem('justskill_auth_token') && <Link to="/login" className="ml-2 font-semibold underline">Sign in</Link>}</div>}

        {activeSection === 'opportunities' && (
          <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
            <h2 className="font-heading text-lg font-bold text-[#13161c]">Opportunity Management</h2>
            <p className="text-xs text-[#6e6c65]">Review and moderate internships, jobs, and hackathons published across the platform.</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/opportunities" className="rounded-xl bg-[#f05a28] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94d1f]">View Public Opportunities</Link>
              <Link to="/companies" className="rounded-xl border border-[#dcdad2] px-4 py-2 text-xs font-bold text-[#13161c] hover:bg-[#faf9f6]">View Partner Companies</Link>
            </div>
          </section>
        )}

        {activeSection === 'payments' && (
          <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
            <h2 className="font-heading text-lg font-bold text-[#13161c]">Payment Management</h2>
            <p className="text-xs text-[#6e6c65]">Manage resume PDF unlocks, consultation escrow, and promotional coupons from member profiles in User Management.</p>
          </section>
        )}

        {activeSection === 'settings' && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Platform Settings</h2>
            <p className="text-sm text-slate-500">Global governance, role permissions, and verification defaults for JUSTSKILL &amp; Co.</p>
          </section>
        )}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Total accounts', value: totalUsers, icon: Users, hint: 'Across all member roles', targetRole: 'all', targetSection: 'users' },
            { label: 'Students', value: roleCounts.student || 0, icon: GraduationCap, hint: 'Student accounts', targetRole: 'student', targetSection: 'users' },
            { label: 'Faculty', value: roleCounts.faculty || 0, icon: Award, hint: 'Institute faculty', targetRole: 'faculty', targetSection: 'faculty' },
            { label: 'Professionals', value: (roleCounts.professional || 0) + (roleCounts.freelancer || 0), icon: BriefcaseBusiness, hint: 'Alumni and freelance', targetRole: 'professional', targetSection: 'users' },
            { label: 'Companies & clients', value: (roleCounts.company || 0) + (roleCounts.client || 0), icon: Building2, hint: 'Organization accounts', targetRole: 'company', targetSection: 'companies' },
          ].map(({ label, value, icon: Icon, hint, targetRole, targetSection }) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setActiveSection(targetSection)
                setPage(1)
                setRole(targetRole)
              }}
              className="rounded-2xl border border-[#e6e4dd] bg-white p-5 shadow-xs text-left transition hover:border-[#f05a28]"
            >
              <div className="flex items-center justify-between"><span className="text-xs font-semibold text-[#6e6c65]">{label}</span><Icon className="h-5 w-5 text-[#f05a28]" /></div>
              <p className="mt-3 font-heading text-3xl font-bold text-[#13161c]">{value}</p>
              <p className="mt-1 text-xs text-[#6e6c65]">{hint}</p>
            </button>
          ))}
        </section>

        <CareerSessionAdminPanel />

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">Create a member or company account</h2>
            <p className="mt-1 text-sm text-slate-500">Set the initial password and share it directly with the account owner.</p>
          </div>
          <form onSubmit={submitCreateUser} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-semibold text-slate-600">Name<input required value={createForm.name} onChange={(event) => setCreateForm((form) => ({ ...form, name: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal text-slate-900" /></label>
            <label className="text-xs font-semibold text-slate-600">Email<input required type="email" value={createForm.email} onChange={(event) => setCreateForm((form) => ({ ...form, email: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal text-slate-900" /></label>
            <label className="text-xs font-semibold text-slate-600">Initial password<input required minLength={8} type="password" value={createForm.password} onChange={(event) => setCreateForm((form) => ({ ...form, password: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal text-slate-900" /></label>
            <label className="text-xs font-semibold text-slate-600">Account type<select value={createForm.role} onChange={(event) => setCreateForm((form) => ({ ...form, role: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900">{Object.entries(ROLE_LABELS).filter(([value]) => value !== 'admin').map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label className="text-xs font-semibold text-slate-600">Company name{createForm.role === 'company' ? '' : ' (optional)'}<input required={createForm.role === 'company'} value={createForm.companyName} onChange={(event) => setCreateForm((form) => ({ ...form, companyName: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal text-slate-900" /></label>
            <label className="text-xs font-semibold text-slate-600">Industry{createForm.role === 'company' ? '' : ' (optional)'}<input required={createForm.role === 'company'} value={createForm.industry} onChange={(event) => setCreateForm((form) => ({ ...form, industry: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal text-slate-900" /></label>
            <label className="text-xs font-semibold text-slate-600">Institute (optional)<input value={createForm.institute} onChange={(event) => setCreateForm((form) => ({ ...form, institute: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal text-slate-900" /></label>
            <div className="flex items-end"><button disabled={actionBusy} className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{actionBusy ? 'Working…' : 'Create account'}</button></div>
          </form>
          {actionError && <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{actionError}</p>}
          {actionMessage && <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{actionMessage}</p>}
          {createdCredentials && <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm"><p><span className="font-semibold">{createdCredentials.name}</span> · {createdCredentials.email} · Initial password: <code className="font-semibold">{createdCredentials.password}</code></p><div className="flex gap-2"><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`Email: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`); setActionMessage('Sign-in details copied. Share them securely.'); } catch { setActionError('Clipboard access is unavailable. Copy the sign-in details shown here.'); } }} className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900">Copy details</button><button type="button" onClick={() => setCreatedCredentials(null)} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600">Dismiss</button></div></div>}
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-end sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">People, work and activity</h2>
              <p className="mt-1 text-sm text-slate-500">View member profiles, current work, institute posts, applications, and certificates.</p>
            </div>
            <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="admin-role-filter">Filter by account type</label>
              <select id="admin-role-filter" value={role} onChange={(event) => { setPage(1); setRole(event.target.value) }} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                <option value="all">All account types</option>
                {Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <label className="sr-only" htmlFor="admin-user-search">Search members</label>
              <div className="flex rounded-xl border border-slate-200 bg-slate-50">
                <input id="admin-user-search" value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Name, email, institute, work" className="min-w-0 bg-transparent px-3 py-2 text-sm outline-none sm:w-60" />
                <button type="submit" aria-label="Search members" className="px-3 text-indigo-700 hover:text-indigo-900"><Search className="h-4 w-4" /></button>
              </div>
            </form>
          </div>

          {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading protected member directory…</p> : !error && users.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No accounts match this search.</p> : !error && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr><th className="px-5 py-3">Member</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Current work</th><th className="px-5 py-3">Institute</th><th className="px-5 py-3">Activity</th><th className="px-5 py-3"></th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((member) => (
                      <tr key={member.id} className="transition-colors hover:bg-slate-50/70">
                        <td className="px-5 py-4"><div className="flex items-center gap-3"><ProfileAvatar user={member} className="h-10 w-10 border border-slate-200 text-xl" /><div><p className="font-semibold text-slate-900">{member.name}</p><p className="text-xs text-slate-500">{member.email}</p></div></div></td>
                        <td className="px-5 py-4"><div className="flex flex-col items-start gap-1.5"><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">{ROLE_LABELS[member.role] || member.role}</span>{member.verificationBadge?.verified && <span className="rounded-full bg-[#e8f5ee] px-2.5 py-1 text-[10px] font-bold text-[#146c43]">✓ Verified ({member.verificationBadge.badgeId})</span>}{member.instituteAmbassador && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">Institute ambassador</span>}{member.isBlocked && <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700">Blocked</span>}</div></td>
                        <td className="px-5 py-4 text-slate-700">{[member.currentRole, member.currentCompany || member.companyName].filter(Boolean).join(' · ') || member.profession || '—'}</td>
                        <td className="px-5 py-4 text-slate-600">
                          <div>{member.institute || '—'}</div>
                          {(member.department || member.batch) && (
                            <div className="mt-0.5 text-[11px] text-slate-400">
                              {[member.department, member.batch ? `Batch ${member.batch}` : ''].filter(Boolean).join(' · ')}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600"><span>{member.networkPosts?.length || 0} posts</span><span className="mx-1.5 text-slate-300">·</span><span>{member.applications?.length || 0} applications</span><span className="mx-1.5 text-slate-300">·</span><span>{member.consultations?.length || 0} consultations</span></td>
                        <td className="px-5 py-4 text-right"><button type="button" onClick={() => openMember(member)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50">View details</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <footer className="flex flex-col justify-between gap-3 border-t border-slate-200 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:items-center">
                <span>Showing {users.length} of {pagination.total} matching accounts · this page has {totalPosts} posts, {totalApplications} applications, and {totalConsultations} consultations</span>
                <div className="flex items-center gap-2"><button type="button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40">Previous</button><span>Page {pagination.page || page} of {Math.max(1, pagination.pages || 1)}</span><button type="button" disabled={page >= (pagination.pages || 1) || loading} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40">Next</button></div>
              </footer>
            </>
          )}
        </section>
      </div>

      {selectedUser && <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/70 p-3 sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedUser(null) }}>
        <section role="dialog" aria-modal="true" aria-labelledby="admin-member-name" className="mx-auto my-3 w-full max-w-4xl rounded-3xl bg-white p-5 shadow-2xl sm:my-5 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4"><ProfileAvatar user={selectedUser} className="h-14 w-14 rounded-2xl border border-indigo-100 text-3xl" /><div><p className="text-xs font-semibold uppercase tracking-wide text-[#f05a28]">{ROLE_LABELS[selectedUser.role] || selectedUser.role} · {selectedUser.memberId}</p><div className="mt-1 flex flex-wrap items-center gap-2"><h2 id="admin-member-name" className="text-2xl font-bold">{selectedUser.name}</h2>{selectedUser.verificationBadge?.verified && <span className="rounded-full bg-[#e8f5ee] px-2.5 py-0.5 text-xs font-bold text-[#146c43]">✓ {selectedUser.verificationBadge.label || 'Verified'} ({selectedUser.verificationBadge.badgeId})</span>}</div><p className="mt-1 text-sm text-slate-500">Joined {dateLabel(selectedUser.createdAt)} · Email {selectedUser.emailVerified ? 'verified' : 'not verified'}</p></div></div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingMember((open) => !open)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${editingMember ? 'border-[#13161c] bg-[#13161c] text-white' : 'border-[#dcdad2] bg-white text-[#13161c] hover:bg-[#faf9f6]'}`}
              >
                <Pencil className="h-3.5 w-3.5" />
                {editingMember ? 'Close Editor' : 'Edit All Data'}
              </button>
              <button type="button" onClick={() => setSelectedUser(null)} aria-label="Close member details" className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><X className="h-5 w-5" /></button>
            </div>
          </div>

          {actionError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">{actionError}</p>}
          {actionMessage && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">{actionMessage}</p>}

          {editingMember && (
            <form onSubmit={submitEditMember} className="mt-6 rounded-2xl border border-[#e6e4dd] bg-[#faf9f6] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6e4dd] pb-3">
                <div>
                  <h3 className="text-sm font-bold text-[#13161c]">Edit Member / Student Data</h3>
                  <p className="text-xs text-[#6e6c65]">Admin override: update college, department, batch, degree, role, contact info, skills, score, and links.</p>
                </div>
                <button type="submit" disabled={actionBusy} className="rounded-xl bg-[#f05a28] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94d1f] disabled:opacity-50">
                  {actionBusy ? 'Saving…' : 'Save Changes'}
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <label className="text-xs font-semibold text-[#3b3933]">Full name<input required name="name" value={editForm.name || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Email<input required type="email" name="email" value={editForm.email || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Phone<input name="phone" value={editForm.phone || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Location<input name="location" value={editForm.location || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Role<select name="role" value={editForm.role || 'student'} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal">{Object.entries(ROLE_LABELS).map(([val, label]) => <option key={val} value={val}>{label}</option>)}</select></label>
                <label className="text-xs font-semibold text-[#3b3933]">Career status<select name="careerStatus" value={editForm.careerStatus || 'student'} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal"><option value="student">Student</option><option value="seeking">Seeking</option><option value="placed">Placed</option><option value="working">Working</option></select></label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <InstitutePicker id="admin-edit-institute" name="institute" value={editForm.institute || ''} onChange={updateEditField} labelClassName="mb-1 block text-xs font-semibold text-[#3b3933]" className="w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" />
                <DepartmentPicker id="admin-edit-department" name="department" value={editForm.department || ''} onChange={updateEditField} labelClassName="mb-1 block text-xs font-semibold text-[#3b3933]" className="w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" />
                <DegreePicker id="admin-edit-degree" name="degree" value={editForm.degree || ''} onChange={updateEditField} labelClassName="mb-1 block text-xs font-semibold text-[#3b3933]" className="w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" />
                <SessionBatchPicker id="admin-edit-batch" name="batch" value={editForm.batch || ''} onChange={updateEditField} labelClassName="mb-1 block text-xs font-semibold text-[#3b3933]" className="w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-xs font-semibold text-[#3b3933]">Semester<input name="currentSemester" value={editForm.currentSemester || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Domain<input name="domain" value={editForm.domain || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Platform score (0-100)<input type="number" min="0" max="100" name="aiVisibilityScore" value={editForm.aiVisibilityScore || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Years experience<input type="number" min="0" max="80" name="yearsExperience" value={editForm.yearsExperience || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Current role<input name="currentRole" value={editForm.currentRole || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Current company<input name="currentCompany" value={editForm.currentCompany || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Profession<input name="profession" value={editForm.profession || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Specialization<input name="specialization" value={editForm.specialization || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-[#3b3933]">Skills (comma separated)<input name="skills" value={editForm.skills || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Resume URL<input name="resumeUrl" value={editForm.resumeUrl || ''} onChange={updateEditField} placeholder="https://..." className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">LinkedIn<input name="linkedin" value={editForm.linkedin || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">GitHub<input name="github" value={editForm.github || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Summary<textarea rows={2} name="summary" value={editForm.summary || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Achievements (one per line)<textarea rows={2} name="achievements" value={editForm.achievements || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="text-xs font-semibold text-[#3b3933]">Reset password (optional, 8+ chars)<input type="password" name="newPassword" minLength={8} value={editForm.newPassword || ''} onChange={updateEditField} placeholder="Leave blank to keep current password" className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-[#3b3933]"><input type="checkbox" name="emailVerified" checked={Boolean(editForm.emailVerified)} onChange={updateEditField} /> Email verified</label>
                <label className="text-xs font-semibold text-[#3b3933] sm:col-span-2">Admin note for email (optional)<input name="adminNote" maxLength={500} value={editForm.adminNote || ''} onChange={updateEditField} placeholder="e.g. Updated your university and degree per your verification document." className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal" /></label>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#146c43] sm:col-span-2"><input type="checkbox" name="notifyUser" checked={editForm.notifyUser !== false} onChange={updateEditField} /> Send update email notification to user</label>
              </div>
            </form>
          )}

          <section className="mt-6 rounded-2xl border border-[#ccebd9] bg-[#f4fbf7] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#13161c]">JUSTSKILL Verification Badge</h3>
                <p className="mt-0.5 text-xs text-[#5c5a53]">
                  {selectedUser.verificationBadge?.verified
                    ? `Verified (${selectedUser.verificationBadge.badgeId}) · Granted ${dateLabel(selectedUser.verificationBadge.grantedAt)}`
                    : 'Grant a verified badge to this user and automatically send the verification message to their email.'}
                </p>
              </div>
              {selectedUser.verificationBadge?.verified && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/verification-badge`, 'PATCH', { verified: false })}
                  className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                >
                  Revoke badge
                </button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_1.5fr_auto] sm:items-end">
              <label className="text-xs font-semibold text-[#3b3933]">
                Badge label
                <input
                  value={badgeLabel}
                  onChange={(e) => setBadgeLabel(e.target.value)}
                  placeholder="JUSTSKILL Verified Member"
                  className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal"
                />
              </label>
              <label className="text-xs font-semibold text-[#3b3933]">
                Email message to user
                <input
                  value={badgeMessage}
                  onChange={(e) => setBadgeMessage(e.target.value)}
                  placeholder="Verification message sent to user's email"
                  className="mt-1 w-full rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-normal"
                />
              </label>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/verification-badge`, 'PATCH', { verified: true, label: badgeLabel, message: badgeMessage })}
                className="rounded-xl bg-[#f05a28] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94d1f] disabled:opacity-50"
              >
                {selectedUser.verificationBadge?.verified ? 'Re-issue & Email' : 'Grant Badge & Email'}
              </button>
            </div>

            {selectedUser.skillTests?.length > 0 && (
              <div className="mt-4 border-t border-[#ccebd9] pt-3 space-y-2">
                <p className="text-xs font-bold text-[#13161c]">Student JUSTSKILL Skill Tests ({selectedUser.skillTests.length})</p>
                <div className="space-y-2">
                  {selectedUser.skillTests.map((t) => (
                    <div key={t._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6e4dd] bg-white px-3 py-2.5 text-xs">
                      <div>
                        <span className="font-bold text-[#13161c]">{t.skill}</span>
                        <span className="ml-2 text-[#6e6c65]">Score: {t.score}% ({t.correctAnswers}/{t.totalQuestions})</span>
                        {t.status === 'verified' && (
                          <span className="ml-2 rounded-full bg-[#e8f5ee] px-2 py-0.5 text-[10px] font-bold text-[#146c43]">✓ Verified · {t.badgeId}</span>
                        )}
                        {t.status === 'pending_verification' && (
                          <span className="ml-2 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[10px] font-bold text-[#92400e]">Pending Verification</span>
                        )}
                        {t.status === 'rejected' && (
                          <span className="ml-2 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">Not Verified</span>
                        )}
                      </div>
                      <div className="flex gap-1.5">
                        {t.status !== 'verified' && (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/skill-tests/${t._id}`, 'PATCH', { approved: true })}
                            className="rounded-lg bg-[#146c43] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#0f5132] disabled:opacity-50"
                          >
                            Verify &amp; Grant Badge
                          </button>
                        )}
                        {t.status === 'pending_verification' && (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/skill-tests/${t._id}`, 'PATCH', { approved: false })}
                            className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h3 className="text-sm font-bold text-slate-900">Account access</h3><p className="mt-1 text-xs text-slate-600">Status: <span className={selectedUser.isBlocked ? 'font-semibold text-rose-700' : 'font-semibold text-emerald-700'}>{selectedUser.isBlocked ? 'Blocked' : 'Active'}</span>{selectedUser.blockedReason ? ` · ${selectedUser.blockedReason}` : ''}</p></div>
              <div className="flex gap-2"><input aria-label="Reason for blocking" value={blockReason} onChange={(event) => setBlockReason(event.target.value)} placeholder="Reason (optional)" className="w-40 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs" /><button type="button" disabled={actionBusy} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/block`, 'PATCH', { blocked: !selectedUser.isBlocked, reason: blockReason })} className={`rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${selectedUser.isBlocked ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}>{selectedUser.isBlocked ? 'Unblock account' : 'Block account'}</button></div>
            </div>
            <div className="mt-4 grid gap-4 border-t border-indigo-100 pt-4 lg:grid-cols-2">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Complimentary premium access</h4>
                <p className="mt-1 text-xs text-slate-500">Current grant: {selectedUser.adminAccessPlan && selectedUser.adminAccessPlan !== 'none' && new Date(selectedUser.adminAccessUntil) > new Date() ? `${selectedUser.adminAccessPlan} until ${dateLabel(selectedUser.adminAccessUntil)}` : 'None'}</p>
                <div className="mt-2 flex flex-wrap gap-2"><select aria-label="Complimentary plan" value={accessPlan} onChange={(event) => setAccessPlan(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"><option value="pro">Pro</option><option value="enterprise">Enterprise</option></select><input aria-label="Access duration in days" type="number" min="1" max="3650" value={accessDays} onChange={(event) => setAccessDays(event.target.value)} className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs" /><button type="button" disabled={actionBusy} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/access`, 'PATCH', { plan: accessPlan, days: Number(accessDays) })} className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">Grant free access</button>{selectedUser.adminAccessPlan && selectedUser.adminAccessPlan !== 'none' && <button type="button" disabled={actionBusy} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/access`, 'PATCH', { plan: 'none' })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50">Revoke grant</button>}</div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">Issue a user-specific coupon</h4>
                <div className="mt-2 flex flex-wrap gap-2"><input aria-label="Coupon discount percent" type="number" min="1" max="100" value={couponDiscount} onChange={(event) => setCouponDiscount(event.target.value)} className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs" /><span className="self-center text-xs text-slate-500">% off for</span><input aria-label="Coupon duration in days" type="number" min="1" max="3650" value={couponDays} onChange={(event) => setCouponDays(event.target.value)} className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs" /><span className="self-center text-xs text-slate-500">days</span><button type="button" disabled={actionBusy} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/coupons`, 'POST', { discountPercent: Number(couponDiscount), days: Number(couponDays) })} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50">Generate coupon</button></div>
              </div>
            </div>
            {selectedUser.adminCoupons?.length > 0 && <div className="mt-4 border-t border-indigo-100 pt-3"><p className="text-xs font-bold text-slate-700">Issued coupons</p><div className="mt-2 flex flex-wrap gap-2">{selectedUser.adminCoupons.map((coupon) => <span key={coupon._id || coupon.code} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-700">{coupon.code} · {coupon.discountPercent}% · expires {dateLabel(coupon.expiresAt)}</span>)}</div></div>}
            {actionError && <p role="alert" className="mt-3 rounded-xl bg-rose-100 px-3 py-2 text-sm text-rose-800">{actionError}</p>}
            {actionMessage && <p role="status" className="mt-3 rounded-xl bg-emerald-100 px-3 py-2 text-sm text-emerald-800">{actionMessage}</p>}
          </section>

          {selectedUser.role === 'student' && selectedUser.institute && <section className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Institute ambassador selection</h3>
                <p className="mt-1 text-xs text-slate-600">Select this student only after reviewing their test. There can be one ambassador for {selectedUser.institute}; selecting another student replaces the current one.</p>
                {selectedUser.instituteAmbassador && <p className="mt-2 text-xs font-semibold text-emerald-700">Currently selected · {selectedUser.instituteAmbassador.testName}: {selectedUser.instituteAmbassador.testResult}</p>}
              </div>
              {selectedUser.instituteAmbassador && <button type="button" disabled={actionBusy} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/institute-ambassador`, 'PATCH', { selected: false })} className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">Remove selection</button>}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <label className="text-xs font-semibold text-slate-600">Test or assessment name<input maxLength={120} value={ambassadorTestName} onChange={(event) => setAmbassadorTestName(event.target.value)} placeholder="e.g. Institute Ambassador Assessment" className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal" /></label>
              <label className="text-xs font-semibold text-slate-600">Test result<input maxLength={300} value={ambassadorTestResult} onChange={(event) => setAmbassadorTestResult(event.target.value)} placeholder="e.g. Passed — 86/100" className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal" /></label>
              <button type="button" disabled={actionBusy || !ambassadorTestName.trim() || !ambassadorTestResult.trim()} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/institute-ambassador`, 'PATCH', { selected: true, testName: ambassadorTestName, testResult: ambassadorTestResult })} className="rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">Select as ambassador</button>
            </div>
          </section>}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl bg-slate-50 p-4"><h3 className="text-sm font-bold">Profile & contact</h3><p className="mt-2 text-sm text-slate-700">{selectedUser.summary || selectedUser.bio || 'No profile summary.'}</p><dl className="mt-3 space-y-1 text-xs text-slate-600"><div>Email: {selectedUser.email}</div>{selectedUser.phone && <div>Phone: {selectedUser.phone}</div>}{selectedUser.location && <div>Location: {selectedUser.location}</div>}<div>Institute: {selectedUser.institute || '—'}</div></dl></section>
            <section className="rounded-2xl bg-slate-50 p-4"><h3 className="text-sm font-bold">Education & work</h3><dl className="mt-2 space-y-1 text-sm text-slate-700"><div>Education: {[selectedUser.degree || selectedUser.education, selectedUser.currentSemester].filter(Boolean).join(' · ') || '—'}</div><div>Status: {selectedUser.careerStatus || '—'}</div><div>Role: {selectedUser.currentRole || selectedUser.profession || selectedUser.specialization || '—'}</div><div>Organization: {selectedUser.currentCompany || selectedUser.companyName || '—'}</div>{selectedUser.yearsExperience != null && <div>Experience: {selectedUser.yearsExperience} years</div>}{selectedUser.industry && <div>Industry: {selectedUser.industry}</div>}{selectedUser.companySize && <div>Company size: {selectedUser.companySize}</div>}{selectedUser.activeJobPosts != null && selectedUser.role === 'company' && <div>Active job posts: {selectedUser.activeJobPosts}</div>}{selectedUser.aiVisibilityScore != null && <div>Platform score: {selectedUser.aiVisibilityScore}</div>}</dl></section>
            <section className="rounded-2xl border border-slate-200 p-4 sm:col-span-2"><h3 className="text-sm font-bold">Skills</h3>{selectedUser.skills?.length ? <div className="mt-2 flex flex-wrap gap-2">{selectedUser.skills.map((skill) => <span key={skill} className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs text-indigo-700">{skill}</span>)}</div> : <p className="mt-2 text-sm text-slate-500">No skills listed.</p>}</section>
            {(selectedUser.achievements?.length > 0 || selectedUser.certifications?.length > 0) && <section className="rounded-2xl border border-slate-200 p-4 sm:col-span-2"><h3 className="text-sm font-bold">Achievements & certifications</h3>{selectedUser.achievements?.length > 0 && <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-700">{selectedUser.achievements.map((item, index) => <li key={`achievement-${index}`}>{item}</li>)}</ul>}{selectedUser.certifications?.length > 0 && <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-700">{selectedUser.certifications.map((item, index) => <li key={`certification-${index}`}>{item}</li>)}</ul>}</section>}
            <section className="rounded-2xl border border-slate-200 p-4 sm:col-span-2"><h3 className="flex items-center gap-2 text-sm font-bold"><Activity className="h-4 w-4 text-indigo-600" />Posts and updates ({selectedUser.networkPosts?.length || 0})</h3>{selectedUser.networkPosts?.length ? <div className="mt-3 space-y-2">{selectedUser.networkPosts.map((post, index) => <article key={`${post.createdAt}-${index}`} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">{post.type} · {dateLabel(post.createdAt)}</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{post.content}</p></article>)}</div> : <p className="mt-2 text-sm text-slate-500">No network posts.</p>}</section>
            <section className="rounded-2xl border border-slate-200 p-4"><h3 className="flex items-center gap-2 text-sm font-bold"><BriefcaseBusiness className="h-4 w-4 text-indigo-600" />Applications ({selectedUser.applications?.length || 0})</h3>{selectedUser.applications?.length ? <ul className="mt-3 space-y-2">{selectedUser.applications.map((application) => <li key={application._id} className="rounded-xl bg-slate-50 p-3 text-sm"><p className="font-semibold text-slate-800">{application.title}</p><p className="text-xs text-slate-600">{application.organization} · {application.opportunityType} · {application.status}</p><p className="mt-1 text-[10px] text-slate-500">Submitted {dateLabel(application.createdAt)}</p></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No applications.</p>}</section>
            <section className="rounded-2xl border border-slate-200 p-4"><h3 className="flex items-center gap-2 text-sm font-bold"><Award className="h-4 w-4 text-amber-600" />Certificates ({selectedUser.certificates?.length || 0})</h3>{selectedUser.certificates?.length ? <ul className="mt-3 space-y-2">{selectedUser.certificates.map((certificate) => <li key={certificate._id} className="rounded-xl bg-slate-50 p-3 text-sm"><p className="font-semibold">{certificate.programName}</p><p className="text-xs text-slate-600">{certificate.organization} · {certificate.programType} · {certificate.status}</p><p className="mt-1 text-[10px] text-slate-500">Completed {dateLabel(certificate.completionDate)}</p></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No certificates.</p>}</section>
            <section className="rounded-2xl border border-slate-200 p-4 sm:col-span-2"><h3 className="flex items-center gap-2 text-sm font-bold"><Building2 className="h-4 w-4 text-cyan-600" />Consultations ({selectedUser.consultations?.length || 0})</h3>{selectedUser.consultations?.length ? <ul className="mt-3 grid gap-2 sm:grid-cols-2">{selectedUser.consultations.map((consultation) => <li key={consultation._id} className="rounded-xl bg-slate-50 p-3 text-sm"><p className="font-semibold text-slate-800">{consultation.service}</p><p className="text-xs text-slate-600">{consultation.date} · {consultation.time} · {consultation.mode} · {consultation.status}</p>{consultation.description && <p className="mt-1 text-xs text-slate-500">{consultation.description}</p>}</li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No consultations.</p>}</section>
          </div>

          <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
            {safeLink(selectedUser.resumeUrl) && <a href={safeLink(selectedUser.resumeUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><FileText className="h-4 w-4" />Open resume</a>}
            {selectedUser.linkedin && safeLink(selectedUser.linkedin) && <a href={safeLink(selectedUser.linkedin)} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-700">LinkedIn</a>}
            {selectedUser.github && safeLink(selectedUser.github) && <a href={safeLink(selectedUser.github)} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-700">GitHub</a>}
            {selectedUser.website && safeLink(selectedUser.website) && <a href={safeLink(selectedUser.website)} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-700">Website</a>}
            {selectedUser.portfolioUrl && safeLink(selectedUser.portfolioUrl) && <a href={safeLink(selectedUser.portfolioUrl)} target="_blank" rel="noreferrer" className="text-sm font-medium text-indigo-700">Portfolio</a>}
          </div>
        </section>
      </div>}
    </div>
  )
}
