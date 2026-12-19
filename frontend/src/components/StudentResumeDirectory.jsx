import { useEffect, useState } from 'react'
import { ExternalLink, FileText, Search } from 'lucide-react'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

function safeResumeUrl(value) {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}

function initials(name) {
  return String(name || 'JS')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

export default function StudentResumeDirectory({ initialInstituteFilter = '', externalSearch = '' }) {
  const [filters, setFilters] = useState({ search: externalSearch, institute: initialInstituteFilter, domain: '', profession: '' })
  const [score80Only, setScore80Only] = useState(false)
  const [shortlistedIds, setShortlistedIds] = useState([])
  const [students, setStudents] = useState([])
  const [options, setOptions] = useState({ institutes: [], domains: [], professions: [] })
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [studentProfile, setStudentProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [messageOpen, setMessageOpen] = useState(false)
  const [messageBody, setMessageBody] = useState('')
  const [messageNotice, setMessageNotice] = useState('')

  useEffect(() => {
    setFilters((current) => ({
      ...current,
      institute: initialInstituteFilter,
      search: externalSearch || current.search,
    }))
  }, [initialInstituteFilter, externalSearch])

  useEffect(() => {
    let active = true
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const query = new URLSearchParams(
          Object.fromEntries(Object.entries(filters).filter(([, value]) => value.trim()))
        )
        const token = localStorage.getItem('justskill_auth_token')
        const response = await fetch(`${API_BASE_URL}/companies/student-resumes?${query}`, {
          headers: { Authorization: `Bearer ${token || ''}` },
        })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(result.message || 'Could not load student resumes.')
        if (active) {
          const list = Array.isArray(result.students) ? result.students : []
          setStudents(list)
          if (list.length > 0 && !selectedStudent) setSelectedStudent(list[0])
          setOptions(result.filters || { institutes: [], domains: [], professions: [] })
          setTotal(Number(result.total) || 0)
        }
      } catch (requestError) {
        if (active) {
          setStudents([])
          setError(requestError.message)
        }
      } finally {
        if (active) setLoading(false)
      }
    }, filters.search ? 250 : 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [filters])

  const updateFilter = (field, value) => setFilters((current) => ({ ...current, [field]: value }))
  const openStudentProfile = async (student) => {
    setSelectedStudent(student)
    setStudentProfile(null)
    setProfileError('')
    setMessageNotice('')
    setProfileLoading(true)
    try {
      const token = localStorage.getItem('justskill_auth_token')
      const response = await fetch(`${API_BASE_URL}/companies/students/${encodeURIComponent(student.id)}`, {
        headers: { Authorization: `Bearer ${token || ''}` },
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not load this student profile.')
      setStudentProfile(result.student || {})
    } catch (requestError) {
      setProfileError(requestError.message)
    } finally {
      setProfileLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!selectedStudent || !messageBody.trim()) return
    const token = localStorage.getItem('justskill_auth_token')
    const res = await fetch(`${API_BASE_URL}/hub/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` },
      body: JSON.stringify({ recipientId: selectedStudent.id, body: messageBody, type: 'message' }),
    })
    if (res.ok) {
      setMessageBody('')
      setMessageOpen(false)
      setMessageNotice(`Message sent to ${selectedStudent.name}.`)
    }
  }

  const visibleStudents = score80Only
    ? students.filter((s) => (s.aiVisibilityScore || 0) >= 80)
    : students

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-[#13161c]">Candidates with verified skills</h2>
        <p className="mt-1 text-xs text-[#6e6c65]">Skills are read from candidates' linked coding accounts, so you see proof, not claims.</p>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setScore80Only((v) => !v)}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
            score80Only ? 'bg-[#13161c] text-white' : 'border border-[#e6e4dd] bg-white text-[#3b3933]'
          }`}
        >
          Skill score 80 and above
        </button>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#8c8a82] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Filter by skill, name..."
            className="rounded-full border border-[#e6e4dd] bg-white pl-8 pr-3 py-1.5 text-xs text-[#13161c]"
          />
        </div>

        <select
          value={filters.institute}
          onChange={(e) => updateFilter('institute', e.target.value)}
          className="rounded-full border border-[#e6e4dd] bg-white px-3.5 py-1.5 text-xs font-medium text-[#3b3933]"
        >
          <option value="">All Institutes ({total})</option>
          {(options.institutes || []).map((inst) => (
            <option key={inst} value={inst}>{inst}</option>
          ))}
        </select>
      </div>

      {error && <p className="rounded-2xl bg-rose-50 p-4 text-xs text-rose-700">{error}</p>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Candidate Rows */}
        <div className="lg:col-span-8 space-y-3">
          {loading ? (
            <div className="rounded-3xl border border-[#e6e4dd] bg-white p-8 text-center text-xs text-[#6e6c65]">Loading verified candidates…</div>
          ) : visibleStudents.length === 0 ? (
            <div className="rounded-3xl border border-[#e6e4dd] bg-white p-8 text-center text-xs text-[#6e6c65]">No candidates match the current filters.</div>
          ) : (
            visibleStudents.map((student) => {
              const isSelected = selectedStudent?.id === student.id
              const isShortlisted = shortlistedIds.includes(student.id)
              const score = student.aiVisibilityScore || 0
              return (
                <article
                  key={student.id}
                  onClick={() => openStudentProfile(student)}
                  className={`cursor-pointer rounded-3xl border bg-white p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isSelected ? 'border-[#f05a28] ring-1 ring-[#f05a28]' : 'border-[#e6e4dd] hover:border-[#c8c5bc]'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e8f5ee] text-xs font-bold text-[#146c43]">
                      {initials(student.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#13161c]">{student.name}</h3>
                        {student.verificationBadge?.verified && (
                          <span className="rounded-full bg-[#e8f5ee] px-2 py-0.5 text-[10px] font-bold text-[#146c43]">✓ Verified</span>
                        )}
                      </div>
                      <p className="text-xs text-[#6e6c65]">{[student.degree || student.domain, student.institute].filter(Boolean).join(' · ') || 'Candidate'}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(student.skillTests || []).filter((t) => t.status === 'verified').slice(0, 2).map((t) => (
                          <span key={t._id || t.skill} className="rounded-lg border border-[#ccebd9] bg-[#e8f5ee] px-2.5 py-0.5 text-[11px] font-bold text-[#146c43]">
                            ✓ {t.skill} ({t.score}%)
                          </span>
                        ))}
                        {(student.skills || []).slice(0, 3).map((sk) => (
                          <span key={sk} className="rounded-lg bg-[#e8f5ee] px-2.5 py-0.5 text-[11px] font-semibold text-[#146c43]">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="font-heading text-xl font-bold text-[#13161c]">{score}</div>
                      <div className="text-[10px] text-[#6e6c65]">Skill Score</div>
                    </div>
                    <div className="flex flex-col gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => openStudentProfile(student)}
                        className="rounded-xl bg-[#13161c] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#2a2e38]"
                      >
                        View details
                      </button>
                      <button
                        type="button"
                        onClick={() => setShortlistedIds((prev) => prev.includes(student.id) ? prev.filter((id) => id !== student.id) : [...prev, student.id])}
                        className={`rounded-xl border px-4 py-1.5 text-xs font-semibold ${
                          isShortlisted ? 'border-[#146c43] bg-[#e8f5ee] text-[#146c43]' : 'border-[#dcdad2] bg-white text-[#13161c]'
                        }`}
                      >
                        {isShortlisted ? 'Shortlisted' : 'Shortlist'}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </div>

        {/* Right Sticky Candidate Preview Card */}
        <aside className="lg:col-span-4 rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-4 lg:sticky lg:top-20">
          {!selectedStudent ? (
            <p className="text-xs text-[#6e6c65]">Select a candidate to inspect their verified skill score and resume.</p>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#fff1ec] text-xs font-bold text-[#f05a28]">
                  {initials(selectedStudent.name)}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#13161c]">{selectedStudent.name}</h3>
                  <p className="text-[11px] text-[#6e6c65]">{[selectedStudent.degree, selectedStudent.institute].filter(Boolean).join(' · ')}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#13161c] p-4 text-white flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-[#b2b5be]">Skill Score</div>
                  <div className="font-heading text-2xl font-bold text-white">
                    {selectedStudent.aiVisibilityScore || 0} <span className="text-xs font-normal text-[#b2b5be]">/ 100</span>
                  </div>
                </div>
                <span className="text-[11px] text-[#b2b5be]">Synced</span>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#13161c]">Verified skills</h4>
                {(selectedStudent.skillTests || []).filter((t) => t.status === 'verified').map((t) => (
                  <div key={t._id || t.skill} className="flex items-center justify-between rounded-xl border border-[#ccebd9] bg-[#e8f5ee] px-3 py-2 text-xs">
                    <span className="font-bold text-[#146c43]">✓ {t.skill} ({t.score}%)</span>
                    <span className="text-[11px] font-mono text-[#146c43]">JUSTSKILL · {t.badgeId}</span>
                  </div>
                ))}
                {(selectedStudent.skills || []).length === 0 && (selectedStudent.skillTests || []).filter((t) => t.status === 'verified').length === 0 ? (
                  <p className="text-xs text-[#6e6c65]">No skills listed.</p>
                ) : (
                  (selectedStudent.skills || []).slice(0, 5).map((sk) => (
                    <div key={sk} className="flex items-center justify-between rounded-xl border border-[#e6e4dd] bg-[#faf9f6] px-3 py-2 text-xs">
                      <span className="font-semibold text-[#13161c]">{sk}</span>
                      <span className="text-[11px] text-[#6e6c65]">Resume</span>
                    </div>
                  ))
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-[#6e6c65]">
                Verified skills come from linked platform accounts. Skills from the resume alone are shown as self-declared.
              </p>

              {profileLoading && <p className="text-xs text-[#6e6c65]">Loading full profile…</p>}
              {profileError && <p className="text-xs text-rose-700">{profileError}</p>}
              {messageNotice && <p className="rounded-xl bg-[#e8f5ee] px-3 py-2 text-xs font-semibold text-[#146c43]">{messageNotice}</p>}

              <div className="space-y-2 pt-1">
                {safeResumeUrl(studentProfile?.resumeUrl || selectedStudent.resumeUrl) ? (
                  <a
                    href={safeResumeUrl(studentProfile?.resumeUrl || selectedStudent.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f05a28] py-2.5 text-xs font-bold text-white hover:bg-[#d94d1f]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Open resume</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <div className="rounded-xl border border-[#e6e4dd] bg-[#faf9f6] py-2.5 text-center text-xs text-[#6e6c65]">
                    No external resume link attached
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setMessageOpen((v) => !v)}
                  className="w-full rounded-xl border border-[#dcdad2] bg-white py-2.5 text-xs font-bold text-[#13161c] hover:bg-[#faf9f6]"
                >
                  Message candidate
                </button>
              </div>

              {messageOpen && (
                <div className="space-y-2 pt-2 border-t border-[#eceae3]">
                  <textarea
                    rows={3}
                    value={messageBody}
                    onChange={(e) => setMessageBody(e.target.value)}
                    placeholder="Write a message to this candidate..."
                    className="w-full rounded-xl border border-[#dcdad2] bg-[#faf9f6] p-2.5 text-xs"
                  />
                  <button type="button" onClick={sendMessage} className="w-full rounded-xl bg-[#13161c] py-2 text-xs font-bold text-white">
                    Send message
                  </button>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
