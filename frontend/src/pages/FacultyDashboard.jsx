import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { LogOut, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import siteLogo from '../assets/LOGO.svg'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

function initials(name) {
  return String(name || 'FA')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

function countPlatforms(member) {
  const platforms = member?.codingPlatforms || {}
  return ['leetcode', 'geeksforgeeks', 'codeforces', 'codechef', 'hackerrank', 'github']
    .filter((k) => platforms[k]?.connected).length
}

export default function FacultyDashboard() {
  const { section = 'dashboard' } = useParams()
  const navigate = useNavigate()
  const { user, setUser, logout } = useAuth()
  const token = localStorage.getItem('justskill_auth_token')

  const [searchQuery, setSearchQuery] = useState('')
  const [studentFilter, setStudentFilter] = useState('all')
  const [deptFilter, setDeptFilter] = useState('')
  const [batchFilter, setBatchFilter] = useState('')
  const [network, setNetwork] = useState({ institute: '', members: [] })
  const [loading, setLoading] = useState(true)
  const [endorsedIds, setEndorsedIds] = useState([])
  const [endorseBusy, setEndorseBusy] = useState('')
  const [feedback, setFeedback] = useState('')
  const [selectedAlumnus, setSelectedAlumnus] = useState(null)

  // Faculty Record, Work Domain & Research Papers form
  const [recordForm, setRecordForm] = useState({
    degree: '',
    education: '',
    domain: '',
    specialization: '',
    yearsExperience: '',
    summary: '',
    achievements: '',
  })
  const [paperDraft, setPaperDraft] = useState({ title: '', journal: '', year: '', link: '', summary: '' })
  const [recordSaving, setRecordSaving] = useState(false)

  useEffect(() => {
    setRecordForm({
      degree: user?.degree || '',
      education: user?.education || '',
      domain: user?.domain || '',
      specialization: user?.specialization || '',
      yearsExperience: user?.yearsExperience != null ? String(user.yearsExperience) : '',
      summary: user?.summary || user?.bio || '',
      achievements: Array.isArray(user?.achievements) ? user.achievements.join('\n') : '',
    })
  }, [user])

  const [requests, setRequests] = useState([])
  const [announcementAudience, setAnnouncementAudience] = useState('My students')
  const [announcementText, setAnnouncementText] = useState('')
  const [announcementSaving, setAnnouncementSaving] = useState(false)
  const [latestAnnouncement, setLatestAnnouncement] = useState(null)

  useEffect(() => {
    if (!token) return
    let active = true
    setLoading(true)
    Promise.all([
      fetch(`${API_BASE_URL}/network/institute`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).catch(() => ({})),
      fetch(`${API_BASE_URL}/hub/messages`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).catch(() => ({})),
      fetch(`${API_BASE_URL}/hub/feed?scope=campus`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).catch(() => ({})),
    ])
      .then(([netData, msgData, feedData]) => {
        if (!active) return
        if (Array.isArray(netData.members)) setNetwork(netData)
        if (Array.isArray(msgData.messages)) {
          const incoming = msgData.messages.filter((m) => String(m.recipient?._id || m.recipient) === String(user?.id))
          setRequests(incoming)
        }
        if (Array.isArray(feedData.posts) && feedData.posts.length > 0) {
          const first = feedData.posts[0]
          setLatestAnnouncement({ audience: first.tags?.[0] || 'My students', text: first.content })
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, user?.id])

  const students = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return (network.members || []).filter((m) => {
      if (m.role !== 'student') return false
      if (!q) return true
      return (
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.degree || '').toLowerCase().includes(q) ||
        (m.skills || []).some((s) => String(s).toLowerCase().includes(q))
      )
    })
  }, [network.members, searchQuery])

  const availableDepartments = useMemo(() => {
    const set = new Set()
    for (const m of network.members || []) {
      const d = (m.department || m.education || '').trim()
      if (d) set.add(d)
    }
    return Array.from(set).sort()
  }, [network.members])

  const availableBatches = useMemo(() => {
    const set = new Set()
    for (const m of network.members || []) {
      const b = (m.batch || '').trim()
      if (b) set.add(b)
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [network.members])

  const alumni = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return (network.members || []).filter((m) => {
      if (!['professional', 'freelancer', 'consultant'].includes(m.role)) return false
      const deptVal = (m.department || m.education || '').trim()
      if (deptFilter && deptVal !== deptFilter) return false
      if (batchFilter && (m.batch || '').trim() !== batchFilter) return false
      if (!q) return true
      return String(m.name || '').toLowerCase().includes(q) || deptVal.toLowerCase().includes(q) || (m.skills || []).some((s) => String(s).toLowerCase().includes(q))
    })
  }, [network.members, searchQuery, deptFilter, batchFilter])

  const facultyMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return (network.members || []).filter((m) => {
      if (m.role !== 'faculty') return false
      const deptVal = (m.department || m.education || '').trim()
      if (deptFilter && deptVal !== deptFilter) return false
      if (!q) return true
      return String(m.name || '').toLowerCase().includes(q) || deptVal.toLowerCase().includes(q)
    })
  }, [network.members, searchQuery, deptFilter])

  const visibleStudents = useMemo(() => {
    if (studentFilter === 'top') return students.filter((s) => (s.aiVisibilityScore || 0) >= 80)
    if (studentFilter === 'attention') return students.filter((s) => (s.aiVisibilityScore || 0) < 70)
    return students
  }, [students, studentFilter])

  const deptAvgScore = useMemo(() => {
    if (!students.length) return 0
    const sum = students.reduce((acc, s) => acc + (Number(s.aiVisibilityScore) || 0), 0)
    return Math.round(sum / students.length)
  }, [students])

  const needAttentionCount = useMemo(
    () => students.filter((s) => (Number(s.aiVisibilityScore) || 0) < 70).length,
    [students]
  )

  const departmentSkills = useMemo(() => {
    const counts = new Map()
    for (const s of students) {
      for (const sk of s.skills || []) {
        const key = String(sk).trim()
        if (key) counts.set(key, (counts.get(key) || 0) + 1)
      }
    }
    const total = Math.max(1, students.length)
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        pct: Math.min(96, Math.max(35, Math.round((count / total) * 100))),
      }))
  }, [students])

  const endorseStudent = async (student) => {
    if (!token || endorseBusy) return
    setEndorseBusy(student.id)
    setFeedback('')
    try {
      const res = await fetch(`${API_BASE_URL}/hub/endorse/${student.id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not endorse student.')
      setEndorsedIds((prev) => [...new Set([...prev, student.id])])
      setFeedback(data.message)
    } catch (err) {
      setFeedback(err.message)
    } finally {
      setEndorseBusy('')
    }
  }

  const handleRequestAction = (reqId, actionLabel) => {
    setRequests((prev) => prev.filter((r) => r._id !== reqId))
    setFeedback(`Request ${actionLabel.toLowerCase()}.`)
  }

  const postAnnouncement = async (e) => {
    e.preventDefault()
    if (!announcementText.trim() || !token || announcementSaving) return
    setAnnouncementSaving(true)
    setFeedback('')
    try {
      const res = await fetch(`${API_BASE_URL}/hub/feed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          content: announcementText.trim(),
          category: 'update',
          audience: announcementAudience === 'Alumni' ? 'industry' : 'campus',
          tags: [announcementAudience],
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not post announcement.')
      setLatestAnnouncement({ audience: announcementAudience, text: announcementText.trim() })
      setAnnouncementText('')
      setFeedback(`Announcement posted to ${announcementAudience}.`)
    } catch (err) {
      setFeedback(err.message)
    } finally {
      setAnnouncementSaving(false)
    }
  }

  const saveFacultyRecord = async (e) => {
    e.preventDefault()
    if (!token || recordSaving) return
    setRecordSaving(true)
    setFeedback('')
    try {
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          degree: recordForm.degree,
          education: recordForm.education,
          domain: recordForm.domain,
          specialization: recordForm.specialization,
          yearsExperience: recordForm.yearsExperience ? Number(recordForm.yearsExperience) : 0,
          summary: recordForm.summary,
          achievements: recordForm.achievements.split('\n').map((a) => a.trim()).filter(Boolean),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Could not save faculty record.')
      setUser(data.user)
      setFeedback('Faculty record and work domain updated.')
    } catch (err) {
      setFeedback(err.message)
    } finally {
      setRecordSaving(false)
    }
  }

  const addResearchPaper = async (e) => {
    e.preventDefault()
    if (!paperDraft.title.trim() || !token || recordSaving) return
    setRecordSaving(true)
    setFeedback('')
    try {
      const next = [{ ...paperDraft, createdAt: new Date().toISOString() }, ...(user?.researchPapers || [])]
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ researchPapers: next }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Could not save paper.')
      setUser(data.user)
      setPaperDraft({ title: '', journal: '', year: '', link: '', summary: '' })
      setFeedback('Research paper added to your faculty record.')
    } catch (err) {
      setFeedback(err.message)
    } finally {
      setRecordSaving(false)
    }
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', href: '/portal/faculty' },
    { id: 'network', label: 'Institute network', href: '/portal/faculty/network' },
    { id: 'alumni', label: 'Alumni', href: '/portal/faculty/alumni' },
    { id: 'record', label: 'My Record & Papers', href: '/portal/faculty/record' },
  ]

  return (
    <div className="min-h-screen bg-[#f6f5f0] text-[#13161c] pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#e6e4dd] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4 flex-1 min-w-[220px]">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <img src={siteLogo} alt="JUSTSKILL" className="h-8 w-auto rounded-lg object-contain" />
              <span className="font-heading text-sm font-bold tracking-tight text-[#13161c]">JUSTSKILL</span>
            </Link>

            <div className="relative flex-1 max-w-xs hidden sm:block">
              <Search className="w-4 h-4 text-[#8c8a82] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search students, alumni, skills"
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f6f5f0] pl-9 pr-3 py-1.5 text-xs text-[#13161c] placeholder-[#8c8a82] focus:outline-none focus:border-[#13161c]"
              />
            </div>
          </div>

          <nav className="flex items-center gap-1.5 overflow-x-auto">
            {navItems.map((item) => (
              <Link
                key={item.id}
                to={item.href}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  section === item.id ? 'bg-[#13161c] text-white' : 'text-[#5c5a53] hover:bg-[#f0efe9] hover:text-[#13161c]'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <span className="hidden md:inline-flex items-center rounded-full bg-[#fef3c7] px-3 py-1 text-[11px] font-bold text-[#92400e]">
              Faculty Hub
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

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 space-y-6">
        {/* Dark Faculty Header Card */}
        <section className="relative overflow-hidden rounded-3xl bg-[#13161c] p-6 sm:p-8 text-white flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fff1ec] font-heading text-sm font-bold text-[#c2410c]">
            {initials(user?.name)}
          </span>
          <div className="relative z-10">
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-white">{user?.name || 'Faculty Member'}</h1>
            <p className="mt-0.5 text-xs text-[#b2b5be]">
              {[user?.degree || 'Faculty', user?.education, network.institute || user?.institute].filter(Boolean).join(' · ') || 'Department & Institute'}
            </p>
          </div>
          <svg className="pointer-events-none absolute -bottom-16 right-8 h-60 w-60 opacity-45" viewBox="0 0 260 260" fill="none">
            <circle cx="150" cy="150" r="40" stroke="#f05a28" strokeWidth="1.5" />
            <circle cx="150" cy="150" r="75" stroke="#f05a28" strokeWidth="1.2" strokeOpacity="0.6" />
            <circle cx="150" cy="150" r="110" stroke="#f05a28" strokeWidth="1" strokeOpacity="0.3" />
          </svg>
        </section>

        {feedback && (
          <div className="rounded-2xl border border-[#ccebd9] bg-[#e8f5ee] px-4 py-2.5 text-xs font-semibold text-[#146c43]">
            {feedback}
          </div>
        )}

        {section === 'dashboard' && (
          <>
            {/* 4 KPI Cards */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-[#e6e4dd] bg-white p-5 shadow-xs">
                <p className="text-[11px] font-medium text-[#6e6c65]">Students you mentor</p>
                <p className="mt-2 font-heading text-2xl font-bold text-[#13161c]">{students.length}</p>
              </div>
              <div className="rounded-2xl border border-[#e6e4dd] bg-white p-5 shadow-xs">
                <p className="text-[11px] font-medium text-[#6e6c65]">Department average score</p>
                <p className="mt-2 font-heading text-2xl font-bold text-[#13161c]">{deptAvgScore}</p>
              </div>
              <div className="rounded-2xl border border-[#e6e4dd] bg-white p-5 shadow-xs">
                <p className="text-[11px] font-medium text-[#6e6c65]">Need attention</p>
                <p className="mt-2 font-heading text-2xl font-bold text-[#13161c]">{needAttentionCount}</p>
                <p className="mt-1 text-[11px] text-[#6e6c65]">Score under 70</p>
              </div>
              <div className="rounded-2xl border border-[#e6e4dd] bg-white p-5 shadow-xs">
                <p className="text-[11px] font-medium text-[#6e6c65]">Open requests</p>
                <p className="mt-2 font-heading text-2xl font-bold text-[#13161c]">{requests.length}</p>
                <p className="mt-1 text-[11px] text-[#c2410c] font-semibold">Waiting for you</p>
              </div>
            </section>

            {/* Main 8/4 Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              {/* Left Column */}
              <div className="lg:col-span-8 space-y-6">
                {/* My Students Table */}
                <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-heading text-base font-bold text-[#13161c]">My students</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'top', label: 'Top performers' },
                        { id: 'attention', label: 'Needs attention' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setStudentFilter(f.id)}
                          className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                            studentFilter === f.id
                              ? 'bg-[#13161c] text-white'
                              : 'border border-[#e6e4dd] bg-white text-[#5c5a53]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {loading ? (
                    <p className="py-6 text-center text-xs text-[#6e6c65]">Loading institute students…</p>
                  ) : visibleStudents.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#6e6c65]">No students match this filter in your institute yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#eceae3] text-[11px] text-[#8c8a82]">
                          <tr>
                            <th className="pb-2.5 font-medium">Student</th>
                            <th className="pb-2.5 font-medium">Batch / Degree</th>
                            <th className="pb-2.5 font-medium">Skill score</th>
                            <th className="pb-2.5 font-medium">Platforms linked</th>
                            <th className="pb-2.5 font-medium text-right">Endorsement</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f2f0ea]">
                          {visibleStudents.map((s) => {
                            const score = Number(s.aiVisibilityScore) || 0
                            const linkedCount = countPlatforms(s)
                            const isEndorsed = endorsedIds.includes(s.id) || s.verificationBadge?.verified
                            return (
                              <tr key={s.id}>
                                <td className="py-3">
                                  <div className="flex items-center gap-2.5">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8f5ee] text-[10px] font-bold text-[#146c43]">
                                      {initials(s.name)}
                                    </span>
                                    <span className="font-bold text-[#13161c]">{s.name}</span>
                                  </div>
                                </td>
                                <td className="py-3 text-[#5c5a53]">{s.degree || 'Student'}</td>
                                <td className={`py-3 font-bold ${score < 70 ? 'text-[#f05a28]' : 'text-[#13161c]'}`}>{score}</td>
                                <td className="py-3 text-[#5c5a53]">{linkedCount} of 6</td>
                                <td className="py-3 text-right">
                                  <button
                                    type="button"
                                    disabled={isEndorsed || endorseBusy === s.id}
                                    onClick={() => endorseStudent(s)}
                                    className={`rounded-xl border px-3 py-1.5 text-[11px] font-semibold ${
                                      isEndorsed
                                        ? 'border-[#ccebd9] bg-[#e8f5ee] text-[#146c43]'
                                        : 'border-[#dcdad2] bg-white text-[#13161c] hover:bg-[#faf9f6]'
                                    }`}
                                  >
                                    {isEndorsed ? 'Endorsed ✓' : endorseBusy === s.id ? 'Saving…' : 'Endorse skills'}
                                  </button>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <p className="pt-2 border-t border-[#f2f0ea] text-[11px] text-[#6e6c65]">
                    An endorsement adds your name to the student's verified record, so recruiters see a faculty member vouches for their skills.
                  </p>
                </section>

                {/* Department Skills */}
                <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
                  <div>
                    <h2 className="font-heading text-base font-bold text-[#13161c]">Department skills</h2>
                    <p className="text-[11px] text-[#6e6c65]">Average verified skill level across your department</p>
                  </div>

                  {departmentSkills.length === 0 ? (
                    <p className="text-xs text-[#6e6c65]">Department skill averages will appear as students add verified skills.</p>
                  ) : (
                    <div className="space-y-3">
                      {departmentSkills.map((sk, idx) => (
                        <div key={sk.name}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-semibold text-[#13161c]">{sk.name}</span>
                            <span className="text-[#6e6c65] font-mono">{sk.pct}</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#eceae3] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${idx === departmentSkills.length - 1 ? 'bg-[#146c43]' : 'bg-[#f05a28]'}`}
                              style={{ width: `${sk.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Right Sidebar */}
              <aside className="lg:col-span-4 space-y-6">
                {/* Requests */}
                <section className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                  <h2 className="font-heading text-base font-bold text-[#13161c]">Requests</h2>
                  {requests.length === 0 ? (
                    <p className="rounded-2xl bg-[#faf9f6] p-4 text-xs text-[#6e6c65]">No pending student requests right now.</p>
                  ) : (
                    requests.slice(0, 5).map((req) => (
                      <div key={req._id} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-4 space-y-2.5">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          req.type === 'mentoring_request' ? 'bg-[#e8f5ee] text-[#146c43]' : 'bg-[#ede9fe] text-[#5b21b6]'
                        }`}>
                          {req.type === 'mentoring_request' ? 'Mentoring' : 'Message / Request'}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-[#13161c]">{req.sender?.name || 'Student'}</div>
                          <p className="mt-0.5 text-[11px] text-[#5c5a53]">{req.body}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleRequestAction(req._id, 'Declined')}
                            className="flex-1 rounded-xl border border-[#dcdad2] bg-white py-1.5 text-xs font-semibold text-[#13161c]"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRequestAction(req._id, 'Accepted')}
                            className="flex-1 rounded-xl bg-[#f05a28] py-1.5 text-xs font-bold text-white"
                          >
                            Accept
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </section>

                {/* Post an Announcement */}
                <section className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                  <div>
                    <h2 className="font-heading text-base font-bold text-[#13161c]">Post an announcement</h2>
                    <p className="text-[11px] text-[#6e6c65]">Choose who should see it.</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {['My students', 'Whole department', 'Alumni'].map((aud) => (
                      <button
                        key={aud}
                        type="button"
                        onClick={() => setAnnouncementAudience(aud)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          announcementAudience === aud
                            ? 'bg-[#13161c] text-white'
                            : 'border border-[#e6e4dd] bg-white text-[#5c5a53]'
                        }`}
                      >
                        {aud}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={postAnnouncement} className="space-y-3">
                    <textarea
                      rows={3}
                      value={announcementText}
                      onChange={(e) => setAnnouncementText(e.target.value)}
                      placeholder="Write an update, a deadline or an opportunity"
                      className="w-full rounded-xl border border-[#dcdad2] bg-[#faf9f6] p-3 text-xs text-[#13161c]"
                      required
                    />
                    <button
                      type="submit"
                      disabled={announcementSaving}
                      className="w-full rounded-xl bg-[#13161c] py-2.5 text-xs font-bold text-white hover:bg-[#2a2e38]"
                    >
                      {announcementSaving ? 'Posting…' : 'Post announcement'}
                    </button>
                  </form>

                  {latestAnnouncement && (
                    <div className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-3.5 text-xs space-y-1">
                      <div className="text-[11px] font-bold text-[#6e6c65]">To {latestAnnouncement.audience}</div>
                      <p className="text-[#13161c] leading-relaxed">{latestAnnouncement.text}</p>
                    </div>
                  )}
                </section>
              </aside>
            </div>
          </>
        )}

        {(section === 'network' || section === 'alumni') && (
          <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-bold text-[#13161c]">
                {section === 'alumni' ? 'Institute Alumni · By Session & Department' : 'Institute Faculty & Network · Department-wise'} · {network.institute || user?.institute || 'Campus'}
              </h2>
              <div className="flex flex-wrap gap-2">
                <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="rounded-full border border-[#e6e4dd] bg-[#faf9f6] px-3.5 py-1.5 text-xs font-medium text-[#3b3933]">
                  <option value="">All Departments</option>
                  {availableDepartments.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                {section === 'alumni' && (
                  <select value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)} className="rounded-full border border-[#e6e4dd] bg-[#faf9f6] px-3.5 py-1.5 text-xs font-medium text-[#3b3933]">
                    <option value="">All Sessions / Batches</option>
                    {availableBatches.map((b) => <option key={b} value={b}>Batch {b}</option>)}
                  </select>
                )}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(section === 'alumni' ? alumni : facultyMembers.length > 0 ? facultyMembers : (network.members || []).filter((m) => !deptFilter || (m.department || m.education || '').trim() === deptFilter)).length === 0 ? (
                <p className="sm:col-span-3 text-xs text-[#6e6c65]">No members found for this filter.</p>
              ) : (
                (section === 'alumni' ? alumni : facultyMembers.length > 0 ? facultyMembers : (network.members || []).filter((m) => !deptFilter || (m.department || m.education || '').trim() === deptFilter)).map((m) => (
                  <article key={m.id} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-5 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8f5ee] text-xs font-bold text-[#146c43]">
                            {initials(m.name)}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-[#13161c]">{m.name}</div>
                            <div className="truncate text-[11px] text-[#6e6c65]">
                              {[m.currentRole || m.profession, m.currentCompany].filter(Boolean).join(' · ') || m.degree || m.role}
                            </div>
                          </div>
                        </div>
                        <span className="rounded-full bg-[#13161c] px-2.5 py-0.5 text-[10px] font-bold text-white shrink-0">
                          Score {m.aiVisibilityScore || 0}
                        </span>
                      </div>
                      {m.summary && <p className="line-clamp-2 text-[11px] text-[#5c5a53]">{m.summary}</p>}
                      {m.skills?.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {m.skills.slice(0, 4).map((sk) => (
                            <span key={sk} className="rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-[#5c5a53] border border-[#e6e4dd]">{sk}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 pt-2 border-t border-[#e6e4dd]">
                      <button
                        type="button"
                        onClick={() => setSelectedAlumnus(m)}
                        className="flex-1 rounded-xl bg-[#13161c] py-2 text-[11px] font-bold text-white hover:bg-[#2a2e38]"
                      >
                        View Full Record
                      </button>
                      {/^https?:\/\//i.test(m.resumeUrl || '') && (
                        <a href={m.resumeUrl} target="_blank" rel="noreferrer" className="rounded-xl bg-[#f05a28] px-3 py-2 text-[11px] font-bold text-white">
                          Resume
                        </a>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        )}

        {section === 'record' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <form onSubmit={saveFacultyRecord} className="lg:col-span-6 rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
              <h2 className="font-heading text-base font-bold text-[#13161c]">Faculty Record &amp; Work Domain</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-[#3b3933]">
                  Designation
                  <input value={recordForm.degree} onChange={(e) => setRecordForm((p) => ({ ...p, degree: e.target.value }))} placeholder="e.g. Assistant Professor" className="mt-1 w-full rounded-xl border border-[#dcdad2] px-3 py-2 text-xs font-normal" />
                </label>
                <label className="text-xs font-semibold text-[#3b3933]">
                  Department
                  <input value={recordForm.education} onChange={(e) => setRecordForm((p) => ({ ...p, education: e.target.value }))} placeholder="e.g. Electronics & Communication" className="mt-1 w-full rounded-xl border border-[#dcdad2] px-3 py-2 text-xs font-normal" />
                </label>
                <label className="text-xs font-semibold text-[#3b3933]">
                  Work Domain
                  <input value={recordForm.domain} onChange={(e) => setRecordForm((p) => ({ ...p, domain: e.target.value }))} placeholder="e.g. Embedded Systems, AI Search" className="mt-1 w-full rounded-xl border border-[#dcdad2] px-3 py-2 text-xs font-normal" />
                </label>
                <label className="text-xs font-semibold text-[#3b3933]">
                  Years of Experience
                  <input type="number" min="0" value={recordForm.yearsExperience} onChange={(e) => setRecordForm((p) => ({ ...p, yearsExperience: e.target.value }))} className="mt-1 w-full rounded-xl border border-[#dcdad2] px-3 py-2 text-xs font-normal" />
                </label>
              </div>
              <label className="block text-xs font-semibold text-[#3b3933]">
                Bio &amp; Academic Record Summary
                <textarea rows={3} value={recordForm.summary} onChange={(e) => setRecordForm((p) => ({ ...p, summary: e.target.value }))} className="mt-1 w-full rounded-xl border border-[#dcdad2] px-3 py-2 text-xs font-normal" />
              </label>
              <label className="block text-xs font-semibold text-[#3b3933]">
                Achievements &amp; Awards (one per line)
                <textarea rows={3} value={recordForm.achievements} onChange={(e) => setRecordForm((p) => ({ ...p, achievements: e.target.value }))} placeholder="Best Paper Award 2025&#10;IEEE Senior Member" className="mt-1 w-full rounded-xl border border-[#dcdad2] px-3 py-2 text-xs font-normal" />
              </label>
              <button type="submit" disabled={recordSaving} className="rounded-xl bg-[#13161c] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2a2e38]">
                {recordSaving ? 'Saving…' : 'Save Faculty Record'}
              </button>
            </form>

            <div className="lg:col-span-6 rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
              <h2 className="font-heading text-base font-bold text-[#13161c]">Research Papers &amp; Publications</h2>
              <form onSubmit={addResearchPaper} className="grid gap-3 rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-4 sm:grid-cols-2">
                <input required value={paperDraft.title} onChange={(e) => setPaperDraft((p) => ({ ...p, title: e.target.value }))} placeholder="Paper title" className="sm:col-span-2 rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs" />
                <input value={paperDraft.journal} onChange={(e) => setPaperDraft((p) => ({ ...p, journal: e.target.value }))} placeholder="Journal / Conference (e.g. IEEE)" className="rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs" />
                <input value={paperDraft.year} onChange={(e) => setPaperDraft((p) => ({ ...p, year: e.target.value }))} placeholder="Year (e.g. 2026)" className="rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs" />
                <input value={paperDraft.link} onChange={(e) => setPaperDraft((p) => ({ ...p, link: e.target.value }))} placeholder="DOI or PDF link (https://...)" className="sm:col-span-2 rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs" />
                <textarea rows={2} value={paperDraft.summary} onChange={(e) => setPaperDraft((p) => ({ ...p, summary: e.target.value }))} placeholder="Short abstract" className="sm:col-span-2 rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs" />
                <button type="submit" disabled={recordSaving} className="w-fit rounded-xl bg-[#f05a28] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94d1f]">
                  Add Paper
                </button>
              </form>

              <div className="space-y-3">
                {(user?.researchPapers || []).length === 0 ? (
                  <p className="text-xs text-[#6e6c65]">No papers added yet.</p>
                ) : (
                  user.researchPapers.map((p, idx) => (
                    <article key={p._id || idx} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold text-[#13161c]">{p.title}</h3>
                        {p.year && <span className="text-[11px] font-mono text-[#6e6c65]">{p.year}</span>}
                      </div>
                      {p.journal && <p className="text-[11px] font-medium text-[#f05a28]">{p.journal}</p>}
                      {p.summary && <p className="text-[11px] text-[#5c5a53]">{p.summary}</p>}
                    </article>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {selectedAlumnus && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#13161c]/70 p-4" onClick={() => setSelectedAlumnus(null)}>
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-4 border-b border-[#eceae3] pb-4">
                <div>
                  <h3 className="font-heading text-xl font-bold text-[#13161c]">{selectedAlumnus.name}</h3>
                  <p className="text-xs text-[#6e6c65]">
                    {[selectedAlumnus.currentRole || selectedAlumnus.profession, selectedAlumnus.currentCompany, selectedAlumnus.degree].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <button type="button" onClick={() => setSelectedAlumnus(null)} className="rounded-xl border border-[#dcdad2] px-3 py-1 text-xs font-bold">Close</button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-2xl bg-[#faf9f6] p-3.5">
                  <span className="text-[10px] font-semibold uppercase text-[#8c8a82]">Workplace</span>
                  <p className="mt-1 font-bold text-[#13161c]">{selectedAlumnus.currentCompany || 'Not listed'}</p>
                </div>
                <div className="rounded-2xl bg-[#faf9f6] p-3.5">
                  <span className="text-[10px] font-semibold uppercase text-[#8c8a82]">Skill Score</span>
                  <p className="mt-1 font-bold text-[#13161c]">{selectedAlumnus.aiVisibilityScore || 0} / 100</p>
                </div>
              </div>
              {selectedAlumnus.summary && <p className="text-xs text-[#4f4d46] leading-relaxed">{selectedAlumnus.summary}</p>}
              {selectedAlumnus.achievements?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#13161c]">Achievements</h4>
                  <ul className="mt-1 list-disc pl-4 text-xs text-[#4f4d46] space-y-1">
                    {selectedAlumnus.achievements.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>
              )}
              {selectedAlumnus.researchPapers?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#13161c]">Research Papers</h4>
                  <ul className="mt-1 list-disc pl-4 text-xs text-[#4f4d46] space-y-1">
                    {selectedAlumnus.researchPapers.map((p, i) => <li key={i}>{p.title} {p.year ? `(${p.year})` : ''}</li>)}
                  </ul>
                </div>
              )}
              {/^https?:\/\//i.test(selectedAlumnus.resumeUrl || '') && (
                <a href={selectedAlumnus.resumeUrl} target="_blank" rel="noreferrer" className="inline-block rounded-xl bg-[#f05a28] px-4 py-2 text-xs font-bold text-white">
                  Open Resume
                </a>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
