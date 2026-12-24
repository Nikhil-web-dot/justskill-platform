import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Activity, Award, BriefcaseBusiness, Building2, FileText, LogOut, Pencil, Search, X } from 'lucide-react'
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
  professional: 'Alumni / Pro',
  freelancer: 'Freelancer',
  company: 'Company',
  consultant: 'Consultant',
  client: 'Client',
  faculty: 'Faculty',
  admin: 'Admin',
}

const dateLabel = (value) => (value ? new Date(value).toLocaleDateString() : '—')
const safeLink = (value) => (/^https?:\/\//i.test(value || '') ? value : null)

function initials(name) {
  return String(name || 'US')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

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
  const [badgeTargetId, setBadgeTargetId] = useState('')
  const [editingMember, setEditingMember] = useState(false)
  const [editForm, setEditForm] = useState({})

  // Governance toggles for Settings view
  const [govSettings, setGovSettings] = useState({
    instituteEmail: true,
    autoVerifyScore: true,
    recruiterDirectory: true,
    consultantBooking: true,
  })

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
          const list = Array.isArray(result.users) ? result.users : []
          setUsers(list)
          if (list.length > 0 && !badgeTargetId) setBadgeTargetId(list[0].id)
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

  const manageSelectedUser = async (path, method = 'PATCH', body = {}, targetIdOverride = null) => {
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
        setSelectedUser((current) => (current && String(current.id) === String(result.user.id) ? { ...current, ...result.user } : current))
        setUsers((current) => current.map((member) => (String(member.id) === String(result.user.id) ? { ...member, ...result.user } : member)))
      }
      if (Object.hasOwn(result, 'instituteAmbassador')) {
        const targetId = targetIdOverride || selectedUser?.id
        setSelectedUser((current) => (current ? { ...current, instituteAmbassador: result.instituteAmbassador } : current))
        setUsers((current) => current.map((member) => (String(member.id) === String(targetId) ? { ...member, instituteAmbassador: result.instituteAmbassador } : member)))
        setRefreshKey((value) => value + 1)
      }
      if (result.coupon?.code) setActionMessage(`Coupon ${result.coupon.code} issued for ${selectedUser?.name || 'user'}.`)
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
  const studentsCount = (roleCounts.student || 0) + (roleCounts.candidate || 0)
  const alumniCount = (roleCounts.professional || 0) + (roleCounts.freelancer || 0)
  const companiesCount = (roleCounts.company || 0) + (roleCounts.client || 0)
  const facultyCount = roleCounts.faculty || 0

  const institutesSummary = useMemo(() => {
    const map = new Map()
    for (const m of users) {
      const inst = String(m.institute || '').trim()
      if (!inst) continue
      const entry = map.get(inst) || { name: inst, students: 0, alumni: 0, faculty: 0, scores: [] }
      if (m.role === 'student' || m.role === 'candidate') entry.students += 1
      else if (['professional', 'freelancer', 'consultant'].includes(m.role)) entry.alumni += 1
      else if (m.role === 'faculty') entry.faculty += 1
      if (Number(m.aiVisibilityScore) > 0) entry.scores.push(Number(m.aiVisibilityScore))
      map.set(inst, entry)
    }
    return Array.from(map.values()).map((e) => ({
      ...e,
      avgScore: e.scores.length ? Math.round(e.scores.reduce((a, b) => a + b, 0) / e.scores.length) : '—',
    }))
  }, [users])

  const pendingSkillTests = useMemo(() => {
    const list = []
    for (const m of users) {
      for (const t of m.skillTests || []) {
        if (t.status === 'pending_verification') {
          list.push({ user: m, test: t })
        }
      }
    }
    return list
  }, [users])

  const avgSkillScore = useMemo(() => {
    const scored = users.filter((u) => Number(u.aiVisibilityScore) > 0)
    if (!scored.length) return 0
    return Math.round(scored.reduce((s, u) => s + Number(u.aiVisibilityScore || 0), 0) / scored.length)
  }, [users])

  const submitSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setSearch(searchDraft.trim())
    if (activeSection === 'dashboard') setActiveSection('users')
  }

  const navItems = [
    { id: 'dashboard', label: 'Overview', badge: null },
    { id: 'users', label: 'Users', badge: totalUsers || null },
    { id: 'institutes', label: 'Institutes', badge: institutesSummary.length || null },
    { id: 'badges', label: 'Badges', badge: pendingSkillTests.length || null },
    { id: 'sessions', label: 'Career Sessions', badge: null },
    { id: 'payments', label: 'Payments', badge: null },
    { id: 'settings', label: 'Settings', badge: null },
  ]

  const currentTitle = navItems.find((n) => n.id === activeSection)?.label || 'Overview'

  return (
    <div className="min-h-screen bg-[#F4F3EE] text-[#12141A] flex flex-wrap items-stretch" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* LEFT DARK SIDEBAR */}
      <aside className="w-full md:w-[260px] bg-[#12141A] text-white p-6 flex flex-col gap-6 shrink-0">
        <Link to="/" className="flex items-center gap-2.5 px-2 font-heading font-bold text-xl text-white">
          <img src={siteLogo} alt="JUSTSKILL" className="w-[34px] h-[34px] rounded-[9px] object-contain bg-[#FF5A36]" />
          <span>JUSTSKILL</span>
        </Link>

        <div className="px-2 text-xs font-semibold text-[#9CA1AD] tracking-[0.08em]">ADMIN COMMAND CENTER</div>

        <nav aria-label="Administration sections" className="flex flex-col gap-1">
          {navItems.map((n) => {
            const on = activeSection === n.id
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setActiveSection(n.id)}
                aria-pressed={on}
                className={`flex items-center justify-between gap-2.5 min-h-[44px] px-3.5 rounded-[10px] border-0 text-left text-sm font-medium transition-colors ${
                  on ? 'bg-[#FF5A36] text-[#12141A] font-semibold' : 'bg-transparent text-[#C9CCD4] hover:bg-white/10'
                }`}
              >
                <span>{n.label}</span>
                {n.badge != null && (
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full text-[#12141A]"
                    style={{ background: on ? '#fff' : '#FF5A36' }}
                  >
                    {n.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-1 pt-4 border-t border-white/10">
          <Link to="/portal/student" className="flex items-center min-h-[40px] px-3.5 rounded-[10px] text-sm text-[#C9CCD4] hover:bg-white/10">
            Open student portal
          </Link>
          <Link to="/portal/professional" className="flex items-center min-h-[40px] px-3.5 rounded-[10px] text-sm text-[#C9CCD4] hover:bg-white/10">
            Open alumni portal
          </Link>
          <Link to="/portal/faculty" className="flex items-center min-h-[40px] px-3.5 rounded-[10px] text-sm text-[#C9CCD4] hover:bg-white/10">
            Open faculty portal
          </Link>
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="flex items-center gap-2 min-h-[40px] px-3.5 rounded-[10px] text-sm text-[#FFB4A0] hover:bg-white/10 text-left"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* RIGHT CONTENT */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#E3E1D8] px-7 py-3.5 flex flex-wrap items-center gap-3 sm:gap-5">
          <h1 className="m-0 font-heading text-2xl font-bold tracking-tight text-[#12141A] flex-1 min-w-[180px]">
            {currentTitle}
          </h1>

          <form onSubmit={submitSearch} className="relative flex-1 min-w-[220px] max-w-[360px]">
            <Search className="w-[18px] h-[18px] text-[#565B66] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              aria-label="Search users, institutes, email"
              placeholder="Search users, institutes, email"
              className="w-full h-[42px] border border-[#E3E1D8] rounded-xl bg-[#F4F3EE] pl-[42px] pr-3.5 text-sm text-[#12141A] placeholder-[#565B66] focus:outline-none focus:border-[#12141A]"
            />
          </form>

          <span className="text-xs font-semibold bg-[#FFE9E2] text-[#8A2A12] px-3 py-1.5 rounded-full">
            Super admin
          </span>
        </header>

        <main className="p-6 sm:p-7 flex flex-col gap-5">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">{error}</div>
          )}
          {actionError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm text-rose-800 flex justify-between items-center">
              <span>{actionError}</span>
              <button type="button" onClick={() => setActionError('')}><X className="w-4 h-4" /></button>
            </div>
          )}
          {actionMessage && (
            <div className="rounded-2xl border border-[#ccebd9] bg-[#DDF3EC] px-5 py-3 text-sm font-medium text-[#0B5F4D] flex justify-between items-center">
              <span>{actionMessage}</span>
              <button type="button" onClick={() => setActionMessage('')}><X className="w-4 h-4" /></button>
            </div>
          )}

          {/* OVERVIEW */}
          {activeSection === 'dashboard' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total users', value: totalUsers, note: 'All registered accounts', noteColor: '#0B5F4D', targetRole: 'all' },
                  { label: 'Institutes onboarded', value: institutesSummary.length, note: 'Active in directory', noteColor: '#0B5F4D', targetRole: 'all', section: 'institutes' },
                  { label: 'Average Skill Score', value: avgSkillScore, note: 'Across scored members', noteColor: '#565B66', targetRole: 'student' },
                  { label: 'Needs your attention', value: pendingSkillTests.length, note: 'Skill badge verifications', noteColor: '#8A4B00', section: 'badges' },
                ].map((k) => (
                  <button
                    key={k.label}
                    type="button"
                    onClick={() => {
                      if (k.section) setActiveSection(k.section)
                      else {
                        setRole(k.targetRole || 'all')
                        setActiveSection('users')
                      }
                    }}
                    className="bg-white border border-[#E3E1D8] rounded-2xl p-5 text-left hover:border-[#12141A] transition-colors"
                  >
                    <div className="text-[13px] text-[#565B66]">{k.label}</div>
                    <div className="font-heading text-[32px] font-bold text-[#12141A] mt-1.5">{k.value}</div>
                    <div className="text-[13px] font-semibold mt-0.5" style={{ color: k.noteColor }}>{k.note}</div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 items-stretch">
                <section className="flex-[2_1_420px] bg-white border border-[#E3E1D8] rounded-2xl p-6">
                  <h2 className="m-0 mb-1 font-heading text-lg font-bold text-[#12141A]">Create a member or company account</h2>
                  <p className="m-0 mb-4 text-[13px] text-[#565B66]">Set the initial password and share it directly with the account owner.</p>
                  <form onSubmit={submitCreateUser} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <input required placeholder="Full name" value={createForm.name} onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))} className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm" />
                    <input required type="email" placeholder="Email" value={createForm.email} onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))} className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm" />
                    <input required minLength={8} type="password" placeholder="Initial password (8+ chars)" value={createForm.password} onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))} className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm" />
                    <select value={createForm.role} onChange={(e) => setCreateForm((f) => ({ ...f, role: e.target.value }))} className="h-10 rounded-xl border border-[#E3E1D8] bg-white px-3 text-sm">
                      {Object.entries(ROLE_LABELS).filter(([v]) => v !== 'admin').map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                    <input placeholder="Institute (optional)" value={createForm.institute} onChange={(e) => setCreateForm((f) => ({ ...f, institute: e.target.value }))} className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm" />
                    <button disabled={actionBusy} className="h-10 rounded-[10px] bg-[#FF5A36] text-[#12141A] text-sm font-semibold">
                      {actionBusy ? 'Working…' : 'Create account'}
                    </button>
                  </form>
                  {createdCredentials && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FFF1CC] bg-[#FFF1CC]/60 p-3 text-sm">
                      <span><b>{createdCredentials.name}</b> · {createdCredentials.email} · Password: <code>{createdCredentials.password}</code></span>
                      <button type="button" onClick={() => setCreatedCredentials(null)} className="text-xs font-semibold underline">Dismiss</button>
                    </div>
                  )}
                </section>

                <section className="flex-[1_1_280px] bg-white border border-[#E3E1D8] rounded-2xl p-6">
                  <h2 className="m-0 mb-4 font-heading text-lg font-bold text-[#12141A]">Users by role</h2>
                  <div className="flex flex-col gap-4">
                    {[
                      { label: 'Students', count: studentsCount, color: '#12141A' },
                      { label: 'Alumni / Professionals', count: alumniCount, color: '#0E7C66' },
                      { label: 'Companies & Clients', count: companiesCount, color: '#FF5A36' },
                      { label: 'Faculty', count: facultyCount, color: '#6B74D6' },
                    ].map((r) => {
                      const pct = totalUsers ? Math.max(4, Math.round((r.count / totalUsers) * 100)) : 0
                      return (
                        <div key={r.label}>
                          <div className="flex justify-between text-sm mb-1.5">
                            <span className="font-semibold">{r.label}</span>
                            <span className="text-[#565B66]">{r.count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#E3E1D8]">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: r.color }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* USERS DIRECTORY */}
          {(activeSection === 'users' || activeSection === 'dashboard') && (
            <>
              <div className="flex flex-wrap gap-2 items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'student', label: 'Students' },
                    { id: 'professional', label: 'Alumni' },
                    { id: 'faculty', label: 'Faculty' },
                    { id: 'company', label: 'Companies' },
                    { id: 'consultant', label: 'Consultants' },
                  ].map((f) => {
                    const on = role === f.id
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => { setPage(1); setRole(f.id) }}
                        className={`h-10 px-4 rounded-full border border-[#12141A] text-sm font-semibold ${
                          on ? 'bg-[#12141A] text-white' : 'bg-white text-[#12141A]'
                        }`}
                      >
                        {f.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="bg-white border border-[#E3E1D8] rounded-2xl p-4 overflow-x-auto">
                {loading ? (
                  <p className="p-8 text-center text-sm text-[#565B66]">Loading member directory…</p>
                ) : users.length === 0 ? (
                  <p className="p-8 text-center text-sm text-[#565B66]">No accounts match this filter.</p>
                ) : (
                  <>
                    <table className="w-full min-w-[760px] border-separate border-spacing-0 border border-[#E3E1D8] rounded-xl text-sm overflow-hidden">
                      <thead>
                        <tr className="bg-[#FBFAF7] text-xs font-semibold text-[#565B66] text-left">
                          <th className="px-4 py-3 border-b border-[#E3E1D8]">User</th>
                          <th className="px-4 py-3 border-b border-[#E3E1D8]">Role</th>
                          <th className="px-4 py-3 border-b border-[#E3E1D8]">Institute or company</th>
                          <th className="px-4 py-3 border-b border-[#E3E1D8]">Skill score</th>
                          <th className="px-4 py-3 border-b border-[#E3E1D8]">Status</th>
                          <th className="px-4 py-3 border-b border-[#E3E1D8]">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((member) => (
                          <tr key={member.id} className="hover:bg-[#FBFAF7]">
                            <td className="px-4 py-3 border-b border-[#E3E1D8]">
                              <div className="flex items-center gap-3">
                                <span className="w-9 h-9 rounded-full bg-[#FFE9E2] text-[#12141A] flex items-center justify-center font-bold text-xs shrink-0">
                                  {initials(member.name)}
                                </span>
                                <div>
                                  <div className="font-semibold text-[#12141A]">{member.name}</div>
                                  <div className="text-xs text-[#565B66]">{member.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 border-b border-[#E3E1D8]">{ROLE_LABELS[member.role] || member.role}</td>
                            <td className="px-4 py-3 border-b border-[#E3E1D8] text-[#3A3F4A]">
                              {member.institute || member.currentCompany || member.companyName || '—'}
                            </td>
                            <td className="px-4 py-3 border-b border-[#E3E1D8] font-semibold">
                              {member.aiVisibilityScore ?? '—'}
                            </td>
                            <td className="px-4 py-3 border-b border-[#E3E1D8]">
                              {member.isBlocked ? (
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">Blocked</span>
                              ) : member.verificationBadge?.verified ? (
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#DDF3EC] text-[#0B5F4D]">Verified</span>
                              ) : (
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F4F3EE] text-[#3A3F4A]">Active</span>
                              )}
                            </td>
                            <td className="px-4 py-3 border-b border-[#E3E1D8]">
                              <button
                                type="button"
                                onClick={() => openMember(member)}
                                className="h-9 px-3.5 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-xs font-semibold hover:bg-[#12141A] hover:text-white transition-colors"
                              >
                                Manage
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-xs text-[#565B66]">
                      <span>Showing {users.length} of {pagination.total} accounts</span>
                      <div className="flex items-center gap-2">
                        <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded-lg border border-[#E3E1D8] bg-white disabled:opacity-40">Previous</button>
                        <span>Page {pagination.page || page} of {Math.max(1, pagination.pages || 1)}</span>
                        <button type="button" disabled={page >= (pagination.pages || 1)} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg border border-[#E3E1D8] bg-white disabled:opacity-40">Next</button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          {/* INSTITUTES */}
          {activeSection === 'institutes' && (
            <div className="bg-white border border-[#E3E1D8] rounded-2xl p-4 overflow-x-auto">
              <table className="w-full min-w-[700px] border-separate border-spacing-0 border border-[#E3E1D8] rounded-xl text-sm overflow-hidden">
                <thead>
                  <tr className="bg-[#FBFAF7] text-xs font-semibold text-[#565B66] text-left">
                    <th className="px-4 py-3 border-b border-[#E3E1D8]">Institute</th>
                    <th className="px-4 py-3 border-b border-[#E3E1D8]">Students</th>
                    <th className="px-4 py-3 border-b border-[#E3E1D8]">Alumni</th>
                    <th className="px-4 py-3 border-b border-[#E3E1D8]">Faculty</th>
                    <th className="px-4 py-3 border-b border-[#E3E1D8]">Avg score</th>
                    <th className="px-4 py-3 border-b border-[#E3E1D8]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {institutesSummary.length === 0 ? (
                    <tr><td colSpan={6} className="p-6 text-center text-[#565B66]">No institutes found in the current directory.</td></tr>
                  ) : (
                    institutesSummary.map((inst) => (
                      <tr key={inst.name}>
                        <td className="px-4 py-3 border-b border-[#E3E1D8] font-semibold text-[#12141A]">{inst.name}</td>
                        <td className="px-4 py-3 border-b border-[#E3E1D8]">{inst.students}</td>
                        <td className="px-4 py-3 border-b border-[#E3E1D8]">{inst.alumni}</td>
                        <td className="px-4 py-3 border-b border-[#E3E1D8]">{inst.faculty}</td>
                        <td className="px-4 py-3 border-b border-[#E3E1D8] font-semibold">{inst.avgScore}</td>
                        <td className="px-4 py-3 border-b border-[#E3E1D8]">
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#DDF3EC] text-[#0B5F4D]">Active</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* BADGES */}
          {activeSection === 'badges' && (
            <div className="flex flex-wrap gap-4 items-start">
              <section className="flex-[2_1_440px] min-w-0 flex flex-col gap-3">
                <h2 className="m-0 font-heading text-lg font-bold text-[#12141A]">Skill badge requests</h2>
                {pendingSkillTests.length === 0 ? (
                  <div className="bg-white border border-[#E3E1D8] rounded-2xl p-6 text-sm text-[#565B66]">
                    No pending skill test badge requests right now.
                  </div>
                ) : (
                  pendingSkillTests.map(({ user: m, test: t }) => (
                    <div key={t._id} className="bg-white border border-[#E3E1D8] rounded-2xl p-4.5 flex flex-wrap gap-3.5 items-center">
                      <span className="w-11 h-11 rounded-full bg-[#FFE9E2] text-[#12141A] flex items-center justify-center font-bold text-sm shrink-0">
                        {initials(m.name)}
                      </span>
                      <div className="flex-1 min-w-[220px]">
                        <div className="text-[15px] font-semibold">
                          {m.name} asked for <span className="text-[#B93A1C]">{t.skill}</span>
                        </div>
                        <div className="text-[13px] text-[#565B66] mt-0.5">
                          Score: {t.score}% ({t.correctAnswers}/{t.totalQuestions}) · {m.institute || m.email}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => manageSelectedUser(`/admin/users/${m.id}/skill-tests/${t._id}`, 'PATCH', { approved: false }, m.id)}
                          className="h-10 px-4 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-sm font-semibold"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => manageSelectedUser(`/admin/users/${m.id}/skill-tests/${t._id}`, 'PATCH', { approved: true }, m.id)}
                          className="h-10 px-4 rounded-[10px] bg-[#FF5A36] text-[#12141A] text-sm font-semibold"
                        >
                          Issue badge
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </section>

              <section className="flex-[1_1_300px] bg-white border border-[#E3E1D8] rounded-2xl p-5">
                <h2 className="m-0 mb-1 font-heading text-lg font-bold text-[#12141A]">Give or revoke a badge</h2>
                <p className="m-0 mb-3.5 text-[13px] text-[#565B66]">
                  Grant a JUSTSKILL Verified Profile badge directly or revoke an existing badge.
                </p>
                <label className="block text-xs font-semibold mb-1.5">Person</label>
                <select
                  value={badgeTargetId}
                  onChange={(e) => setBadgeTargetId(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#C9C6BA] px-3 text-sm bg-white mb-3"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
                <label className="block text-xs font-semibold mb-1.5">Badge label</label>
                <input
                  value={badgeLabel}
                  onChange={(e) => setBadgeLabel(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#C9C6BA] px-3 text-sm bg-white mb-3"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={actionBusy || !badgeTargetId}
                    onClick={() => manageSelectedUser(`/admin/users/${badgeTargetId}/verification-badge`, 'PATCH', { verified: true, label: badgeLabel, message: badgeMessage }, badgeTargetId)}
                    className="flex-1 h-11 rounded-[10px] bg-[#FF5A36] text-[#12141A] text-sm font-semibold"
                  >
                    Grant badge
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy || !badgeTargetId}
                    onClick={() => manageSelectedUser(`/admin/users/${badgeTargetId}/verification-badge`, 'PATCH', { verified: false }, badgeTargetId)}
                    className="flex-1 h-11 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-sm font-semibold"
                  >
                    Revoke badge
                  </button>
                </div>
              </section>
            </div>
          )}

          {/* CAREER SESSIONS */}
          {activeSection === 'sessions' && <CareerSessionAdminPanel />}

          {/* PAYMENTS */}
          {activeSection === 'payments' && (
            <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6 space-y-3">
              <h2 className="m-0 font-heading text-lg font-bold text-[#12141A]">Payments, coupons &amp; complimentary access</h2>
              <p className="m-0 text-sm text-[#565B66]">
                Open any member in the <b>Users</b> tab and click <b>Manage</b> to grant Pro/Enterprise access or generate a user-specific discount coupon.
              </p>
              <button
                type="button"
                onClick={() => setActiveSection('users')}
                className="h-11 px-5 rounded-[10px] bg-[#FF5A36] text-[#12141A] text-sm font-semibold"
              >
                Open Users directory
              </button>
            </section>
          )}

          {/* SETTINGS */}
          {activeSection === 'settings' && (
            <div className="flex flex-col gap-3">
              <p className="m-0 text-sm text-[#565B66]">Platform-wide governance rules.</p>
              {[
                { key: 'instituteEmail', title: 'Require institute email verification', desc: 'Students and faculty confirm their institute email before appearing in campus networks.' },
                { key: 'autoVerifyScore', title: 'Auto-sync coding platform scores', desc: 'Refresh LeetCode and GitHub Skill Score contributions automatically.' },
                { key: 'recruiterDirectory', title: 'Recruiter talent directory', desc: 'Allow verified companies to discover students who opted into recruiter visibility.' },
                { key: 'consultantBooking', title: '1:1 Consultant sessions', desc: 'Enable students and professionals to book advisory sessions.' },
              ].map((s) => {
                const on = !!govSettings[s.key]
                return (
                  <div key={s.key} className="bg-white border border-[#E3E1D8] rounded-2xl px-5 py-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-[15px] font-semibold">{s.title}</div>
                      <div className="text-[13px] text-[#565B66] mt-0.5">{s.desc}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGovSettings((prev) => ({ ...prev, [s.key]: !prev[s.key] }))}
                      aria-pressed={on}
                      aria-label={s.title}
                      className="w-14 h-11 border-0 bg-transparent p-0 flex-none flex items-center justify-end cursor-pointer"
                    >
                      <span className="block w-[52px] h-[30px] rounded-full relative transition-colors" style={{ background: on ? '#0E7C66' : '#8A8F9B' }}>
                        <span className="absolute top-[3px] w-6 h-6 rounded-full bg-white transition-all" style={{ left: on ? '25px' : '3px' }} />
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>

      {/* MEMBER DETAILS & ADMIN OVERRIDE MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/70 p-3 sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedUser(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="admin-member-name" className="mx-auto my-3 w-full max-w-4xl rounded-3xl bg-white p-5 shadow-2xl sm:my-5 sm:p-8 text-[#12141A]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <ProfileAvatar user={selectedUser} className="h-14 w-14 rounded-2xl border border-[#E3E1D8] text-3xl" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#FF5A36]">{ROLE_LABELS[selectedUser.role] || selectedUser.role} · {selectedUser.memberId}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <h2 id="admin-member-name" className="text-2xl font-bold text-[#12141A]">{selectedUser.name}</h2>
                    {selectedUser.verificationBadge?.verified && <span className="rounded-full bg-[#DDF3EC] px-2.5 py-0.5 text-xs font-bold text-[#0B5F4D]">✓ {selectedUser.verificationBadge.label || 'Verified'} ({selectedUser.verificationBadge.badgeId})</span>}
                  </div>
                  <p className="mt-1 text-sm text-[#565B66]">Joined {dateLabel(selectedUser.createdAt)} · Email {selectedUser.emailVerified ? 'verified' : 'not verified'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMember((open) => !open)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${editingMember ? 'border-[#12141A] bg-[#12141A] text-white' : 'border-[#E3E1D8] bg-white text-[#12141A] hover:bg-[#F4F3EE]'}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {editingMember ? 'Close Editor' : 'Edit All Data'}
                </button>
                <button type="button" onClick={() => setSelectedUser(null)} aria-label="Close member details" className="rounded-xl border border-[#E3E1D8] p-2 text-[#565B66] hover:bg-[#F4F3EE]"><X className="h-5 w-5" /></button>
              </div>
            </div>

            {actionError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">{actionError}</p>}
            {actionMessage && <p role="status" className="mt-4 rounded-xl border border-[#ccebd9] bg-[#DDF3EC] px-4 py-2.5 text-sm text-[#0B5F4D]">{actionMessage}</p>}

            {editingMember && (
              <form onSubmit={submitEditMember} className="mt-6 rounded-2xl border border-[#E3E1D8] bg-[#FBFAF7] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3E1D8] pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#12141A]">Edit Member / Student Data</h3>
                    <p className="text-xs text-[#565B66]">Admin override: update college, department, batch, degree, role, contact info, skills, score, and links.</p>
                  </div>
                  <button type="submit" disabled={actionBusy} className="rounded-xl bg-[#FF5A36] px-4 py-2 text-xs font-bold text-[#12141A] disabled:opacity-50">
                    {actionBusy ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="text-xs font-semibold text-[#3A3F4A]">Full name<input required name="name" value={editForm.name || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Email<input required type="email" name="email" value={editForm.email || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Phone<input name="phone" value={editForm.phone || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Location<input name="location" value={editForm.location || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Role<select name="role" value={editForm.role || 'student'} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal">{Object.entries(ROLE_LABELS).map(([val, label]) => <option key={val} value={val}>{label}</option>)}</select></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Career status<select name="careerStatus" value={editForm.careerStatus || 'student'} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal"><option value="student">Student</option><option value="seeking">Seeking</option><option value="placed">Placed</option><option value="working">Working</option></select></label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InstitutePicker id="admin-edit-institute" name="institute" value={editForm.institute || ''} onChange={updateEditField} labelClassName="mb-1 block text-xs font-semibold text-[#3A3F4A]" className="w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" />
                  <DepartmentPicker id="admin-edit-department" name="department" value={editForm.department || ''} onChange={updateEditField} labelClassName="mb-1 block text-xs font-semibold text-[#3A3F4A]" className="w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" />
                  <DegreePicker id="admin-edit-degree" name="degree" value={editForm.degree || ''} onChange={updateEditField} labelClassName="mb-1 block text-xs font-semibold text-[#3A3F4A]" className="w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" />
                  <SessionBatchPicker id="admin-edit-batch" name="batch" value={editForm.batch || ''} onChange={updateEditField} labelClassName="mb-1 block text-xs font-semibold text-[#3A3F4A]" className="w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" />
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="text-xs font-semibold text-[#3A3F4A]">Semester<input name="currentSemester" value={editForm.currentSemester || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Domain<input name="domain" value={editForm.domain || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Platform score (0-100)<input type="number" min="0" max="100" name="aiVisibilityScore" value={editForm.aiVisibilityScore || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Years experience<input type="number" min="0" max="80" name="yearsExperience" value={editForm.yearsExperience || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Current role<input name="currentRole" value={editForm.currentRole || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Current company<input name="currentCompany" value={editForm.currentCompany || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Profession<input name="profession" value={editForm.profession || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Specialization<input name="specialization" value={editForm.specialization || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-[#3A3F4A]">Skills (comma separated)<input name="skills" value={editForm.skills || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Resume URL<input name="resumeUrl" value={editForm.resumeUrl || ''} onChange={updateEditField} placeholder="https://..." className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">LinkedIn<input name="linkedin" value={editForm.linkedin || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">GitHub<input name="github" value={editForm.github || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Summary<textarea rows={2} name="summary" value={editForm.summary || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Achievements (one per line)<textarea rows={2} name="achievements" value={editForm.achievements || ''} onChange={updateEditField} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Reset password (optional, 8+ chars)<input type="password" name="newPassword" minLength={8} value={editForm.newPassword || ''} onChange={updateEditField} placeholder="Leave blank to keep current password" className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-[#3A3F4A]"><input type="checkbox" name="emailVerified" checked={Boolean(editForm.emailVerified)} onChange={updateEditField} /> Email verified</label>
                  <label className="text-xs font-semibold text-[#3A3F4A] sm:col-span-2">Admin note for email (optional)<input name="adminNote" maxLength={500} value={editForm.adminNote || ''} onChange={updateEditField} placeholder="e.g. Updated your university and degree per your verification document." className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" /></label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#0B5F4D] sm:col-span-2"><input type="checkbox" name="notifyUser" checked={editForm.notifyUser !== false} onChange={updateEditField} /> Send update email notification to user</label>
                </div>
              </form>
            )}

            <section className="mt-6 rounded-2xl border border-[#ccebd9] bg-[#DDF3EC]/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#12141A]">JUSTSKILL Verification Badge</h3>
                  <p className="mt-0.5 text-xs text-[#565B66]">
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
                <label className="text-xs font-semibold text-[#3A3F4A]">
                  Badge label
                  <input value={badgeLabel} onChange={(e) => setBadgeLabel(e.target.value)} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" />
                </label>
                <label className="text-xs font-semibold text-[#3A3F4A]">
                  Email message to user
                  <input value={badgeMessage} onChange={(e) => setBadgeMessage(e.target.value)} className="mt-1 w-full rounded-xl border border-[#E3E1D8] bg-white px-3 py-2 text-xs font-normal" />
                </label>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/verification-badge`, 'PATCH', { verified: true, label: badgeLabel, message: badgeMessage })}
                  className="rounded-xl bg-[#FF5A36] px-4 py-2 text-xs font-bold text-[#12141A] disabled:opacity-50"
                >
                  {selectedUser.verificationBadge?.verified ? 'Re-issue & Email' : 'Grant Badge & Email'}
                </button>
              </div>
            </section>

            <section className="mt-4 rounded-2xl border border-[#E3E1D8] bg-[#FBFAF7] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h3 className="text-sm font-bold text-[#12141A]">Account access</h3><p className="mt-1 text-xs text-[#565B66]">Status: <span className={selectedUser.isBlocked ? 'font-semibold text-rose-700' : 'font-semibold text-[#0B5F4D]'}>{selectedUser.isBlocked ? 'Blocked' : 'Active'}</span>{selectedUser.blockedReason ? ` · ${selectedUser.blockedReason}` : ''}</p></div>
                <div className="flex gap-2"><input aria-label="Reason for blocking" value={blockReason} onChange={(event) => setBlockReason(event.target.value)} placeholder="Reason (optional)" className="w-40 rounded-lg border border-[#E3E1D8] bg-white px-2.5 py-2 text-xs" /><button type="button" disabled={actionBusy} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/block`, 'PATCH', { blocked: !selectedUser.isBlocked, reason: blockReason })} className={`rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${selectedUser.isBlocked ? 'bg-[#0E7C66]' : 'bg-rose-600'}`}>{selectedUser.isBlocked ? 'Unblock account' : 'Block account'}</button></div>
              </div>
              <div className="mt-4 grid gap-4 border-t border-[#E3E1D8] pt-4 lg:grid-cols-2">
                <div>
                  <h4 className="text-xs font-bold text-[#12141A]">Complimentary premium access</h4>
                  <p className="mt-1 text-xs text-[#565B66]">Current grant: {selectedUser.adminAccessPlan && selectedUser.adminAccessPlan !== 'none' && new Date(selectedUser.adminAccessUntil) > new Date() ? `${selectedUser.adminAccessPlan} until ${dateLabel(selectedUser.adminAccessUntil)}` : 'None'}</p>
                  <div className="mt-2 flex flex-wrap gap-2"><select aria-label="Complimentary plan" value={accessPlan} onChange={(event) => setAccessPlan(event.target.value)} className="rounded-lg border border-[#E3E1D8] bg-white px-2.5 py-2 text-xs"><option value="pro">Pro</option><option value="enterprise">Enterprise</option></select><input aria-label="Access duration in days" type="number" min="1" max="3650" value={accessDays} onChange={(event) => setAccessDays(event.target.value)} className="w-24 rounded-lg border border-[#E3E1D8] bg-white px-2.5 py-2 text-xs" /><button type="button" disabled={actionBusy} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/access`, 'PATCH', { plan: accessPlan, days: Number(accessDays) })} className="rounded-lg bg-[#12141A] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Grant free access</button></div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#12141A]">Issue a user-specific coupon</h4>
                  <div className="mt-2 flex flex-wrap gap-2"><input aria-label="Coupon discount percent" type="number" min="1" max="100" value={couponDiscount} onChange={(event) => setCouponDiscount(event.target.value)} className="w-24 rounded-lg border border-[#E3E1D8] bg-white px-2.5 py-2 text-xs" /><span className="self-center text-xs text-[#565B66]">% off for</span><input aria-label="Coupon duration in days" type="number" min="1" max="3650" value={couponDays} onChange={(event) => setCouponDays(event.target.value)} className="w-24 rounded-lg border border-[#E3E1D8] bg-white px-2.5 py-2 text-xs" /><span className="self-center text-xs text-[#565B66]">days</span><button type="button" disabled={actionBusy} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/coupons`, 'POST', { discountPercent: Number(couponDiscount), days: Number(couponDays) })} className="rounded-lg bg-[#12141A] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Generate coupon</button></div>
                </div>
              </div>
              {selectedUser.adminCoupons?.length > 0 && <div className="mt-4 border-t border-[#E3E1D8] pt-3"><p className="text-xs font-bold text-[#3A3F4A]">Issued coupons</p><div className="mt-2 flex flex-wrap gap-2">{selectedUser.adminCoupons.map((coupon) => <span key={coupon._id || coupon.code} className="rounded-lg border border-[#E3E1D8] bg-white px-2.5 py-1.5 font-mono text-xs text-[#12141A]">{coupon.code} · {coupon.discountPercent}% · expires {dateLabel(coupon.expiresAt)}</span>)}</div></div>}
            </section>

            {selectedUser.role === 'student' && selectedUser.institute && (
              <section className="mt-4 rounded-2xl border border-[#ccebd9] bg-[#DDF3EC]/30 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#12141A]">Institute ambassador selection</h3>
                    <p className="mt-1 text-xs text-[#565B66]">Select this student as ambassador for {selectedUser.institute}.</p>
                    {selectedUser.instituteAmbassador && <p className="mt-2 text-xs font-semibold text-[#0B5F4D]">Currently selected · {selectedUser.instituteAmbassador.testName}: {selectedUser.instituteAmbassador.testResult}</p>}
                  </div>
                  {selectedUser.instituteAmbassador && <button type="button" disabled={actionBusy} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/institute-ambassador`, 'PATCH', { selected: false })} className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700">Remove selection</button>}
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                  <label className="text-xs font-semibold text-[#3A3F4A]">Test name<input maxLength={120} value={ambassadorTestName} onChange={(e) => setAmbassadorTestName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#E3E1D8] bg-white px-3 py-2 text-sm font-normal" /></label>
                  <label className="text-xs font-semibold text-[#3A3F4A]">Test result<input maxLength={300} value={ambassadorTestResult} onChange={(e) => setAmbassadorTestResult(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#E3E1D8] bg-white px-3 py-2 text-sm font-normal" /></label>
                  <button type="button" disabled={actionBusy || !ambassadorTestName.trim() || !ambassadorTestResult.trim()} onClick={() => manageSelectedUser(`/admin/users/${selectedUser.id}/institute-ambassador`, 'PATCH', { selected: true, testName: ambassadorTestName, testResult: ambassadorTestResult })} className="rounded-lg bg-[#0E7C66] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Select as ambassador</button>
                </div>
              </section>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl bg-[#F4F3EE] p-4"><h3 className="text-sm font-bold text-[#12141A]">Profile &amp; contact</h3><p className="mt-2 text-sm text-[#22262F]">{selectedUser.summary || selectedUser.bio || 'No profile summary.'}</p><dl className="mt-3 space-y-1 text-xs text-[#565B66]"><div>Email: {selectedUser.email}</div>{selectedUser.phone && <div>Phone: {selectedUser.phone}</div>}{selectedUser.location && <div>Location: {selectedUser.location}</div>}<div>Institute: {selectedUser.institute || '—'}</div></dl></section>
              <section className="rounded-2xl bg-[#F4F3EE] p-4"><h3 className="text-sm font-bold text-[#12141A]">Education &amp; work</h3><dl className="mt-2 space-y-1 text-sm text-[#22262F]"><div>Education: {[selectedUser.degree || selectedUser.education, selectedUser.currentSemester].filter(Boolean).join(' · ') || '—'}</div><div>Status: {selectedUser.careerStatus || '—'}</div><div>Role: {selectedUser.currentRole || selectedUser.profession || selectedUser.specialization || '—'}</div><div>Organization: {selectedUser.currentCompany || selectedUser.companyName || '—'}</div>{selectedUser.aiVisibilityScore != null && <div>Platform score: {selectedUser.aiVisibilityScore}</div>}</dl></section>
              <section className="rounded-2xl border border-[#E3E1D8] p-4 sm:col-span-2"><h3 className="text-sm font-bold text-[#12141A]">Skills</h3>{selectedUser.skills?.length ? <div className="mt-2 flex flex-wrap gap-2">{selectedUser.skills.map((skill) => <span key={skill} className="rounded-full bg-[#F4F3EE] px-2.5 py-1 text-xs font-semibold text-[#12141A]">{skill}</span>)}</div> : <p className="mt-2 text-sm text-[#565B66]">No skills listed.</p>}</section>
              <section className="rounded-2xl border border-[#E3E1D8] p-4"><h3 className="flex items-center gap-2 text-sm font-bold text-[#12141A]"><BriefcaseBusiness className="h-4 w-4 text-[#FF5A36]" />Applications ({selectedUser.applications?.length || 0})</h3>{selectedUser.applications?.length ? <ul className="mt-3 space-y-2">{selectedUser.applications.map((a) => <li key={a._id} className="rounded-xl bg-[#F4F3EE] p-3 text-sm"><p className="font-semibold">{a.title}</p><p className="text-xs text-[#565B66]">{a.organization} · {a.status}</p></li>)}</ul> : <p className="mt-2 text-sm text-[#565B66]">No applications.</p>}</section>
              <section className="rounded-2xl border border-[#E3E1D8] p-4"><h3 className="flex items-center gap-2 text-sm font-bold text-[#12141A]"><Award className="h-4 w-4 text-[#0E7C66]" />Certificates ({selectedUser.certificates?.length || 0})</h3>{selectedUser.certificates?.length ? <ul className="mt-3 space-y-2">{selectedUser.certificates.map((c) => <li key={c._id} className="rounded-xl bg-[#F4F3EE] p-3 text-sm"><p className="font-semibold">{c.programName}</p><p className="text-xs text-[#565B66]">{c.organization} · {c.status}</p></li>)}</ul> : <p className="mt-2 text-sm text-[#565B66]">No certificates.</p>}</section>
            </div>

            <div className="mt-5 flex flex-wrap gap-3 border-t border-[#E3E1D8] pt-4">
              {safeLink(selectedUser.resumeUrl) && <a href={safeLink(selectedUser.resumeUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#12141A] px-4 py-2 text-sm font-semibold text-white"><FileText className="h-4 w-4" />Open resume</a>}
              {selectedUser.linkedin && safeLink(selectedUser.linkedin) && <a href={safeLink(selectedUser.linkedin)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[#12141A] underline">LinkedIn</a>}
              {selectedUser.github && safeLink(selectedUser.github) && <a href={safeLink(selectedUser.github)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[#12141A] underline">GitHub</a>}
              {selectedUser.portfolioUrl && safeLink(selectedUser.portfolioUrl) && <a href={safeLink(selectedUser.portfolioUrl)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[#12141A] underline">Portfolio</a>}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
