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
  const { user, logout } = useAuth()
  const token = localStorage.getItem('justskill_auth_token')

  const [searchQuery, setSearchQuery] = useState('')
  const [studentFilter, setStudentFilter] = useState('all')
  const [network, setNetwork] = useState({ institute: '', members: [] })
  const [loading, setLoading] = useState(true)
  const [endorsedIds, setEndorsedIds] = useState([])
  const [endorseBusy, setEndorseBusy] = useState('')
  const [feedback, setFeedback] = useState('')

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

  const alumni = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return (network.members || []).filter((m) => {
      if (!['professional', 'freelancer', 'consultant'].includes(m.role)) return false
      if (!q) return true
      return String(m.name || '').toLowerCase().includes(q) || (m.skills || []).some((s) => String(s).toLowerCase().includes(q))
    })
  }, [network.members, searchQuery])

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

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', href: '/portal/faculty' },
    { id: 'network', label: 'Institute network', href: '/portal/faculty/network' },
    { id: 'alumni', label: 'Alumni', href: '/portal/faculty/alumni' },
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
          <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#13161c]">
              {section === 'alumni' ? 'Institute Alumni' : 'Institute Network'} · {network.institute || user?.institute || 'Campus'}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(section === 'alumni' ? alumni : network.members || []).length === 0 ? (
                <p className="sm:col-span-3 text-xs text-[#6e6c65]">No members found yet.</p>
              ) : (
                (section === 'alumni' ? alumni : network.members || []).map((m) => (
                  <article key={m.id} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-4 space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f5ee] text-xs font-bold text-[#146c43]">
                        {initials(m.name)}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#13161c]">{m.name}</div>
                        <div className="text-[11px] text-[#6e6c65] capitalize">{m.degree || m.role}</div>
                      </div>
                    </div>
                    {m.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {m.skills.slice(0, 4).map((sk) => (
                          <span key={sk} className="rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-[#5c5a53] border border-[#e6e4dd]">{sk}</span>
                        ))}
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
