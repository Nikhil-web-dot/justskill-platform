import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, LogOut, Play, Plus, Search, Upload, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import siteLogo from '../assets/LOGO.svg'
import { getYoutubeEmbedUrl, uploadProjectMedia } from '../utils/mediaUpload'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const KIND_STYLE = {
  Mentoring: { bg: '#DDF3EC', color: '#0B5F4D' },
  Referral: { bg: '#FFF1CC', color: '#6B3A00' },
  Interview: { bg: '#E6E9FF', color: '#2A3380' },
  Review: { bg: '#FFE9E2', color: '#8A2A12' },
  Talk: { bg: '#F4F3EE', color: '#3A3F4A' },
}

const HONOUR_STYLE = {
  Award: { bg: '#FFF1CC', color: '#6B3A00' },
  Hackathon: { bg: '#E6E9FF', color: '#2A3380' },
  Talk: { bg: '#E6E9FF', color: '#2A3380' },
  Platform: { bg: '#FFE9E2', color: '#8A2A12' },
  Academic: { bg: '#F4F3EE', color: '#3A3F4A' },
}

const WORK_TINTS = ['#E6E9FF', '#FFE9E2', '#DDF3EC', '#FFF1CC']

function initials(name) {
  return String(name || 'AL')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

function ToggleSwitch({ checked, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onChange}
      disabled={disabled}
      aria-pressed={checked}
      aria-label={label}
      className="w-14 h-11 border-0 bg-transparent p-0 flex-none flex items-center justify-end cursor-pointer disabled:opacity-60"
    >
      <span
        className="block w-[52px] h-[30px] rounded-full relative transition-colors"
        style={{ background: checked ? '#0E7C66' : '#8A8F9B' }}
      >
        <span
          className="absolute top-[3px] w-6 h-6 rounded-full bg-white transition-all"
          style={{ left: checked ? '25px' : '3px' }}
        />
      </span>
    </button>
  )
}

export default function ProfessionalDashboard() {
  const { section = 'dashboard' } = useParams()
  const navigate = useNavigate()
  const { user, setUser, logout } = useAuth()
  const token = localStorage.getItem('justskill_auth_token')

  const isNetworkView = section === 'network' || section === 'networking'
  const isPreviewView = section === 'preview'

  const [activeTab, setActiveTab] = useState('overview')
  const [searchQuery, setSearchQuery] = useState('')
  const [networkFilter, setNetworkFilter] = useState('all')
  const [network, setNetwork] = useState({ institute: '', members: [] })
  const [certificates, setCertificates] = useState([])
  const [messages, setMessages] = useState([])
  const [workflowStages, setWorkflowStages] = useState({})
  const [feedback, setFeedback] = useState('')
  const [saving, setSaving] = useState(false)

  // Modals
  const [editOpen, setEditOpen] = useState(false)
  const [addWorkOpen, setAddWorkOpen] = useState(false)
  const [addCertOpen, setAddCertOpen] = useState(false)
  const [scoreModalOpen, setScoreModalOpen] = useState(false)
  const [messageTarget, setMessageTarget] = useState(null)
  const [messageBody, setMessageBody] = useState('')
  const [videoPlayer, setVideoPlayer] = useState(null)
  const [mediaBusy, setMediaBusy] = useState(false)

  const [editForm, setEditForm] = useState({
    name: '',
    currentRole: '',
    currentCompany: '',
    profession: '',
    department: '',
    batch: '',
    degree: '',
    institute: '',
    location: '',
    yearsExperience: '',
    summary: '',
    skills: '',
    achievements: '',
    portfolioUrl: '',
    linkedin: '',
    github: '',
    resumeUrl: '',
  })
  const [workDraft, setWorkDraft] = useState({ title: '', tech: '', link: '', imageUrl: '', videoUrl: '', summary: '' })
  const [certDraft, setCertDraft] = useState('')

  useEffect(() => {
    setEditForm({
      name: user?.name || '',
      currentRole: user?.currentRole || user?.profession || '',
      currentCompany: user?.currentCompany || '',
      profession: user?.profession || '',
      department: user?.department || user?.education || '',
      batch: user?.batch || '',
      degree: user?.degree || '',
      institute: user?.institute || '',
      location: user?.location || '',
      yearsExperience: user?.yearsExperience != null ? String(user.yearsExperience) : '',
      summary: user?.summary || user?.bio || '',
      skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
      achievements: Array.isArray(user?.achievements) ? user.achievements.join('\n') : '',
      portfolioUrl: user?.portfolioUrl || '',
      linkedin: user?.linkedin || '',
      github: user?.github || '',
      resumeUrl: user?.resumeUrl || '',
    })
  }, [user])

  useEffect(() => {
    if (!token) return
    let active = true
    Promise.all([
      fetch(`${API_BASE_URL}/network/institute`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).catch(() => ({})),
      fetch(`${API_BASE_URL}/certificates/mine`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).catch(() => ({})),
      fetch(`${API_BASE_URL}/hub/messages`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).catch(() => ({})),
    ]).then(([netData, certData, msgData]) => {
      if (!active) return
      if (Array.isArray(netData.members)) setNetwork(netData)
      if (Array.isArray(certData.certificates)) setCertificates(certData.certificates)
      if (Array.isArray(msgData.messages)) {
        const incoming = msgData.messages.filter((m) => String(m.recipient?._id || m.recipient) === String(user?.id))
        setMessages(incoming)
        setWorkflowStages((prev) => {
          const next = { ...prev }
          incoming.forEach((m) => {
            if (next[m._id] === undefined) next[m._id] = 0
          })
          return next
        })
      }
    })
    return () => { active = false }
  }, [token, user?.id])

  const patchProfile = async (payload, successMsg) => {
    if (!token || saving) return false
    setSaving(true)
    setFeedback('')
    try {
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not update profile.')
      setUser(data.user)
      if (successMsg) setFeedback(successMsg)
      return true
    } catch (err) {
      setFeedback(err.message)
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    const ok = await patchProfile(
      {
        name: editForm.name,
        currentRole: editForm.currentRole,
        currentCompany: editForm.currentCompany,
        profession: editForm.currentRole || editForm.profession,
        department: editForm.department,
        batch: editForm.batch,
        degree: editForm.degree,
        institute: editForm.institute,
        location: editForm.location,
        yearsExperience: editForm.yearsExperience ? Number(editForm.yearsExperience) : 0,
        summary: editForm.summary,
        skills: editForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
        achievements: editForm.achievements.split('\n').map((a) => a.trim()).filter(Boolean),
        portfolioUrl: editForm.portfolioUrl,
        linkedin: editForm.linkedin,
        github: editForm.github,
        resumeUrl: editForm.resumeUrl,
      },
      'Alumni profile updated.'
    )
    if (ok) setEditOpen(false)
  }

  const handleAddWork = async (e) => {
    e.preventDefault()
    if (!workDraft.title.trim()) return
    const nextProjects = [
      { ...workDraft, createdAt: new Date().toISOString() },
      ...(user?.projects || []),
    ]
    const ok = await patchProfile({ projects: nextProjects }, 'Work item added to your profile.')
    if (ok) {
      setWorkDraft({ title: '', tech: '', link: '', imageUrl: '', videoUrl: '', summary: '' })
      setAddWorkOpen(false)
    }
  }

  const handleWorkMediaUpload = async (projectIdx, kind, file) => {
    if (!file || mediaBusy) return
    setMediaBusy(true)
    setFeedback('')
    try {
      const url = await uploadProjectMedia(file, token, kind)
      const list = [...(user?.projects || [])]
      if (!list[projectIdx]) return
      list[projectIdx] = {
        ...list[projectIdx],
        [kind === 'video' ? 'videoUrl' : 'imageUrl']: url,
      }
      await patchProfile({ projects: list }, `Project ${kind} updated.`)
    } catch (err) {
      setFeedback(err.message)
    } finally {
      setMediaBusy(false)
    }
  }

  const handleDraftMediaUpload = async (kind, file) => {
    if (!file || mediaBusy) return
    setMediaBusy(true)
    setFeedback('')
    try {
      const url = await uploadProjectMedia(file, token, kind)
      setWorkDraft((p) => ({ ...p, [kind === 'video' ? 'videoUrl' : 'imageUrl']: url }))
    } catch (err) {
      setFeedback(err.message)
    } finally {
      setMediaBusy(false)
    }
  }

  const handleAddCertificate = async (e) => {
    e.preventDefault()
    if (!certDraft.trim()) return
    const nextCerts = [certDraft.trim(), ...(user?.certifications || [])]
    const ok = await patchProfile({ certifications: nextCerts }, 'Certificate added to your profile.')
    if (ok) {
      setCertDraft('')
      setAddCertOpen(false)
    }
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 300 * 1024) {
      setFeedback('Profile photo must be 300 KB or smaller.')
      return
    }
    const reader = new FileReader()
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        await patchProfile({ profilePhoto: reader.result }, 'Profile photo updated.')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleShareProfile = async () => {
    const shareUrl = `${window.location.origin}/portal/professional`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setFeedback('Profile link copied to clipboard.')
    } catch {
      setFeedback(`Share your profile link: ${shareUrl}`)
    }
  }

  const sendNetworkMessage = async (e) => {
    e.preventDefault()
    if (!messageTarget || !messageBody.trim() || !token) return
    setSaving(true)
    try {
      const res = await fetch(`${API_BASE_URL}/hub/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ recipientId: messageTarget.id, content: messageBody.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not send message.')
      setFeedback(`Message sent to ${messageTarget.name}.`)
      setMessageTarget(null)
      setMessageBody('')
    } catch (err) {
      setFeedback(err.message)
    } finally {
      setSaving(false)
    }
  }

  const skillScore = Number(user?.aiVisibilityScore || user?.justskillScore || 0)
  const ringCircumference = 213.6
  const ringOffset = Math.max(0, ringCircumference - (ringCircumference * Math.min(100, Math.max(0, skillScore))) / 100)

  const workflowItems = useMemo(() => {
    return messages.map((m) => {
      const text = String(m.content || '')
      const lower = text.toLowerCase()
      const kind = lower.includes('refer')
        ? 'Referral'
        : lower.includes('interview')
        ? 'Interview'
        : lower.includes('resume') || lower.includes('review')
        ? 'Review'
        : lower.includes('talk')
        ? 'Talk'
        : 'Mentoring'
      return {
        id: m._id,
        title: `${m.sender?.name || 'Student'}: ${text.slice(0, 72)}${text.length > 72 ? '…' : ''}`,
        kind,
        stage: workflowStages[m._id] ?? 0,
      }
    })
  }, [messages, workflowStages])

  const workflowColumns = useMemo(() => {
    const colNames = ['New requests', 'In progress', 'Scheduled', 'Done']
    const moveLabels = ['Accept', 'Schedule', 'Mark done', '']
    return colNames.map((name, ci) => {
      const items = workflowItems
        .filter((item) => item.stage === ci)
        .map((item) => ({
          ...item,
          bg: (KIND_STYLE[item.kind] || KIND_STYLE.Mentoring).bg,
          color: (KIND_STYLE[item.kind] || KIND_STYLE.Mentoring).color,
          canMove: ci < 3,
          done: ci === 3,
          moveLabel: moveLabels[ci],
          move: () => setWorkflowStages((prev) => ({ ...prev, [item.id]: Math.min(3, (prev[item.id] ?? 0) + 1) })),
        }))
      return { name, count: items.length, items }
    })
  }, [workflowItems])

  const allCertificates = useMemo(() => {
    const issued = certificates.map((c) => ({
      id: c.certificateId || c._id,
      title: c.programName,
      issuer: c.organization || 'JUSTSKILL',
      date: c.completionDate ? new Date(c.completionDate).getFullYear() : '2026',
      verified: true,
      tint: '#DDF3EC',
      verifyUrl: `/verify/${c.certificateId}`,
    }))
    const uploaded = (user?.certifications || []).map((title, idx) => ({
      id: `up-${idx}`,
      title,
      issuer: 'Uploaded by you',
      date: '2026',
      verified: false,
      tint: '#F4F3EE',
      verifyUrl: '',
    }))
    return [...issued, ...uploaded]
  }, [certificates, user?.certifications])

  const honoursList = useMemo(() => {
    return (user?.achievements || []).map((item, idx) => {
      const lower = String(item).toLowerCase()
      const kind = lower.includes('hackathon')
        ? 'Hackathon'
        : lower.includes('talk') || lower.includes('speaker')
        ? 'Talk'
        : lower.includes('leetcode') || lower.includes('rating')
        ? 'Platform'
        : lower.includes('medal') || lower.includes('academic') || lower.includes('gold')
        ? 'Academic'
        : 'Award'
      return {
        id: idx,
        year: user?.batch ? user.batch.split('-').pop() : '2025',
        title: item,
        note: user?.institute ? `${user.institute}` : 'Verified alumni achievement',
        kind,
        ...HONOUR_STYLE[kind],
      }
    })
  }, [user?.achievements, user?.batch, user?.institute])

  const careerTimeline = useMemo(() => {
    const list = []
    if (user?.currentRole || user?.currentCompany || user?.profession) {
      list.push({
        role: user?.currentRole || user?.profession || 'Alumnus',
        where: [user?.currentCompany || '[Company name]', user?.yearsExperience ? `${user.yearsExperience}+ yrs experience` : 'Current role'].filter(Boolean).join(' · '),
        note: user?.summary || 'Working in industry and mentoring students from the institute.',
        dot: '#FF5A36',
      })
    }
    if (user?.degree || user?.institute || user?.batch) {
      list.push({
        role: [user?.degree || 'Graduate', user?.department || user?.education].filter(Boolean).join(', '),
        where: [user?.institute || 'Institute', user?.batch ? `Batch of ${user.batch}` : ''].filter(Boolean).join(' · '),
        note: 'Completed degree and joined the institute alumni network.',
        dot: '#12141A',
      })
    }
    return list
  }, [user])

  const completenessItems = useMemo(() => {
    const hasWorkplace = Boolean((user?.currentRole || user?.profession) && user?.currentCompany)
    const hasResume = Boolean(user?.resumeUrl || user?.resumeFileName)
    const hasWork = Boolean((user?.projects || []).length > 0 || user?.portfolioUrl)
    const hasAbout = Boolean(user?.summary || user?.bio)
    const doneCount = [hasWorkplace, hasResume, hasWork, hasAbout].filter(Boolean).length
    return {
      pct: Math.round((doneCount / 4) * 100),
      items: [
        { label: 'Workplace and role', done: hasWorkplace },
        { label: 'Resume attached', done: hasResume },
        { label: 'Add a project or portfolio link', done: hasWork },
        { label: 'About bio added', done: hasAbout },
      ],
    }
  }, [user])

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return (network.members || []).filter((m) => {
      if (networkFilter === 'students' && m.role !== 'student') return false
      if (networkFilter === 'alumni' && !['professional', 'freelancer', 'consultant'].includes(m.role)) return false
      if (networkFilter === 'faculty' && m.role !== 'faculty') return false
      if (!q) return true
      return (
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.department || m.education || '').toLowerCase().includes(q) ||
        String(m.currentCompany || '').toLowerCase().includes(q) ||
        (m.skills || []).some((s) => String(s).toLowerCase().includes(q))
      )
    })
  }, [network.members, networkFilter, searchQuery])

  const studentsMentoredCount = workflowItems.filter((i) => i.kind === 'Mentoring' && i.stage === 3).length + (user?.connections?.length || 0)
  const referralsMadeCount = workflowItems.filter((i) => i.kind === 'Referral' && i.stage === 3).length

  const subtitleParts = [
    user?.currentRole || user?.profession || 'Alumnus',
    user?.currentCompany || '[Company name]',
    [user?.degree, user?.department].filter(Boolean).join(' '),
    user?.batch ? `Batch of ${user.batch}` : '',
    user?.institute || network.institute || '',
  ].filter(Boolean)

  return (
    <div className="min-h-screen bg-[#F4F3EE] text-[#12141A] pb-16" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E3E1D8]">
        <div className="max-w-[1280px] mx-auto px-6 py-3 flex flex-wrap items-center gap-3 sm:gap-7">
          <Link to="/" className="flex items-center gap-2.5 font-heading font-bold text-xl text-[#12141A] tracking-tight shrink-0">
            <img src={siteLogo} alt="JUSTSKILL" className="w-[34px] h-[34px] rounded-[9px] object-contain bg-[#12141A]" />
            <span>JUSTSKILL</span>
          </Link>

          <div className="relative flex-1 min-w-[220px] max-w-[420px]">
            <Search className="w-[18px] h-[18px] text-[#565B66] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                if (!isNetworkView && e.target.value.trim()) {
                  navigate('/portal/professional/network')
                }
              }}
              aria-label="Search students and alumni"
              placeholder="Search students, alumni, skills"
              className="w-full h-[42px] border border-[#E3E1D8] rounded-xl bg-[#F4F3EE] pl-[42px] pr-3.5 text-sm text-[#12141A] placeholder-[#565B66] focus:outline-none focus:border-[#12141A]"
            />
          </div>

          <nav className="flex flex-wrap gap-1 ml-auto items-center">
            <Link
              to="/portal/professional"
              className={`flex items-center min-h-[44px] px-3.5 rounded-[10px] text-sm font-medium transition-colors ${
                !isNetworkView && !isPreviewView ? 'bg-[#12141A] text-white' : 'text-[#3A3F4A] hover:bg-[#F4F3EE]'
              }`}
            >
              My dashboard
            </Link>
            <Link
              to="/portal/professional/network"
              className={`flex items-center min-h-[44px] px-3.5 rounded-[10px] text-sm font-medium transition-colors ${
                isNetworkView ? 'bg-[#12141A] text-white' : 'text-[#3A3F4A] hover:bg-[#F4F3EE]'
              }`}
            >
              Institute network
            </Link>
            <Link
              to="/portal/professional/preview"
              className={`flex items-center min-h-[44px] px-3.5 rounded-[10px] text-sm font-medium transition-colors ${
                isPreviewView ? 'bg-[#12141A] text-white' : 'text-[#3A3F4A] hover:bg-[#F4F3EE]'
              }`}
            >
              How students see me
            </Link>
            <span className="ml-2 text-xs font-semibold bg-[#E6E9FF] text-[#2A3380] px-3 py-1.5 rounded-full">
              Alumni Hub
            </span>
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/login')
              }}
              title="Sign out"
              className="ml-1 p-2 rounded-[10px] text-[#565B66] hover:bg-[#F4F3EE] hover:text-[#12141A]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </header>

      <div className="max-w-[1280px] mx-auto px-6 py-6 flex flex-col gap-5">
        {feedback && (
          <div className="rounded-2xl border border-[#ccebd9] bg-[#DDF3EC] px-4 py-3 text-sm font-medium text-[#0B5F4D] flex items-center justify-between gap-3">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback('')} className="text-[#0B5F4D] hover:opacity-75">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* INSTITUTE NETWORK VIEW */}
        {isNetworkView ? (
          <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl font-bold text-[#12141A]">
                  {network.institute || user?.institute || 'Institute Network'}
                </h1>
                <p className="text-sm text-[#565B66] mt-1">
                  Students, fellow alumni, and faculty from your institute.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'students', label: 'Students' },
                  { id: 'alumni', label: 'Alumni' },
                  { id: 'faculty', label: 'Faculty' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setNetworkFilter(f.id)}
                    className={`h-10 px-4 rounded-full border border-[#12141A] text-sm font-semibold transition-colors ${
                      networkFilter === f.id ? 'bg-[#12141A] text-white' : 'bg-white text-[#12141A]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredMembers.length === 0 ? (
              <div className="rounded-2xl bg-[#FBFAF7] border border-[#E3E1D8] p-8 text-center text-sm text-[#565B66]">
                No matching members found in your institute network yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredMembers.map((member) => (
                  <div key={member.id} className="bg-[#FBFAF7] border border-[#E3E1D8] rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-start gap-3">
                      {member.profilePhoto ? (
                        <img src={member.profilePhoto} alt={member.name} className="w-12 h-12 rounded-full object-cover border border-[#E3E1D8] shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#DDF3EC] text-[#0B5F4D] font-heading font-bold text-sm flex items-center justify-center shrink-0">
                          {initials(member.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-base text-[#12141A] truncate">{member.name}</div>
                        <div className="text-xs text-[#565B66] mt-0.5">
                          {member.currentRole || member.degree || member.role}
                          {member.currentCompany ? ` · ${member.currentCompany}` : ''}
                          {member.batch ? ` · ${member.batch}` : ''}
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {(member.skills || []).slice(0, 3).map((sk) => (
                            <span key={sk} className="text-xs font-medium bg-white border border-[#E3E1D8] px-2.5 py-0.5 rounded-full">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMessageTarget(member)}
                      className="h-10 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-sm font-semibold hover:bg-[#12141A] hover:text-white transition-colors"
                    >
                      Message
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* HERO PROFILE CARD */}
            <section className="bg-white border border-[#E3E1D8] rounded-2xl overflow-hidden">
              <div className="h-[140px] bg-[#12141A] relative overflow-hidden">
                <svg
                  width="100%"
                  height="140"
                  viewBox="0 0 1200 140"
                  preserveAspectRatio="xMaxYMid slice"
                  aria-hidden="true"
                  className="absolute inset-0"
                >
                  <g fill="none" stroke="#FF5A36" strokeWidth="2">
                    <circle cx="1040" cy="140" r="60" opacity="0.95" />
                    <circle cx="1040" cy="140" r="100" opacity="0.6" />
                    <circle cx="1040" cy="140" r="140" opacity="0.35" />
                    <circle cx="1040" cy="140" r="180" opacity="0.18" />
                  </g>
                </svg>
              </div>

              <div className="px-7 pb-6 flex flex-wrap gap-5 items-end -mt-[52px]">
                <label className="relative w-[112px] h-[112px] rounded-full bg-[#DDF3EC] border-[5px] border-white flex items-center justify-center text-[13px] font-semibold text-[#565B66] text-center shrink-0 overflow-hidden cursor-pointer group">
                  {user?.profilePhoto ? (
                    <img src={user.profilePhoto} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{initials(user?.name)}</span>
                  )}
                  {!isPreviewView && (
                    <>
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handlePhotoUpload} />
                      <span className="absolute inset-0 bg-black/55 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        Change photo
                      </span>
                    </>
                  )}
                </label>

                <div className="flex-1 min-w-[260px] pt-[60px]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="m-0 font-heading text-[30px] font-bold tracking-tight text-[#12141A]">
                      {user?.name || 'Alumni Member'}
                    </h1>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#DDF3EC] text-[#0B5F4D] px-3 py-1.5 rounded-full">
                      <Check className="w-3 h-3 stroke-[3]" />
                      {user?.verificationBadge?.verified ? 'Verified alumna / alumnus' : 'Institute alumnus'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[15px] text-[#565B66]">
                    {subtitleParts.join(' · ')}
                  </p>
                </div>

                {!isPreviewView ? (
                  <div className="flex flex-wrap gap-2.5 pt-4 sm:pt-[60px]">
                    <button
                      type="button"
                      onClick={handleShareProfile}
                      className="h-11 px-5 rounded-[10px] border-0 bg-[#FF5A36] text-[#12141A] text-sm font-semibold hover:opacity-90"
                    >
                      Share profile
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditOpen(true)}
                      className="h-11 px-5 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-sm font-semibold hover:bg-[#F4F3EE]"
                    >
                      Edit profile
                    </button>
                    <Link
                      to="/portal/professional/preview"
                      className="flex items-center h-11 px-5 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-sm font-semibold hover:bg-[#F4F3EE]"
                    >
                      Preview as a student
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2.5 pt-4 sm:pt-[60px]">
                    <Link
                      to="/portal/professional"
                      className="flex items-center h-11 px-5 rounded-[10px] border border-[#12141A] bg-[#12141A] text-white text-sm font-semibold"
                    >
                      Exit student preview
                    </Link>
                  </div>
                )}
              </div>
            </section>

            {/* 4 KPI CARDS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px]">
                <div className="text-[13px] text-[#565B66]">Skill Score</div>
                <div className="font-heading text-[30px] font-bold text-[#12141A] mt-1">{skillScore}</div>
              </div>
              <div className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px]">
                <div className="text-[13px] text-[#565B66]">Students mentored</div>
                <div className="font-heading text-[30px] font-bold text-[#12141A] mt-1">{studentsMentoredCount}</div>
              </div>
              <div className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px]">
                <div className="text-[13px] text-[#565B66]">Referrals made</div>
                <div className="font-heading text-[30px] font-bold text-[#12141A] mt-1">{referralsMadeCount}</div>
              </div>
              <div className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px]">
                <div className="text-[13px] text-[#565B66]">Honours</div>
                <div className="font-heading text-[30px] font-bold text-[#12141A] mt-1">{honoursList.length}</div>
              </div>
            </div>

            {/* PILL TABS */}
            <div className="flex gap-2 flex-wrap">
              {[
                { id: 'overview', label: 'Overview' },
                ...(!isPreviewView ? [{ id: 'workflow', label: 'Workflow' }] : []),
                { id: 'work', label: 'My work' },
                { id: 'certs', label: 'Certificates' },
                { id: 'honours', label: 'Honours' },
              ].map((t) => {
                const on = activeTab === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    aria-pressed={on}
                    className={`h-11 px-5 rounded-full border border-[#12141A] text-sm font-semibold transition-colors ${
                      on ? 'bg-[#12141A] text-white' : 'bg-white text-[#12141A] hover:bg-[#FBFAF7]'
                    }`}
                  >
                    {t.label}
                  </button>
                )
              })}
            </div>

            {/* TWO-COLUMN CONTENT */}
            <div className="flex flex-wrap gap-6 items-start">
              {/* LEFT MAIN COLUMN */}
              <div className="flex-[999_1_560px] min-w-0 flex flex-col gap-4">
                {activeTab === 'overview' && (
                  <>
                    <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
                      <h2 className="m-0 mb-2.5 font-heading text-lg font-bold text-[#12141A]">About</h2>
                      <p className="m-0 text-[15px] leading-relaxed text-[#22262F]">
                        {user?.summary || user?.bio || 'Add a short bio in Edit profile so students know your background and how you can help.'}
                      </p>
                    </section>

                    <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
                      <h2 className="m-0 mb-4 font-heading text-lg font-bold text-[#12141A]">Personal and work information</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {[
                          { label: 'Full name', value: user?.name || '—' },
                          { label: 'Institute and batch', value: [user?.institute || network.institute, user?.batch].filter(Boolean).join(' · ') || '—' },
                          { label: 'Department', value: user?.department || user?.education || '—' },
                          { label: 'Current role', value: user?.currentRole || user?.profession || '—' },
                          { label: 'Company', value: user?.currentCompany || '—' },
                          { label: 'Location', value: user?.location || '—' },
                          { label: 'Email', value: user?.email || '—' },
                          { label: 'Resume', value: user?.resumeFileName || (user?.resumeUrl ? 'Attached' : 'Not attached yet') },
                        ].map((item) => (
                          <div key={item.label} className="bg-[#F4F3EE] rounded-xl p-3.5">
                            <div className="text-xs text-[#565B66]">{item.label}</div>
                            <div className="text-sm font-semibold mt-0.5 break-words">{item.value}</div>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
                      <h2 className="m-0 mb-[18px] font-heading text-lg font-bold text-[#12141A]">Career path</h2>
                      {careerTimeline.length === 0 ? (
                        <p className="text-sm text-[#565B66]">Update your current role, company, and education in Edit profile to display your career path.</p>
                      ) : (
                        <div className="flex flex-col gap-[18px]">
                          {careerTimeline.map((j, idx) => (
                            <div key={idx} className="flex gap-4">
                              <div className="flex flex-col items-center shrink-0">
                                <span className="w-3.5 h-3.5 rounded-full mt-1" style={{ background: j.dot }} />
                                {idx < careerTimeline.length - 1 && <span className="w-0.5 flex-1 bg-[#E3E1D8] mt-1" />}
                              </div>
                              <div>
                                <div className="text-[15px] font-semibold">{j.role}</div>
                                <div className="text-[13px] text-[#565B66] my-0.5">{j.where}</div>
                                <div className="text-sm leading-relaxed text-[#22262F]">{j.note}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </>
                )}

                {activeTab === 'workflow' && !isPreviewView && (
                  <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
                    <h2 className="m-0 mb-1 font-heading text-lg font-bold text-[#12141A]">My workflow</h2>
                    <p className="m-0 mb-[18px] text-sm leading-relaxed text-[#565B66]">
                      Mentoring, referrals, interviews and talks that students asked for. Move a card forward as you act on it.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-start">
                      {workflowColumns.map((col) => (
                        <div key={col.name} className="bg-[#FBFAF7] border border-[#E3E1D8] rounded-[14px] p-3.5 flex flex-col gap-2.5">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-bold">{col.name}</span>
                            <span className="text-xs font-bold bg-[#12141A] text-white px-2.5 py-0.5 rounded-full">{col.count}</span>
                          </div>
                          {col.items.length === 0 && (
                            <div className="text-xs text-[#565B66] py-3 text-center">No items</div>
                          )}
                          {col.items.map((c) => (
                            <div key={c.id} className="bg-white border border-[#E3E1D8] rounded-xl p-3 flex flex-col gap-2">
                              <span
                                className="self-start text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                                style={{ background: c.bg, color: c.color }}
                              >
                                {c.kind}
                              </span>
                              <div className="text-sm font-semibold leading-snug">{c.title}</div>
                              {c.canMove && (
                                <button
                                  type="button"
                                  onClick={c.move}
                                  className="h-10 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-[13px] font-semibold hover:bg-[#12141A] hover:text-white transition-colors"
                                >
                                  {c.moveLabel}
                                </button>
                              )}
                              {c.done && (
                                <span className="self-start text-xs font-semibold text-[#0B5F4D]">Completed</span>
                              )}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {activeTab === 'work' && (
                  <>
                    <div className="flex flex-wrap justify-between items-center gap-3">
                      <p className="m-0 text-sm text-[#565B66]">
                        Show students what you build. Add projects, case studies, and demo links.
                      </p>
                      {!isPreviewView && (
                        <button
                          type="button"
                          onClick={() => setAddWorkOpen(true)}
                          className="h-11 px-5 rounded-[10px] border-0 bg-[#FF5A36] text-[#12141A] text-sm font-semibold inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" /> Add work
                        </button>
                      )}
                    </div>

                    {(user?.projects || []).length === 0 ? (
                      <div className="bg-white border border-[#E3E1D8] rounded-2xl p-8 text-center text-sm text-[#565B66]">
                        No work items added yet. Click &ldquo;Add work&rdquo; to showcase your projects to students.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(user?.projects || []).map((proj, idx) => (
                          <article key={proj._id || idx} className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px] flex flex-col gap-3.5">
                            <div className="grid grid-cols-2 gap-2.5">
                              {isPreviewView ? (
                                <div
                                  className="w-full aspect-[4/3] rounded-xl overflow-hidden flex items-center justify-center text-[13px] font-semibold text-[#565B66]"
                                  style={{ background: WORK_TINTS[idx % WORK_TINTS.length] }}
                                >
                                  {proj.imageUrl ? (
                                    <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                                  ) : (
                                    'Work photo'
                                  )}
                                </div>
                              ) : (
                                <label
                                  className="relative w-full aspect-[4/3] rounded-xl overflow-hidden flex flex-col items-center justify-center gap-1.5 text-[13px] font-semibold text-[#565B66] cursor-pointer group"
                                  style={{ background: WORK_TINTS[idx % WORK_TINTS.length] }}
                                >
                                  {proj.imageUrl ? (
                                    <>
                                      <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                                      <span className="absolute inset-0 bg-black/55 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                        Change photo
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="w-4 h-4 text-[#565B66]" />
                                      <span>Upload photo</span>
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    className="hidden"
                                    disabled={mediaBusy}
                                    onChange={(e) => handleWorkMediaUpload(idx, 'image', e.target.files?.[0])}
                                  />
                                </label>
                              )}

                              <div className="relative w-full aspect-[4/3] bg-[#12141A] rounded-xl overflow-hidden flex flex-col items-center justify-center gap-2 text-white text-[13px] font-semibold">
                                {proj.videoUrl ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => setVideoPlayer({ title: proj.title, url: proj.videoUrl })}
                                      aria-label={`Play demo video for ${proj.title}`}
                                      className="w-full h-full flex flex-col items-center justify-center gap-2 bg-transparent border-0 text-white cursor-pointer"
                                    >
                                      <span className="w-11 h-11 rounded-full bg-[#FF5A36] flex items-center justify-center">
                                        <Play className="w-[18px] h-[18px] fill-[#12141A] text-[#12141A]" />
                                      </span>
                                      <span>Watch demo</span>
                                    </button>
                                    {!isPreviewView && (
                                      <label className="absolute top-2 right-2 px-2 py-1 rounded-md bg-black/70 text-[11px] font-semibold text-white cursor-pointer hover:bg-black">
                                        Change
                                        <input
                                          type="file"
                                          accept="video/mp4,video/webm,video/quicktime"
                                          className="hidden"
                                          disabled={mediaBusy}
                                          onChange={(e) => handleWorkMediaUpload(idx, 'video', e.target.files?.[0])}
                                        />
                                      </label>
                                    )}
                                  </>
                                ) : isPreviewView ? (
                                  <>
                                    <span className="w-11 h-11 rounded-full bg-[#FF5A36] flex items-center justify-center">
                                      <Play className="w-[18px] h-[18px] fill-[#12141A] text-[#12141A]" />
                                    </span>
                                    <span>No demo yet</span>
                                  </>
                                ) : (
                                  <label className="w-full h-full flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/5 transition-colors">
                                    <span className="w-11 h-11 rounded-full bg-[#FF5A36] flex items-center justify-center">
                                      <Upload className="w-[18px] h-[18px] text-[#12141A]" />
                                    </span>
                                    <span>{mediaBusy ? 'Uploading…' : 'Upload video'}</span>
                                    <input
                                      type="file"
                                      accept="video/mp4,video/webm,video/quicktime"
                                      className="hidden"
                                      disabled={mediaBusy}
                                      onChange={(e) => handleWorkMediaUpload(idx, 'video', e.target.files?.[0])}
                                    />
                                  </label>
                                )}
                              </div>
                            </div>
                            <div>
                              <h3 className="m-0 text-[17px] font-semibold text-[#12141A]">{proj.title}</h3>
                              <div className="text-xs text-[#565B66] mt-0.5">
                                {user?.currentCompany || 'Project'} · {proj.createdAt ? new Date(proj.createdAt).getFullYear() : '2025'}
                              </div>
                            </div>
                            <p className="m-0 text-sm leading-relaxed text-[#22262F]">
                              {proj.summary || 'Project showcase and technical case study.'}
                            </p>
                            {proj.tech && (
                              <div className="flex flex-wrap gap-1.5">
                                {proj.tech.split(',').map((tag) => tag.trim()).filter(Boolean).map((tag) => (
                                  <span key={tag} className="text-xs font-semibold bg-[#F4F3EE] px-2.5 py-1 rounded-full">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            {proj.link ? (
                              <a
                                href={proj.link}
                                target="_blank"
                                rel="noreferrer"
                                className="h-11 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-[13px] font-semibold flex items-center justify-center hover:bg-[#12141A] hover:text-white transition-colors"
                              >
                                Read case study
                              </a>
                            ) : (
                              <span className="h-11 rounded-[10px] border border-[#E3E1D8] bg-[#FBFAF7] text-[#565B66] text-[13px] font-semibold flex items-center justify-center">
                                Case study link not set
                              </span>
                            )}
                          </article>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {activeTab === 'certs' && (
                  <>
                    {!isPreviewView && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setAddCertOpen(true)}
                          className="h-11 px-5 rounded-[10px] border-0 bg-[#FF5A36] text-[#12141A] text-sm font-semibold"
                        >
                          Upload certificate
                        </button>
                      </div>
                    )}
                    {allCertificates.length === 0 ? (
                      <div className="bg-white border border-[#E3E1D8] rounded-2xl p-8 text-center text-sm text-[#565B66]">
                        No certificates added yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {allCertificates.map((c) => (
                          <div key={c.id} className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px] flex flex-col gap-2.5">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: c.tint }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#12141A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <circle cx="12" cy="9" r="5" />
                                  <path d="M8.5 13.5L7 21l5-3 5 3-1.5-7.5" />
                                </svg>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-[15px] font-semibold truncate">{c.title}</div>
                                <div className="text-xs text-[#565B66] mt-0.5">{c.issuer} · {c.date}</div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-2 mt-auto pt-1">
                              <span
                                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                                style={{
                                  background: c.verified ? '#DDF3EC' : '#F4F3EE',
                                  color: c.verified ? '#0B5F4D' : '#3A3F4A',
                                }}
                              >
                                {c.verified ? 'Verified by JUSTSKILL' : 'Uploaded by you'}
                              </span>
                              {c.verifyUrl && (
                                <Link
                                  to={c.verifyUrl}
                                  className="h-10 px-3.5 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-[13px] font-semibold flex items-center"
                                >
                                  View certificate
                                </Link>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {activeTab === 'honours' && (
                  <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
                    <h2 className="m-0 mb-4 font-heading text-lg font-bold text-[#12141A]">Honours and achievements</h2>
                    {honoursList.length === 0 ? (
                      <p className="text-sm text-[#565B66]">Add your honours and achievements in Edit profile.</p>
                    ) : (
                      <div className="flex flex-col gap-3">
                        {honoursList.map((h) => (
                          <div key={h.id} className="flex gap-4 items-start border border-[#E3E1D8] rounded-[14px] p-4 bg-[#FBFAF7]">
                            <div className="min-w-[56px] font-heading text-lg font-bold text-[#12141A]">{h.year}</div>
                            <div className="flex-1 min-w-0">
                              <div className="text-[15px] font-semibold">{h.title}</div>
                              <div className="text-[13px] leading-relaxed text-[#565B66] mt-0.5">{h.note}</div>
                            </div>
                            <span
                              className="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
                              style={{ background: h.bg, color: h.color }}
                            >
                              {h.kind}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )}
              </div>

              {/* RIGHT SIDEBAR */}
              <aside className="flex-[1_1_300px] max-w-[380px] min-w-[280px] flex flex-col gap-4">
                <section className="bg-[#12141A] text-white rounded-2xl p-[22px] flex items-center gap-4">
                  <svg width="76" height="76" viewBox="0 0 84 84" role="img" aria-label={`Skill score ${skillScore} out of 100`} className="shrink-0">
                    <circle cx="42" cy="42" r="34" fill="none" stroke="#3A3F4A" strokeWidth="9" />
                    <circle
                      cx="42"
                      cy="42"
                      r="34"
                      fill="none"
                      stroke="#FF5A36"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      transform="rotate(-90 42 42)"
                    />
                    <text x="42" y="50" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="24" fill="#fff">
                      {skillScore}
                    </text>
                  </svg>
                  <div>
                    <div className="font-heading text-[17px] font-bold text-white">Skill Score</div>
                    <button
                      type="button"
                      onClick={() => setScoreModalOpen(true)}
                      className="mt-1.5 text-[13px] font-semibold text-[#FFB4A0] bg-transparent border-0 p-0 hover:underline"
                    >
                      Open score details
                    </button>
                  </div>
                </section>

                <section className="bg-white border border-[#E3E1D8] rounded-2xl p-[22px]">
                  <h2 className="m-0 mb-3 font-heading text-base font-bold text-[#12141A]">What I offer students</h2>
                  <div className="flex flex-col gap-1">
                    {[
                      { key: 'openToMentoring', label: 'Open to mentoring', value: Boolean(user?.openToMentoring) },
                      { key: 'canRefer', label: 'Can refer students', value: Boolean(user?.canRefer) },
                      { key: 'mockInterviews', label: 'Mock interviews', value: Boolean(user?.mockInterviews) },
                    ].map((offer) => (
                      <div key={offer.key} className="flex items-center justify-between gap-3 min-h-[52px]">
                        <span className="text-sm font-medium">{offer.label}</span>
                        {isPreviewView ? (
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${offer.value ? 'bg-[#DDF3EC] text-[#0B5F4D]' : 'bg-[#F4F3EE] text-[#565B66]'}`}>
                            {offer.value ? 'Available' : 'Unavailable'}
                          </span>
                        ) : (
                          <ToggleSwitch
                            checked={offer.value}
                            disabled={saving}
                            label={offer.label}
                            onChange={() => patchProfile({ [offer.key]: !offer.value })}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {!isPreviewView && (
                  <>
                    <section className="bg-white border border-[#E3E1D8] rounded-2xl p-[22px]">
                      <div className="flex justify-between items-baseline">
                        <h2 className="m-0 font-heading text-base font-bold text-[#12141A]">Profile completeness</h2>
                        <span className="text-[13px] font-bold text-[#B93A1C]">{completenessItems.pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E3E1D8] overflow-hidden my-3 mb-3.5">
                        <div className="h-full bg-[#FF5A36] rounded-full transition-all" style={{ width: `${completenessItems.pct}%` }} />
                      </div>
                      <div className="flex flex-col gap-2.5 text-sm">
                        {completenessItems.items.map((it) => (
                          <div key={it.label} className={`flex gap-2.5 items-center ${it.done ? 'text-[#12141A]' : 'text-[#565B66]'}`}>
                            {it.done ? (
                              <span className="w-5 h-5 rounded-full bg-[#0E7C66] flex items-center justify-center shrink-0">
                                <Check className="w-3 h-3 text-white stroke-[3]" />
                              </span>
                            ) : (
                              <span className="w-5 h-5 rounded-full border-2 border-[#C9C6BA] shrink-0" />
                            )}
                            <span>{it.label}</span>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="bg-white border border-[#E3E1D8] rounded-2xl p-[22px]">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[15px] font-semibold">Visible to students</div>
                          <div className="text-[13px] leading-relaxed text-[#565B66] mt-0.5">
                            {user?.visibleToStudents !== false
                              ? 'Students of your institute can see this profile.'
                              : 'Your profile is hidden from students.'}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={user?.visibleToStudents !== false}
                          disabled={saving}
                          label="Visible to students"
                          onChange={() => patchProfile({ visibleToStudents: user?.visibleToStudents === false })}
                        />
                      </div>
                    </section>
                  </>
                )}
              </aside>
            </div>
          </>
        )}
      </div>

      {/* EDIT PROFILE MODAL */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3E1D8] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-xl font-bold text-[#12141A] m-0">Edit alumni profile</h2>
              <button type="button" onClick={() => setEditOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F3EE]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { name: 'name', label: 'Full name' },
                { name: 'currentRole', label: 'Current role' },
                { name: 'currentCompany', label: 'Company' },
                { name: 'department', label: 'Department' },
                { name: 'degree', label: 'Degree' },
                { name: 'batch', label: 'Batch (e.g. 2015-2019)' },
                { name: 'institute', label: 'Institute' },
                { name: 'location', label: 'Location' },
                { name: 'yearsExperience', label: 'Years of experience', type: 'number' },
                { name: 'resumeUrl', label: 'Resume URL' },
                { name: 'linkedin', label: 'LinkedIn URL' },
                { name: 'portfolioUrl', label: 'Portfolio URL' },
              ].map((f) => (
                <div key={f.name}>
                  <label className="block text-xs font-semibold text-[#565B66] mb-1">{f.label}</label>
                  <input
                    type={f.type || 'text'}
                    value={editForm[f.name]}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                    className="w-full h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#565B66] mb-1">Skills (comma separated)</label>
                <input
                  type="text"
                  value={editForm.skills}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, skills: e.target.value }))}
                  className="w-full h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#565B66] mb-1">About</label>
                <textarea
                  rows={3}
                  value={editForm.summary}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, summary: e.target.value }))}
                  className="w-full rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] p-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#565B66] mb-1">Honours &amp; achievements (one per line)</label>
                <textarea
                  rows={3}
                  value={editForm.achievements}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, achievements: e.target.value }))}
                  className="w-full rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] p-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setEditOpen(false)} className="h-11 px-5 rounded-[10px] border border-[#12141A] bg-white text-sm font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="h-11 px-5 rounded-[10px] bg-[#FF5A36] text-[#12141A] text-sm font-semibold">
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD WORK MODAL */}
      {addWorkOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3E1D8] rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-lg font-bold text-[#12141A] m-0">Add work item</h2>
              <button type="button" onClick={() => setAddWorkOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F3EE]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddWork} className="flex flex-col gap-3">
              <input
                required
                placeholder="Project or case study title"
                value={workDraft.title}
                onChange={(e) => setWorkDraft((p) => ({ ...p, title: e.target.value }))}
                className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
              />
              <input
                placeholder="Tags (e.g. Embedded C, RTOS)"
                value={workDraft.tech}
                onChange={(e) => setWorkDraft((p) => ({ ...p, tech: e.target.value }))}
                className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
              />
              <input
                placeholder="Case study or demo URL (https://...)"
                value={workDraft.link}
                onChange={(e) => setWorkDraft((p) => ({ ...p, link: e.target.value }))}
                className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Short summary of what you built"
                value={workDraft.summary}
                onChange={(e) => setWorkDraft((p) => ({ ...p, summary: e.target.value }))}
                className="rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] p-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <label className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-xs font-semibold text-[#12141A] flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#F4F3EE]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{workDraft.imageUrl ? 'Photo ready ✓' : 'Upload photo'}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" disabled={mediaBusy} onChange={(e) => handleDraftMediaUpload('image', e.target.files?.[0])} />
                </label>
                <label className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-xs font-semibold text-[#12141A] flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#F4F3EE]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{workDraft.videoUrl ? 'Video ready ✓' : 'Upload video'}</span>
                  <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" disabled={mediaBusy} onChange={(e) => handleDraftMediaUpload('video', e.target.files?.[0])} />
                </label>
              </div>
              <input
                placeholder="Or paste demo video URL (YouTube / MP4)"
                value={workDraft.videoUrl.startsWith('data:') ? '' : workDraft.videoUrl}
                onChange={(e) => setWorkDraft((p) => ({ ...p, videoUrl: e.target.value }))}
                className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
              />
              <button type="submit" disabled={saving || mediaBusy} className="h-11 rounded-[10px] bg-[#FF5A36] text-[#12141A] text-sm font-semibold">
                {saving ? 'Saving…' : mediaBusy ? 'Uploading media…' : 'Save work item'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD CERTIFICATE MODAL */}
      {addCertOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3E1D8] rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-lg font-bold text-[#12141A] m-0">Add certificate</h2>
              <button type="button" onClick={() => setAddCertOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F3EE]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddCertificate} className="flex flex-col gap-3">
              <input
                required
                placeholder="Certificate title (e.g. AWS Solutions Architect)"
                value={certDraft}
                onChange={(e) => setCertDraft(e.target.value)}
                className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
              />
              <button type="submit" disabled={saving} className="h-11 rounded-[10px] bg-[#FF5A36] text-[#12141A] text-sm font-semibold">
                {saving ? 'Saving…' : 'Add certificate'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SKILL SCORE MODAL */}
      {scoreModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3E1D8] rounded-2xl max-w-md w-full p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#12141A] m-0">Skill Score details</h2>
              <button type="button" onClick={() => setScoreModalOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F3EE]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#565B66] m-0">
              Your current JUSTSKILL Score is <strong className="text-[#12141A]">{skillScore} / 100</strong>. It reflects your verified profile, resume, skills, and connected platforms.
            </p>
            <Link to="/skills" className="h-11 rounded-[10px] bg-[#12141A] text-white text-sm font-semibold flex items-center justify-center">
              Open Skill Assessments
            </Link>
          </div>
        </div>
      )}

      {/* MESSAGE MODAL */}
      {messageTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3E1D8] rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-heading text-lg font-bold text-[#12141A] m-0">Message {messageTarget.name}</h2>
              <button type="button" onClick={() => setMessageTarget(null)} className="p-1.5 rounded-lg hover:bg-[#F4F3EE]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={sendNetworkMessage} className="flex flex-col gap-3">
              <textarea
                required
                rows={4}
                placeholder="Write a message..."
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                className="rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] p-3 text-sm"
              />
              <button type="submit" disabled={saving} className="h-11 rounded-[10px] bg-[#FF5A36] text-[#12141A] text-sm font-semibold">
                {saving ? 'Sending…' : 'Send message'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* VIDEO PLAYER MODAL */}
      {videoPlayer && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setVideoPlayer(null) }}>
          <div className="bg-white border border-[#E3E1D8] rounded-2xl max-w-2xl w-full p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#12141A] m-0">{videoPlayer.title} — Demo</h2>
              <button type="button" onClick={() => setVideoPlayer(null)} className="p-1.5 rounded-lg hover:bg-[#F4F3EE]">
                <X className="w-5 h-5" />
              </button>
            </div>
            {getYoutubeEmbedUrl(videoPlayer.url) ? (
              <iframe
                src={getYoutubeEmbedUrl(videoPlayer.url)}
                title={videoPlayer.title}
                className="w-full aspect-video rounded-xl border-0"
                allowFullScreen
              />
            ) : (
              <video src={videoPlayer.url} controls autoPlay className="w-full max-h-[70vh] rounded-xl bg-black" />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
