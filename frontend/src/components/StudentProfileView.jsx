import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Play, Plus, Upload, X } from 'lucide-react'
import { getYoutubeEmbedUrl, uploadProjectMedia } from '../utils/mediaUpload'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const WORKFLOW_KIND_STYLE = {
  Learning: { bg: '#E6E9FF', color: '#2A3380' },
  Project: { bg: '#FFE9E2', color: '#8A2A12' },
  Badge: { bg: '#DDF3EC', color: '#0B5F4D' },
  Job: { bg: '#FFF1CC', color: '#6B3A00' },
}

const HONOUR_STYLE = {
  Award: { bg: '#FFF1CC', color: '#6B3A00' },
  Hackathon: { bg: '#E6E9FF', color: '#2A3380' },
  Talk: { bg: '#E6E9FF', color: '#2A3380' },
  Platform: { bg: '#FFE9E2', color: '#8A2A12' },
  Academic: { bg: '#F4F3EE', color: '#3A3F4A' },
}

const PROJECT_TINTS = ['#E6E9FF', '#FFE9E2', '#DDF3EC', '#FFF1CC']

function initials(name) {
  return String(name || 'ST')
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

export default function StudentProfileView({
  user,
  setUser,
  certificates = [],
  applications = [],
  scoreTotal = 0,
  portalBase = '/portal/student',
}) {
  const token = localStorage.getItem('justskill_auth_token')
  const [activeTab, setActiveTab] = useState('overview')
  const [certFilter, setCertFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  // Modals
  const [editOpen, setEditOpen] = useState(false)
  const [addProjectOpen, setAddProjectOpen] = useState(false)
  const [addCertOpen, setAddCertOpen] = useState(false)
  const [videoPlayer, setVideoPlayer] = useState(null)
  const [mediaBusy, setMediaBusy] = useState(false)

  const [editForm, setEditForm] = useState({
    name: '',
    institute: '',
    department: '',
    batch: '',
    degree: '',
    currentSemester: '',
    phone: '',
    location: '',
    careerStatus: 'student',
    skills: '',
    summary: '',
    achievements: '',
    github: '',
    linkedin: '',
    portfolioUrl: '',
  })
  const [projectDraft, setProjectDraft] = useState({ title: '', tech: '', link: '', imageUrl: '', videoUrl: '', summary: '' })
  const [certDraft, setCertDraft] = useState('')
  const [workflowStages, setWorkflowStages] = useState({})

  useEffect(() => {
    setEditForm({
      name: user?.name || '',
      institute: user?.institute || '',
      department: user?.department || user?.education || '',
      batch: user?.batch || '',
      degree: user?.degree || '',
      currentSemester: user?.currentSemester || '',
      phone: user?.phone || '',
      location: user?.location || '',
      careerStatus: user?.careerStatus || 'student',
      skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
      summary: user?.summary || user?.bio || '',
      achievements: Array.isArray(user?.achievements) ? user.achievements.join('\n') : '',
      github: user?.github || '',
      linkedin: user?.linkedin || '',
      portfolioUrl: user?.portfolioUrl || '',
    })
  }, [user])

  const patchProfile = async (payload, successMsg) => {
    if (!token || saving) return false
    setSaving(true)
    setNotice('')
    try {
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not update profile.')
      setUser(data.user)
      if (successMsg) setNotice(successMsg)
      return true
    } catch (err) {
      setNotice(err.message)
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
        institute: editForm.institute,
        department: editForm.department,
        batch: editForm.batch,
        degree: editForm.degree,
        currentSemester: editForm.currentSemester,
        phone: editForm.phone,
        location: editForm.location,
        careerStatus: editForm.careerStatus,
        skills: editForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
        summary: editForm.summary,
        achievements: editForm.achievements.split('\n').map((a) => a.trim()).filter(Boolean),
        github: editForm.github,
        linkedin: editForm.linkedin,
        portfolioUrl: editForm.portfolioUrl,
      },
      'Profile updated.'
    )
    if (ok) setEditOpen(false)
  }

  const handleAddProject = async (e) => {
    e.preventDefault()
    if (!projectDraft.title.trim()) return
    const nextProjects = [{ ...projectDraft, createdAt: new Date().toISOString() }, ...(user?.projects || [])]
    const ok = await patchProfile({ projects: nextProjects }, 'Project added to your profile.')
    if (ok) {
      setProjectDraft({ title: '', tech: '', link: '', imageUrl: '', videoUrl: '', summary: '' })
      setAddProjectOpen(false)
    }
  }

  const handleProjectMediaUpload = async (projectIdx, kind, file) => {
    if (!file || mediaBusy) return
    setMediaBusy(true)
    setNotice('')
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
      setNotice(err.message)
    } finally {
      setMediaBusy(false)
    }
  }

  const handleDraftMediaUpload = async (kind, file) => {
    if (!file || mediaBusy) return
    setMediaBusy(true)
    setNotice('')
    try {
      const url = await uploadProjectMedia(file, token, kind)
      setProjectDraft((p) => ({ ...p, [kind === 'video' ? 'videoUrl' : 'imageUrl']: url }))
    } catch (err) {
      setNotice(err.message)
    } finally {
      setMediaBusy(false)
    }
  }

  const handleAddCertificate = async (e) => {
    e.preventDefault()
    if (!certDraft.trim()) return
    const nextCerts = [certDraft.trim(), ...(user?.certifications || [])]
    const ok = await patchProfile({ certifications: nextCerts }, 'Certificate uploaded to your profile.')
    if (ok) {
      setCertDraft('')
      setAddCertOpen(false)
    }
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 300 * 1024) {
      setNotice('Profile photo must be 300 KB or smaller.')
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
    try {
      await navigator.clipboard.writeText(window.location.href)
      setNotice('Profile link copied to clipboard.')
    } catch {
      setNotice('Copy the URL from your browser bar to share your profile.')
    }
  }

  const skillScore = Number(scoreTotal || user?.aiVisibilityScore || 0)
  const ringCircumference = 213.6
  const ringOffset = Math.max(0, ringCircumference - (ringCircumference * Math.min(100, Math.max(0, skillScore))) / 100)

  const allCertificates = useMemo(() => {
    const verified = certificates.map((c) => ({
      id: c.certificateId || c.id || c._id,
      title: c.programName,
      issuer: c.organization || 'JUSTSKILL',
      date: c.completionDate ? new Date(c.completionDate).getFullYear() : '2026',
      verified: true,
      tint: '#DDF3EC',
      verifyUrl: c.certificateId ? `/verify/${c.certificateId}` : '',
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
    return [...verified, ...uploaded]
  }, [certificates, user?.certifications])

  const filteredCertificates = useMemo(() => {
    if (certFilter === 'verified') return allCertificates.filter((c) => c.verified)
    if (certFilter === 'uploaded') return allCertificates.filter((c) => !c.verified)
    return allCertificates
  }, [allCertificates, certFilter])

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
        year: user?.batch ? user.batch.split('-').pop() : '2026',
        title: item,
        note: user?.institute || 'Verified student achievement',
        kind,
        ...HONOUR_STYLE[kind],
      }
    })
  }, [user?.achievements, user?.batch, user?.institute])

  const workflowItems = useMemo(() => {
    const items = []
    ;(user?.projects || []).forEach((p, idx) => {
      items.push({ id: `proj-${p._id || idx}`, title: p.title, kind: 'Project', defaultStage: 1 })
    })
    ;(applications || []).forEach((a, idx) => {
      items.push({
        id: `app-${a._id || idx}`,
        title: `Apply: ${a.opportunity?.title || a.roleTitle || 'Opportunity'}`,
        kind: 'Job',
        defaultStage: a.status === 'Shortlisted' || a.status === 'Selected' ? 3 : 2,
      })
    })
    ;(user?.skillTests || []).forEach((t, idx) => {
      items.push({
        id: `test-${t._id || idx}`,
        title: `${t.skill} verification badge`,
        kind: 'Badge',
        defaultStage: t.status === 'verified' ? 3 : 2,
      })
    })
    if (items.length === 0) {
      items.push(
        { id: 'def-1', title: 'Complete your coding profile links', kind: 'Learning', defaultStage: 0 },
        { id: 'def-2', title: 'Add your first portfolio project', kind: 'Project', defaultStage: 1 }
      )
    }
    return items.map((it) => ({ ...it, stage: workflowStages[it.id] ?? it.defaultStage }))
  }, [user?.projects, user?.skillTests, applications, workflowStages])

  const workflowColumns = useMemo(() => {
    const colNames = ['Learning', 'Building', 'In review', 'Done']
    const moveLabels = ['Start building', 'Send for review', 'Mark done', '']
    return colNames.map((name, ci) => {
      const items = workflowItems
        .filter((d) => d.stage === ci)
        .map((d) => ({
          ...d,
          bg: (WORKFLOW_KIND_STYLE[d.kind] || WORKFLOW_KIND_STYLE.Learning).bg,
          color: (WORKFLOW_KIND_STYLE[d.kind] || WORKFLOW_KIND_STYLE.Learning).color,
          canMove: ci < 3,
          done: ci === 3,
          moveLabel: moveLabels[ci],
          move: () => setWorkflowStages((prev) => ({ ...prev, [d.id]: Math.min(3, (prev[d.id] ?? d.defaultStage) + 1) })),
        }))
      return { name, count: items.length, items }
    })
  }, [workflowItems])

  const completenessItems = useMemo(() => {
    const hasAboutEdu = Boolean((user?.summary || user?.bio) && (user?.degree || user?.education) && user?.institute)
    const hasResume = Boolean(user?.resumeUrl || user?.resumeFileName)
    const platforms = user?.codingPlatforms || {}
    const hasCoding = ['leetcode', 'geeksforgeeks', 'codeforces', 'codechef', 'hackerrank', 'github'].some((k) => platforms[k]?.connected)
    const hasProject = (user?.projects || []).length > 0
    const hasCert = allCertificates.length > 0
    const list = [
      { label: 'About and education', done: hasAboutEdu },
      { label: 'Resume attached', done: hasResume },
      { label: 'Coding accounts linked', done: hasCoding },
      { label: 'Add at least one project', done: hasProject },
      { label: 'Upload a certificate', done: hasCert },
    ]
    const doneCount = list.filter((i) => i.done).length
    return { pct: Math.round((doneCount / list.length) * 100), list }
  }, [user, allCertificates.length])

  const lookingForLabel =
    user?.careerStatus === 'seeking'
      ? 'Open to internships & roles'
      : user?.careerStatus === 'placed'
      ? 'Placed'
      : user?.careerStatus === 'working'
      ? 'Working'
      : 'Internship, research project'

  const subtitleParts = [
    [user?.degree, user?.department].filter(Boolean).join(' ') || user?.education || 'Student',
    user?.institute,
    lookingForLabel,
  ].filter(Boolean)

  return (
    <div className="flex flex-col gap-5 text-[#12141A]">
      {notice && (
        <div className="rounded-2xl border border-[#ccebd9] bg-[#DDF3EC] px-4 py-3 text-sm font-medium text-[#0B5F4D] flex items-center justify-between gap-3">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="text-[#0B5F4D] hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* HERO PROFILE BANNER */}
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
          <label className="relative w-[112px] h-[112px] rounded-full bg-[#FFE9E2] border-[5px] border-white flex items-center justify-center text-[13px] font-semibold text-[#565B66] text-center shrink-0 overflow-hidden cursor-pointer group">
            {user?.profilePhoto ? (
              <img src={user.profilePhoto} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span>{initials(user?.name)}</span>
            )}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handlePhotoUpload} />
            <span className="absolute inset-0 bg-black/55 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              Change photo
            </span>
          </label>

          <div className="flex-1 min-w-[260px] pt-[60px]">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="m-0 font-heading text-[30px] font-bold tracking-tight text-[#12141A]">
                {user?.name || 'Student Profile'}
              </h1>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#DDF3EC] text-[#0B5F4D] px-3 py-1.5 rounded-full">
                <Check className="w-3 h-3 stroke-[3]" />
                {user?.institute ? 'Institute verified' : 'Student account'}
              </span>
            </div>
            <p className="mt-1.5 text-[15px] text-[#565B66]">{subtitleParts.join(' · ')}</p>
          </div>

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
              to={`${portalBase}/resume`}
              className="flex items-center h-11 px-5 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-sm font-semibold hover:bg-[#F4F3EE]"
            >
              Resume
            </Link>
          </div>
        </div>
      </section>

      {/* 4 KPI CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px]">
          <div className="text-[13px] text-[#565B66]">Skill Score</div>
          <div className="font-heading text-[30px] font-bold text-[#12141A] mt-1">{skillScore}</div>
        </div>
        <div className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px]">
          <div className="text-[13px] text-[#565B66]">Projects</div>
          <div className="font-heading text-[30px] font-bold text-[#12141A] mt-1">{(user?.projects || []).length}</div>
        </div>
        <div className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px]">
          <div className="text-[13px] text-[#565B66]">Certificates</div>
          <div className="font-heading text-[30px] font-bold text-[#12141A] mt-1">{allCertificates.length}</div>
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
          { id: 'workflow', label: 'Workflow' },
          { id: 'projects', label: 'Projects' },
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
        <div className="flex-[999_1_560px] min-w-0 flex flex-col gap-4">
          {activeTab === 'overview' && (
            <>
              <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
                <h2 className="m-0 mb-2.5 font-heading text-lg font-bold text-[#12141A]">About</h2>
                <p className="m-0 text-[15px] leading-relaxed text-[#22262F]">
                  {user?.summary || user?.bio || 'Click Edit profile to add a short summary of what you build and what roles you are open to.'}
                </p>
              </section>

              <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
                <h2 className="m-0 mb-4 font-heading text-lg font-bold text-[#12141A]">Personal information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { label: 'Full name', value: user?.name || '—' },
                    { label: 'Institute', value: user?.institute || '—' },
                    { label: 'Department', value: user?.department || user?.education || '—' },
                    { label: 'Batch', value: [user?.batch, user?.currentSemester].filter(Boolean).join(', ') || '—' },
                    { label: 'Institute email', value: user?.email || '—' },
                    { label: 'Phone', value: user?.phone || '—' },
                    { label: 'Location', value: user?.location || '—' },
                    { label: 'Looking for', value: lookingForLabel },
                  ].map((item) => (
                    <div key={item.label} className="bg-[#F4F3EE] rounded-xl p-3.5">
                      <div className="text-xs text-[#565B66]">{item.label}</div>
                      <div className="text-sm font-semibold mt-0.5 break-words">{item.value}</div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
                <h2 className="m-0 mb-4 font-heading text-lg font-bold text-[#12141A]">Skills</h2>
                {(user?.skills || []).length === 0 ? (
                  <p className="text-sm text-[#565B66] m-0">Add skills in Edit profile to display your skill levels.</p>
                ) : (
                  <div className="flex flex-col gap-4">
                    {(user?.skills || []).map((skill, idx) => {
                      const pct = Math.max(45, 92 - idx * 8)
                      const level = pct >= 80 ? 'Advanced' : pct >= 65 ? 'Intermediate' : 'Learning'
                      const color = level === 'Learning' ? '#0E7C66' : level === 'Intermediate' ? '#12141A' : '#FF5A36'
                      return (
                        <div key={skill}>
                          <div className="flex justify-between text-sm mb-1.5">
                            <span className="font-semibold">{skill}</span>
                            <span className="text-[#565B66]">{level}</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#E3E1D8] overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
                <h2 className="m-0 mb-[18px] font-heading text-lg font-bold text-[#12141A]">Education</h2>
                <div className="flex flex-col gap-[18px]">
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center shrink-0">
                      <span className="w-3.5 h-3.5 rounded-full bg-[#FF5A36] mt-1" />
                      <span className="w-0.5 flex-1 bg-[#E3E1D8] mt-1" />
                    </div>
                    <div>
                      <div className="text-[15px] font-semibold">
                        {[user?.degree || 'Degree', user?.department || user?.education].filter(Boolean).join(', ')}
                      </div>
                      <div className="text-[13px] text-[#565B66] mt-0.5">
                        {[user?.institute || 'Add institute', user?.batch].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === 'workflow' && (
            <section className="bg-white border border-[#E3E1D8] rounded-2xl p-6">
              <h2 className="m-0 mb-1 font-heading text-lg font-bold text-[#12141A]">My workflow</h2>
              <p className="m-0 mb-[18px] text-sm leading-relaxed text-[#565B66]">
                Everything you are learning, building and applying for, in one board. Move a card forward when you finish a step.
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

          {activeTab === 'projects' && (
            <>
              <div className="flex flex-wrap justify-between items-center gap-3">
                <p className="m-0 text-sm text-[#565B66]">
                  Showcase your projects with code links and demos so recruiters can review your work.
                </p>
                <button
                  type="button"
                  onClick={() => setAddProjectOpen(true)}
                  className="h-11 px-5 rounded-[10px] border-0 bg-[#FF5A36] text-[#12141A] text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add project
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(user?.projects || []).map((proj, idx) => (
                  <article key={proj._id || idx} className="bg-white border border-[#E3E1D8] rounded-2xl p-[18px] flex flex-col gap-3.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <label
                        className="relative w-full aspect-[4/3] rounded-xl overflow-hidden flex flex-col items-center justify-center gap-1.5 text-[13px] font-semibold text-[#565B66] cursor-pointer group"
                        style={{ background: PROJECT_TINTS[idx % PROJECT_TINTS.length] }}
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
                          onChange={(e) => handleProjectMediaUpload(idx, 'image', e.target.files?.[0])}
                        />
                      </label>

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
                            <label className="absolute top-2 right-2 px-2 py-1 rounded-md bg-black/70 text-[11px] font-semibold text-white cursor-pointer hover:bg-black">
                              Change
                              <input
                                type="file"
                                accept="video/mp4,video/webm,video/quicktime"
                                className="hidden"
                                disabled={mediaBusy}
                                onChange={(e) => handleProjectMediaUpload(idx, 'video', e.target.files?.[0])}
                              />
                            </label>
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
                              onChange={(e) => handleProjectMediaUpload(idx, 'video', e.target.files?.[0])}
                            />
                          </label>
                        )}
                      </div>
                    </div>
                    <div>
                      <h3 className="m-0 text-[17px] font-semibold text-[#12141A]">{proj.title}</h3>
                      <div className="text-xs text-[#565B66] mt-0.5">
                        Student project · {proj.createdAt ? new Date(proj.createdAt).getFullYear() : '2026'}
                      </div>
                    </div>
                    <p className="m-0 text-sm leading-relaxed text-[#22262F]">
                      {proj.summary || 'Project showcase and write-up.'}
                    </p>
                    {proj.tech && (
                      <div className="flex flex-wrap gap-1.5">
                        {proj.tech.split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
                          <span key={tag} className="text-xs font-semibold bg-[#F4F3EE] px-2.5 py-1 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 mt-auto">
                      {proj.link ? (
                        <a
                          href={proj.link}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 h-11 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-[13px] font-semibold flex items-center justify-center hover:bg-[#12141A] hover:text-white transition-colors"
                        >
                          View code / live
                        </a>
                      ) : (
                        <span className="flex-1 h-11 rounded-[10px] border border-[#E3E1D8] bg-[#FBFAF7] text-[#565B66] text-[13px] font-semibold flex items-center justify-center">
                          No link attached
                        </span>
                      )}
                    </div>
                  </article>
                ))}

                <div className="border-2 border-dashed border-[#C9C6BA] rounded-2xl p-7 flex flex-col items-center justify-center text-center gap-2.5 min-h-[280px]">
                  <div className="text-base font-semibold">Add another project</div>
                  <div className="text-[13px] leading-relaxed text-[#565B66] max-w-[240px]">
                    Upload a project link and short write-up. Projects with demos get opened more by recruiters.
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddProjectOpen(true)}
                    className="h-11 px-5 rounded-[10px] border border-[#12141A] bg-white text-[#12141A] text-sm font-semibold"
                  >
                    Upload project
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'certs' && (
            <>
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex gap-2 flex-wrap">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'verified', label: 'Verified by JUSTSKILL' },
                    { id: 'uploaded', label: 'Uploaded by you' },
                  ].map((f) => {
                    const on = certFilter === f.id
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setCertFilter(f.id)}
                        aria-pressed={on}
                        className={`h-11 px-4 rounded-full border border-[#12141A] text-sm font-semibold ${
                          on ? 'bg-[#12141A] text-white' : 'bg-white text-[#12141A]'
                        }`}
                      >
                        {f.label}
                      </button>
                    )
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setAddCertOpen(true)}
                  className="h-11 px-5 rounded-[10px] border-0 bg-[#FF5A36] text-[#12141A] text-sm font-semibold"
                >
                  Upload certificate
                </button>
              </div>

              {filteredCertificates.length === 0 ? (
                <div className="bg-white border border-[#E3E1D8] rounded-2xl p-8 text-center text-sm text-[#565B66]">
                  No certificates in this category yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {filteredCertificates.map((c) => (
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
                <p className="text-sm text-[#565B66] m-0">Add your honours and achievements in Edit profile.</p>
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
              <Link to={`${portalBase}/skills`} className="inline-block mt-1.5 text-[13px] font-semibold text-[#FFB4A0] hover:underline">
                Open score details
              </Link>
            </div>
          </section>

          <section className="bg-white border border-[#E3E1D8] rounded-2xl p-[22px]">
            <div className="flex justify-between items-baseline">
              <h2 className="m-0 font-heading text-base font-bold text-[#12141A]">Profile completeness</h2>
              <span className="text-[13px] font-bold text-[#B93A1C]">{completenessItems.pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#E3E1D8] overflow-hidden my-3 mb-3.5">
              <div className="h-full bg-[#FF5A36] rounded-full transition-all" style={{ width: `${completenessItems.pct}%` }} />
            </div>
            <div className="flex flex-col gap-2.5 text-sm">
              {completenessItems.list.map((it) => (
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
            <h2 className="m-0 mb-3 font-heading text-base font-bold text-[#12141A]">Links</h2>
            <div className="flex flex-col gap-1">
              {[
                { label: 'GitHub', url: user?.github },
                { label: 'LinkedIn', url: user?.linkedin },
                { label: 'Portfolio', url: user?.portfolioUrl },
              ].map((lnk) => (
                <div key={lnk.label} className="flex justify-between items-center min-h-[44px] text-sm font-medium">
                  <span>{lnk.label}</span>
                  {lnk.url ? (
                    <a href={lnk.url} target="_blank" rel="noreferrer" className="text-[#0B5F4D] text-[13px] font-semibold hover:underline truncate max-w-[180px]">
                      Open link
                    </a>
                  ) : (
                    <button type="button" onClick={() => setEditOpen(true)} className="text-[#565B66] text-[13px] bg-transparent border-0 p-0 hover:underline">
                      Add link
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-[#E3E1D8] rounded-2xl p-[22px]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[15px] font-semibold">Visible to recruiters</div>
                <div className="text-[13px] leading-relaxed text-[#565B66] mt-0.5">
                  {user?.visibleToStudents !== false
                    ? 'Verified companies can find you by your Skill Score.'
                    : 'Your profile is hidden from recruiters.'}
                </div>
              </div>
              <ToggleSwitch
                checked={user?.visibleToStudents !== false}
                disabled={saving}
                label="Visible to recruiters"
                onChange={() => patchProfile({ visibleToStudents: user?.visibleToStudents === false })}
              />
            </div>
          </section>
        </aside>
      </div>

      {/* EDIT PROFILE MODAL */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3E1D8] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-xl font-bold text-[#12141A] m-0">Edit student profile</h2>
              <button type="button" onClick={() => setEditOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F3EE]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { name: 'name', label: 'Full name' },
                { name: 'institute', label: 'Institute' },
                { name: 'department', label: 'Department' },
                { name: 'degree', label: 'Degree (e.g. B.Tech ECE)' },
                { name: 'batch', label: 'Batch (e.g. 2023-2027)' },
                { name: 'currentSemester', label: 'Current semester' },
                { name: 'phone', label: 'Phone' },
                { name: 'location', label: 'Location' },
                { name: 'github', label: 'GitHub URL' },
                { name: 'linkedin', label: 'LinkedIn URL' },
                { name: 'portfolioUrl', label: 'Portfolio URL' },
              ].map((f) => (
                <div key={f.name}>
                  <label className="block text-xs font-semibold text-[#565B66] mb-1">{f.label}</label>
                  <input
                    type="text"
                    value={editForm[f.name]}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                    className="w-full h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-[#565B66] mb-1">Career status</label>
                <select
                  value={editForm.careerStatus}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, careerStatus: e.target.value }))}
                  className="w-full h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
                >
                  <option value="student">Student</option>
                  <option value="seeking">Seeking internships / jobs</option>
                  <option value="placed">Placed</option>
                  <option value="working">Working</option>
                </select>
              </div>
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

      {/* ADD PROJECT MODAL */}
      {addProjectOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3E1D8] rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-lg font-bold text-[#12141A] m-0">Add project</h2>
              <button type="button" onClick={() => setAddProjectOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F3EE]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddProject} className="flex flex-col gap-3">
              <input
                required
                placeholder="Project title"
                value={projectDraft.title}
                onChange={(e) => setProjectDraft((p) => ({ ...p, title: e.target.value }))}
                className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
              />
              <input
                placeholder="Tech stack (e.g. React, Node, ESP32)"
                value={projectDraft.tech}
                onChange={(e) => setProjectDraft((p) => ({ ...p, tech: e.target.value }))}
                className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
              />
              <input
                placeholder="GitHub or live demo URL (https://...)"
                value={projectDraft.link}
                onChange={(e) => setProjectDraft((p) => ({ ...p, link: e.target.value }))}
                className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Short summary of what you built"
                value={projectDraft.summary}
                onChange={(e) => setProjectDraft((p) => ({ ...p, summary: e.target.value }))}
                className="rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] p-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <label className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-xs font-semibold text-[#12141A] flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#F4F3EE]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{projectDraft.imageUrl ? 'Photo ready ✓' : 'Upload photo'}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" disabled={mediaBusy} onChange={(e) => handleDraftMediaUpload('image', e.target.files?.[0])} />
                </label>
                <label className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-xs font-semibold text-[#12141A] flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#F4F3EE]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{projectDraft.videoUrl ? 'Video ready ✓' : 'Upload video'}</span>
                  <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" disabled={mediaBusy} onChange={(e) => handleDraftMediaUpload('video', e.target.files?.[0])} />
                </label>
              </div>
              <input
                placeholder="Or paste demo video URL (YouTube / MP4)"
                value={projectDraft.videoUrl.startsWith('data:') ? '' : projectDraft.videoUrl}
                onChange={(e) => setProjectDraft((p) => ({ ...p, videoUrl: e.target.value }))}
                className="h-10 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] px-3 text-sm"
              />
              <button type="submit" disabled={saving || mediaBusy} className="h-11 rounded-[10px] bg-[#FF5A36] text-[#12141A] text-sm font-semibold">
                {saving ? 'Saving…' : mediaBusy ? 'Uploading media…' : 'Save project'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* UPLOAD CERTIFICATE MODAL */}
      {addCertOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3E1D8] rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-lg font-bold text-[#12141A] m-0">Upload certificate</h2>
              <button type="button" onClick={() => setAddCertOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F3EE]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddCertificate} className="flex flex-col gap-3">
              <input
                required
                placeholder="Certificate title (e.g. AWS Cloud Practitioner)"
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
