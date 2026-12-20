import React, { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Compass,
  Download,
  FileText,
  GraduationCap,
  Heart,
  Home as HomeIcon,
  LogOut,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Share2,
  Sparkles,
  TrendingUp,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import siteLogo from '../assets/LOGO.svg'
import { fetchCompanyOpportunities } from '../utils/opportunityApi'
import { submitOpportunityApplication } from '../utils/applicationApi'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const CODING_PLATFORMS = [
  { key: 'leetcode', code: 'LC', name: 'LeetCode', desc: 'Problems solved, contest rating', pts: 14 },
  { key: 'geeksforgeeks', code: 'GG', name: 'GeeksforGeeks', desc: 'Practice problems, courses', pts: 12 },
  { key: 'codeforces', code: 'CF', name: 'Codeforces', desc: 'Contest rating, solved problems', pts: 12 },
  { key: 'codechef', code: 'CC', name: 'CodeChef', desc: 'Contest rank, stars', pts: 10 },
  { key: 'hackerrank', code: 'HR', name: 'HackerRank', desc: 'Skill badges, certificates', pts: 8 },
  { key: 'github', code: 'GH', name: 'GitHub', desc: 'Repositories, commits', pts: 10 },
]

function initials(name) {
  return String(name || 'JS')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function ScoreRing({ value = 0, size = 72, stroke = 6, dark = false }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0))
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (clamped / 100) * circ
  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={dark ? '#2b303c' : '#eceae3'}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#f05a28"
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className={`absolute font-heading font-bold ${size >= 90 ? 'text-2xl' : 'text-lg'} ${dark ? 'text-white' : 'text-[#13161c]'}`}>
        {clamped}
      </span>
    </div>
  )
}

export default function StudentDashboard() {
  const { section = 'dashboard' } = useParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const portalBase = pathname.startsWith('/portal/faculty')
    ? '/portal/faculty'
    : pathname.startsWith('/portal/candidate')
      ? '/portal/candidate'
      : '/portal/student'
  const { user, setUser, logout } = useAuth()

  const [globalSearch, setGlobalSearch] = useState('')
  const [feedScope, setFeedScope] = useState('for_you')
  const [feedPosts, setFeedPosts] = useState([])
  const [feedLoading, setFeedLoading] = useState(true)
  const [postCategory, setPostCategory] = useState('project')
  const [postContent, setPostContent] = useState('')
  const [postAttachmentTitle, setPostAttachmentTitle] = useState('')
  const [postBusy, setPostBusy] = useState(false)

  const [instituteNetwork, setInstituteNetwork] = useState({ institute: '', accountCount: 0, members: [] })
  const [networkTab, setNetworkTab] = useState('all')
  const [networkDeptFilter, setNetworkDeptFilter] = useState('')
  const [networkBatchFilter, setNetworkBatchFilter] = useState('')
  const [selectedMember, setSelectedMember] = useState(null)
  const [memberMessage, setMemberMessage] = useState('')
  const [memberNotice, setMemberNotice] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)

  const [opportunities, setOpportunities] = useState([])
  const [applications, setApplications] = useState([])
  const [certificates, setCertificates] = useState([])
  const [applyFeedback, setApplyFeedback] = useState('')

  // Profile edit & projects
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({})
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileNotice, setProfileNotice] = useState('')
  const [projectDraft, setProjectDraft] = useState({ title: '', tech: '', link: '', summary: '' })
  const [addingProject, setAddingProject] = useState(false)

  // Skill Score & Coding platforms
  const [platformBusy, setPlatformBusy] = useState('')
  const [platformInput, setPlatformInput] = useState({ key: '', username: '' })
  const [platformError, setPlatformError] = useState('')

  // JUSTSKILL Skill Verification Test
  const [testSkillInput, setTestSkillInput] = useState('')
  const [activeSkillTest, setActiveSkillTest] = useState(null)
  const [testAnswers, setTestAnswers] = useState({})
  const [testSubmitting, setTestSubmitting] = useState(false)
  const [testFeedback, setTestFeedback] = useState('')

  // ATS Resume Builder & 24-hour Verification
  const [includeVerifiedSkills, setIncludeVerifiedSkills] = useState(true)
  const [targetJd, setTargetJd] = useState('')
  const [resumeBusy, setResumeBusy] = useState(false)
  const [resumeNotice, setResumeNotice] = useState('')
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiGenerating, setAiGenerating] = useState(false)
  const [aiResume, setAiResume] = useState(() => user?.aiResume || { status: 'none' })

  const token = localStorage.getItem('justskill_auth_token')

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      institute: user?.institute || '',
      degree: user?.degree || user?.education || '',
      location: user?.location || '',
      summary: user?.summary || user?.bio || '',
      skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
      linkedin: user?.linkedin || '',
      github: user?.github || '',
      phone: user?.phone || '',
    })
  }, [user])

  useEffect(() => {
    let active = true
    fetchCompanyOpportunities()
      .then((items) => { if (active) setOpportunities(Array.isArray(items) ? items : []) })
      .catch(() => { if (active) setOpportunities([]) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!token) return
    let active = true
    setFeedLoading(true)
    fetch(`${API_BASE_URL}/hub/feed?scope=${feedScope}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { if (active) setFeedPosts(Array.isArray(data.posts) ? data.posts : []) })
      .catch(() => { if (active) setFeedPosts([]) })
      .finally(() => { if (active) setFeedLoading(false) })
    return () => { active = false }
  }, [feedScope, token])

  useEffect(() => {
    if (!token) return
    let active = true
    fetch(`${API_BASE_URL}/network/institute`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { if (active && data.members) setInstituteNetwork(data) })
      .catch(() => {})
    fetch(`${API_BASE_URL}/certificates/mine`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { if (active && Array.isArray(data.certificates)) setCertificates(data.certificates) })
      .catch(() => {})
    fetch(`${API_BASE_URL}/applications/mine`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { if (active && Array.isArray(data.applications)) setApplications(data.applications) })
      .catch(() => {})
    fetch(`${API_BASE_URL}/resume/verification-status`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { if (active && data.aiResume) setAiResume(data.aiResume) })
      .catch(() => {})
    return () => { active = false }
  }, [token, user?.institute])

  const scoreBreakdown = useMemo(() => {
    const profilePts = user?.institute ? 14 : 7
    const resumePts = user?.resumeUrl || user?.resumeFileName ? 20 : 0
    const platforms = user?.codingPlatforms || {}
    const codingPts = CODING_PLATFORMS.reduce((sum, p) => {
      const entry = platforms[p.key]
      if (!entry?.connected) return sum
      const earned = typeof entry.pointsEarned === 'number' && entry.pointsEarned > 0 ? entry.pointsEarned : p.pts
      return sum + Math.min(p.pts, earned)
    }, 0)
    return { total: Math.min(100, profilePts + resumePts + codingPts), profilePts, resumePts, codingPts }
  }, [user])

  const verifiedPlatformSkills = useMemo(() => {
    const platforms = user?.codingPlatforms || {}
    const list = []
    if (platforms.leetcode?.connected) {
      list.push({ name: 'Data structures', source: 'LeetCode' })
      list.push({ name: 'Dynamic programming', source: 'LeetCode' })
    }
    if (platforms.github?.connected) {
      list.push({ name: 'Version control', source: 'GitHub' })
      list.push({ name: 'Project delivery', source: 'GitHub' })
    }
    if (platforms.codeforces?.connected) list.push({ name: 'Competitive programming', source: 'Codeforces' })
    if (platforms.geeksforgeeks?.connected) list.push({ name: 'Algorithms', source: 'GeeksforGeeks' })
    if (platforms.codechef?.connected) list.push({ name: 'Problem solving', source: 'CodeChef' })
    if (platforms.hackerrank?.connected) list.push({ name: 'SQL & Scripting', source: 'HackerRank' })
    return list
  }, [user?.codingPlatforms])

  const publishPost = async (e) => {
    e.preventDefault()
    if (!postContent.trim() || !token || postBusy) return
    setPostBusy(true)
    try {
      const res = await fetch(`${API_BASE_URL}/hub/feed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          content: postContent,
          category: postCategory,
          audience: feedScope,
          attachmentTitle: postAttachmentTitle,
          tags: [postCategory === 'project' ? 'Project' : postCategory === 'certificate' ? 'Verified badge' : 'Question'],
        }),
      })
      const data = await res.json()
      if (res.ok && data.post) {
        setFeedPosts((prev) => [data.post, ...prev])
        setPostContent('')
        setPostAttachmentTitle('')
      }
    } finally {
      setPostBusy(false)
    }
  }

  const toggleLike = async (postId) => {
    if (!token) return
    const res = await fetch(`${API_BASE_URL}/hub/feed/${postId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && Array.isArray(data.likes)) {
      setFeedPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, likes: data.likes } : p)))
    }
  }

  const toggleConnect = async (memberId) => {
    if (!token) return
    const res = await fetch(`${API_BASE_URL}/hub/connect/${memberId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && Array.isArray(data.connections)) {
      setUser((prev) => ({ ...prev, connections: data.connections }))
    }
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    if (!token || profileSaving) return
    setProfileSaving(true)
    setProfileNotice('')
    try {
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...profileForm,
          skills: profileForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Could not save profile.')
      setUser(data.user)
      setEditingProfile(false)
      setProfileNotice('Profile saved.')
    } catch (err) {
      setProfileNotice(err.message)
    } finally {
      setProfileSaving(false)
    }
  }

  const saveProject = async (e) => {
    e.preventDefault()
    if (!projectDraft.title.trim() || !token) return
    const next = [...(user?.projects || []), { ...projectDraft, createdAt: new Date().toISOString() }]
    const res = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ projects: next }),
    })
    const data = await res.json()
    if (res.ok && data.user) {
      setUser(data.user)
      setProjectDraft({ title: '', tech: '', link: '', summary: '' })
      setAddingProject(false)
    }
  }

  const toggleCodingPlatform = async (key, connect, username = '') => {
    if (!token || platformBusy) return
    setPlatformBusy(key)
    setPlatformError('')
    try {
      const res = await fetch(`${API_BASE_URL}/hub/coding-platform`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ platform: key, connected: connect, username }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || `Could not sync ${key}.`)
      setUser((prev) => ({
        ...prev,
        codingPlatforms: data.codingPlatforms,
        aiVisibilityScore: data.aiVisibilityScore,
      }))
      setPlatformInput({ key: '', username: '' })
    } catch (err) {
      setPlatformError(err.message)
    } finally {
      setPlatformBusy('')
    }
  }

  const generateAiResume = async (e) => {
    e.preventDefault()
    if (!aiPrompt.trim() || !token || aiGenerating) return
    setAiGenerating(true)
    setResumeNotice('')
    try {
      const res = await fetch(`${API_BASE_URL}/resume/generate-from-prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ prompt: aiPrompt }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not generate AI resume.')
      setAiResume(data.aiResume)
      setUser((prev) => ({ ...prev, aiResume: data.aiResume }))
      setResumeNotice(data.message)
    } catch (err) {
      setResumeNotice(err.message)
    } finally {
      setAiGenerating(false)
    }
  }

  const downloadVerifiedResume = async () => {
    if (!token) return
    setResumeNotice('')
    try {
      const res = await fetch(`${API_BASE_URL}/resume/download-verified-pdf`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || 'Resume is not verified yet.')
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'JUSTSKILL_Verified_Resume.pdf'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setResumeNotice(err.message)
    }
  }

  const sendVerifiedToEmailAndPhone = async () => {
    if (!token || resumeBusy) return
    setResumeBusy(true)
    setResumeNotice('')
    try {
      const res = await fetch(`${API_BASE_URL}/resume/deliver-verified`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not deliver verified resume.')
      if (data.aiResume) setAiResume(data.aiResume)
      setResumeNotice(data.message)
    } catch (err) {
      setResumeNotice(err.message)
    } finally {
      setResumeBusy(false)
    }
  }

  const startSkillTest = (skillName) => {
    const clean = String(skillName || '').trim()
    if (!clean) return
    setTestFeedback('')
    setTestAnswers({})
    setActiveSkillTest({
      skill: clean,
      questions: [
        {
          id: 'q1',
          prompt: `Which practice best demonstrates production-grade ${clean} work to recruiters?`,
          options: [
            `Documented architecture, automated tests, and measurable outcomes using ${clean}`,
            'Only listing the keyword on a resume without a project',
            'Copying boilerplate without understanding edge cases',
          ],
          correct: 0,
        },
        {
          id: 'q2',
          prompt: `When debugging a performance bottleneck in ${clean}, what should you do first?`,
          options: [
            'Rewrite the entire codebase blindly',
            'Measure and profile the hot path to isolate the root cause',
            'Disable error logging in production',
          ],
          correct: 1,
        },
        {
          id: 'q3',
          prompt: `How do you ensure maintainability when collaborating on a ${clean} module?`,
          options: [
            'Keep clear interfaces, modular functions, and version-controlled reviews',
            'Avoid code reviews to ship faster',
            'Hardcode environment secrets in source files',
          ],
          correct: 0,
        },
        {
          id: 'q4',
          prompt: `What makes a ${clean} project stand out in a technical interview?`,
          options: [
            'Explaining trade-offs, failure handling, and real user impact',
            'Hiding limitations and skipping documentation',
            'Using as many unused libraries as possible',
          ],
          correct: 0,
        },
      ],
    })
  }

  const submitSkillTest = async (e) => {
    e.preventDefault()
    if (!activeSkillTest || !token || testSubmitting) return
    setTestSubmitting(true)
    setTestFeedback('')
    const correctAnswers = activeSkillTest.questions.reduce(
      (sum, q) => sum + (Number(testAnswers[q.id]) === q.correct ? 1 : 0),
      0
    )
    try {
      const res = await fetch(`${API_BASE_URL}/hub/skill-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          skill: activeSkillTest.skill,
          correctAnswers,
          totalQuestions: activeSkillTest.questions.length,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Could not submit skill test.')
      setUser((prev) => ({ ...prev, skillTests: data.skillTests, skills: data.skills }))
      setActiveSkillTest(null)
      setTestSkillInput('')
      setTestFeedback(data.message)
    } catch (err) {
      setTestFeedback(err.message)
    } finally {
      setTestSubmitting(false)
    }
  }

  const updateResumeRecord = async (fileName) => {
    if (!token || resumeBusy) return
    setResumeBusy(true)
    setResumeNotice('')
    try {
      const res = await fetch(`${API_BASE_URL}/hub/resume-record`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ fileName }),
      })
      const data = await res.json()
      if (res.ok) {
        setUser((prev) => ({
          ...prev,
          resumeFileName: data.resumeFileName,
          aiVisibilityScore: data.aiVisibilityScore,
        }))
        setResumeNotice(fileName ? 'Resume attached to your record.' : 'Resume removed from record.')
      }
    } finally {
      setResumeBusy(false)
    }
  }

  const sendPortalMessage = async (type = 'message') => {
    if (!selectedMember || !memberMessage.trim() || !token || sendingMessage) return
    setSendingMessage(true)
    setMemberNotice('')
    try {
      const res = await fetch(`${API_BASE_URL}/hub/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ recipientId: selectedMember.id, body: memberMessage, type }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Could not send message.')
      setMemberMessage('')
      setMemberNotice(type === 'mentoring_request' ? 'Mentoring request sent inside the portal.' : 'Message delivered inside the portal.')
    } catch (err) {
      setMemberNotice(err.message)
    } finally {
      setSendingMessage(false)
    }
  }

  const quickApply = async (opp) => {
    setApplyFeedback('')
    try {
      await submitOpportunityApplication({
        opportunityId: opp.id,
        title: opp.title,
        organization: opp.company,
        type: opp.type,
      })
      setApplyFeedback(`Applied to ${opp.title} at ${opp.company}.`)
    } catch (err) {
      setApplyFeedback(err.message || 'Could not submit application.')
    }
  }

  // Keyword matching for ATS Resume Builder (Page 8)
  const jdAnalysis = useMemo(() => {
    const resumeText = [
      ...(user?.skills || []),
      ...(includeVerifiedSkills ? verifiedPlatformSkills.map((s) => s.name) : []),
      user?.summary || '',
      ...(user?.projects || []).map((p) => `${p.title} ${p.tech} ${p.summary}`),
    ]
      .join(' ')
      .toLowerCase()
    const commonKeywords = ['Embedded C', 'Data structures', 'Algorithms', 'React', 'Node.js', 'Python', 'Git', 'MongoDB', 'RTOS', 'CI/CD', 'SQL', 'TypeScript']
    const sourceText = targetJd.trim() ? targetJd : commonKeywords.join(' ')
    const matched = commonKeywords.filter((k) => sourceText.toLowerCase().includes(k.toLowerCase()) && resumeText.includes(k.toLowerCase()))
    const missing = commonKeywords.filter((k) => sourceText.toLowerCase().includes(k.toLowerCase()) && !resumeText.includes(k.toLowerCase()))
    const readiness = Math.min(98, Math.max(55, 72 + (user?.skills?.length || 0) * 3 + (user?.projects?.length || 0) * 4 + (includeVerifiedSkills ? 8 : 0)))
    return { matched, missing, readiness }
  }, [targetJd, user, includeVerifiedSkills, verifiedPlatformSkills])

  const networkDepartments = useMemo(() => {
    const depts = new Set()
    for (const m of instituteNetwork.members || []) {
      const d = (m.department || m.education || '').trim()
      if (d) depts.add(d)
    }
    return Array.from(depts).sort()
  }, [instituteNetwork.members])

  const networkBatches = useMemo(() => {
    const batches = new Set()
    for (const m of instituteNetwork.members || []) {
      const b = (m.batch || '').trim()
      if (b) batches.add(b)
    }
    return Array.from(batches).sort((a, b) => b.localeCompare(a))
  }, [instituteNetwork.members])

  const filteredMembers = useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    return (instituteNetwork.members || []).filter((m) => {
      const roleMatch =
        networkTab === 'all' ||
        (networkTab === 'students' && m.role === 'student') ||
        (networkTab === 'alumni' && ['professional', 'freelancer', 'consultant'].includes(m.role)) ||
        (networkTab === 'faculty' && ['faculty', 'admin'].includes(m.role))
      const deptVal = (m.department || m.education || '').trim()
      const deptMatch = !networkDeptFilter || deptVal === networkDeptFilter
      const batchMatch = !networkBatchFilter || (m.batch || '').trim() === networkBatchFilter
      const searchMatch =
        !q ||
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.degree || '').toLowerCase().includes(q) ||
        deptVal.toLowerCase().includes(q) ||
        String(m.batch || '').toLowerCase().includes(q) ||
        (m.skills || []).some((s) => String(s).toLowerCase().includes(q))
      return roleMatch && deptMatch && batchMatch && searchMatch
    })
  }, [instituteNetwork.members, networkTab, networkDeptFilter, networkBatchFilter, globalSearch])

  const filteredOpportunities = useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    if (!q) return opportunities
    return opportunities.filter((o) =>
      [o.title, o.company, o.type, ...(o.skills || [])].some((v) => String(v || '').toLowerCase().includes(q))
    )
  }, [opportunities, globalSearch])

  const navTabs = [
    { id: 'dashboard', label: 'Home', href: portalBase, Icon: HomeIcon },
    { id: 'network', label: 'Network', href: `${portalBase}/network`, Icon: Users },
    { id: 'opportunities', label: 'Jobs', href: `${portalBase}/opportunities`, Icon: Briefcase },
    { id: 'skills', label: 'Skill Score', href: `${portalBase}/skills`, Icon: TrendingUp },
    { id: 'profile', label: 'Profile', href: `${portalBase}/profile`, Icon: UserRound },
  ]

  const isSubTabActive = (id) => {
    if (id === 'skills' && ['skills', 'resume', 'ats-checker'].includes(section)) return true
    return section === id
  }

  return (
    <div className="min-h-screen bg-[#f6f5f0] text-[#13161c] pb-16">
      {/* Top Portal Navigation Bar (Matches PDF Pages 1, 2, 3, 5, 7, 8) */}
      <header className="sticky top-0 z-40 border-b border-[#e6e4dd] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4 flex-1 min-w-[240px]">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <img src={siteLogo} alt="JUSTSKILL" className="h-8 w-auto rounded-lg object-contain" />
              <span className="font-heading text-sm font-bold tracking-tight text-[#13161c]">JUSTSKILL</span>
            </Link>

            <div className="relative flex-1 max-w-xs hidden sm:block">
              <Search className="w-4 h-4 text-[#8c8a82] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search students, skills, roles"
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f6f5f0] pl-9 pr-3 py-1.5 text-xs text-[#13161c] placeholder-[#8c8a82] focus:outline-none focus:border-[#13161c]"
              />
            </div>
          </div>

          <nav className="flex items-center gap-1.5 overflow-x-auto">
            {navTabs.map(({ id, label, href, Icon }) => {
              const active = isSubTabActive(id)
              return (
                <Link
                  key={id}
                  to={href}
                  onClick={() => setSelectedMember(null)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active ? 'bg-[#13161c] text-white' : 'text-[#5c5a53] hover:bg-[#f0efe9] hover:text-[#13161c]'
                  }`}
                >
                  {id === 'profile' ? (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f05a28] text-[10px] font-bold text-white">
                      {initials(user?.name)}
                    </span>
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                  <span>{label}</span>
                </Link>
              )
            })}
            <span className="hidden md:inline-flex items-center rounded-full bg-[#e8f5ee] px-3 py-1 text-[11px] font-bold text-[#146c43]">
              {user?.role === 'faculty' ? 'Faculty Hub' : 'Student Hub'}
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

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {applyFeedback && (
          <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#ccebd9] bg-[#e8f5ee] px-4 py-2.5 text-xs font-semibold text-[#146c43]">
            <span>{applyFeedback}</span>
            <button type="button" onClick={() => setApplyFeedback('')}><X className="h-4 w-4" /></button>
          </div>
        )}

        {/* =================================================================
            PAGE 1: STUDENT HUB HOME FEED
        ================================================================= */}
        {section === 'dashboard' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left Sidebar */}
            <aside className="lg:col-span-3 space-y-4">
              <div className="overflow-hidden rounded-3xl border border-[#e6e4dd] bg-white shadow-xs">
                <div className="bg-[#13161c] px-5 pt-6 pb-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f05a28] font-heading text-lg font-bold text-white">
                    {initials(user?.name)}
                  </div>
                </div>
                <div className="px-5 pt-4 pb-5 text-center">
                  <h2 className="font-heading text-base font-bold text-[#13161c]">{user?.name || 'Student'}</h2>
                  <p className="mt-0.5 text-xs text-[#6e6c65]">
                    {[user?.degree || user?.education, user?.institute].filter(Boolean).join(' · ') || 'Complete your academic profile'}
                  </p>

                  <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-3 text-left">
                    <ScoreRing value={scoreBreakdown.total || user?.aiVisibilityScore || 0} size={54} stroke={5} />
                    <div>
                      <p className="text-xs font-bold text-[#13161c]">AI Recruiter Visibility</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#6e6c65]">
                        Your profile is easy for AI search to find and verify.
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link to={`${portalBase}/network`} className="rounded-xl border border-[#eceae3] p-2.5 hover:bg-[#faf9f6]">
                      <div className="font-heading text-base font-bold text-[#13161c]">{(user?.connections || []).length}</div>
                      <div className="text-[11px] text-[#6e6c65]">Connections</div>
                    </Link>
                    <Link to={`${portalBase}/certificates`} className="rounded-xl border border-[#eceae3] p-2.5 hover:bg-[#faf9f6]">
                      <div className="font-heading text-base font-bold text-[#13161c]">{certificates.length}</div>
                      <div className="text-[11px] text-[#6e6c65]">Verified badges</div>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                <h3 className="text-xs font-bold text-[#13161c]">Your communities</h3>
                {[
                  { code: 'EC', name: 'ECE Circuit Club', tone: 'bg-[#ede9fe] text-[#5b21b6]' },
                  { code: 'SE', name: 'Search Engineering Guild', tone: 'bg-[#fff1ec] text-[#c2410c]' },
                  { code: 'GT', name: 'GATE Study Circle', tone: 'bg-[#e8f5ee] text-[#146c43]' },
                  { code: 'NB', name: 'Northeast Builders', tone: 'bg-[#fef3c7] text-[#92400e]' },
                ].map((c) => (
                  <Link key={c.code} to={`${portalBase}/network`} className="flex items-center gap-2.5 text-xs font-medium text-[#3b3933] hover:text-[#f05a28]">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-[10px] font-bold ${c.tone}`}>{c.code}</span>
                    <span>{c.name}</span>
                  </Link>
                ))}
              </div>
            </aside>

            {/* Center Feed */}
            <section className="lg:col-span-6 space-y-4">
              <form onSubmit={publishPost} className="rounded-3xl border border-[#e6e4dd] bg-white p-4 shadow-xs space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f05a28] text-xs font-bold text-white">
                    {initials(user?.name)}
                  </span>
                  <input
                    type="text"
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="Share a project, a win or a question…"
                    className="flex-1 rounded-xl border border-[#e6e4dd] bg-[#faf9f6] px-3.5 py-2 text-xs text-[#13161c] placeholder-[#8c8a82] focus:outline-none focus:border-[#f05a28]"
                  />
                </div>
                {postContent.trim() && (
                  <input
                    type="text"
                    value={postAttachmentTitle}
                    onChange={(e) => setPostAttachmentTitle(e.target.value)}
                    placeholder="Optional project or certificate title"
                    className="w-full rounded-xl border border-[#e6e4dd] bg-[#faf9f6] px-3.5 py-2 text-xs text-[#13161c]"
                  />
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'project', label: 'Project' },
                      { id: 'certificate', label: 'Certificate' },
                      { id: 'question', label: 'Ask a question' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setPostCategory(cat.id)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          postCategory === cat.id
                            ? 'border-[#f05a28] bg-[#fff5f0] text-[#f05a28]'
                            : 'border-[#e6e4dd] bg-white text-[#5c5a53] hover:bg-[#faf9f6]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                  {postContent.trim() && (
                    <button
                      type="submit"
                      disabled={postBusy}
                      className="rounded-xl bg-[#f05a28] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#d94d1f]"
                    >
                      {postBusy ? 'Posting…' : 'Post'}
                    </button>
                  )}
                </div>
              </form>

              {/* Feed Filter Pills */}
              <div className="flex items-center gap-2">
                {[
                  { id: 'for_you', label: 'For you' },
                  { id: 'campus', label: 'My campus' },
                  { id: 'industry', label: 'Industry' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFeedScope(tab.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      feedScope === tab.id
                        ? 'bg-[#13161c] text-white'
                        : 'border border-[#e6e4dd] bg-white text-[#5c5a53] hover:bg-[#faf9f6]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {feedLoading ? (
                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-8 text-center text-xs text-[#6e6c65]">Loading feed…</div>
              ) : feedPosts.length === 0 ? (
                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-8 text-center space-y-1">
                  <p className="text-sm font-bold text-[#13161c]">No posts in this feed yet</p>
                  <p className="text-xs text-[#6e6c65]">Share a project, certificate, or question above to start the conversation.</p>
                </div>
              ) : (
                feedPosts.map((post) => {
                  const liked = (post.likes || []).some((id) => String(id) === String(user?.id))
                  return (
                    <article key={post._id} className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f5ee] text-xs font-bold text-[#146c43]">
                            {initials(post.author?.name)}
                          </span>
                          <div>
                            <h3 className="text-xs font-bold text-[#13161c]">{post.author?.name || 'Member'}</h3>
                            <p className="text-[11px] text-[#6e6c65]">
                              {[post.author?.degree || post.author?.role, post.author?.institute].filter(Boolean).join(' · ')}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] text-[#8c8a82]">{new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>

                      <p className="text-xs sm:text-sm leading-relaxed text-[#2d2b26]">{post.content}</p>

                      {(post.tags || []).length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {post.tags.map((t) => (
                            <span key={t} className="rounded-lg bg-[#f6f5f0] px-2.5 py-1 text-[11px] font-medium text-[#5c5a53]">{t}</span>
                          ))}
                        </div>
                      )}

                      {post.attachmentTitle && (
                        <div className="flex items-center gap-3 rounded-2xl border border-[#e6e4dd] bg-[#faf9f6] p-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#13161c] text-white">
                            <Check className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-xs font-bold text-[#13161c]">{post.attachmentTitle}</div>
                            {post.attachmentSubtitle && <div className="text-[11px] text-[#6e6c65]">{post.attachmentSubtitle}</div>}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-5 pt-2 border-t border-[#f0efe9] text-xs text-[#6e6c65]">
                        <button
                          type="button"
                          onClick={() => toggleLike(post._id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold ${
                            liked ? 'bg-[#fff1ec] text-[#f05a28]' : 'hover:text-[#13161c]'
                          }`}
                        >
                          <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
                          <span>{liked ? 'Liked' : 'Like'} · {(post.likes || []).length}</span>
                        </button>
                        <span className="inline-flex items-center gap-1.5">
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>{post.commentsCount || 0} comments</span>
                        </span>
                      </div>
                    </article>
                  )
                })
              )}
            </section>

            {/* Right Sidebar */}
            <aside className="lg:col-span-3 space-y-4">
              <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#13161c]">Your roadmap</h3>
                  <span className="text-xs font-bold text-[#f05a28]">{Math.min(100, Math.round(((user?.projects?.length || 0) + (user?.skills?.length ? 1 : 0) + (user?.resumeFileName ? 1 : 0)) * 25))}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#eceae3] overflow-hidden">
                  <div className="h-full bg-[#f05a28]" style={{ width: `${Math.min(100, Math.round(((user?.projects?.length || 0) + (user?.skills?.length ? 1 : 0) + (user?.resumeFileName ? 1 : 0)) * 25))}%` }} />
                </div>
                <div className="space-y-2 text-xs">
                  {[
                    { label: 'Institute profile', done: Boolean(user?.institute) },
                    { label: 'Attach ATS resume', done: Boolean(user?.resumeFileName || user?.resumeUrl) },
                    { label: 'Add portfolio project', done: (user?.projects || []).length > 0 },
                    { label: 'Connect coding platform', done: scoreBreakdown.codingPts > 0 },
                  ].map((step) => (
                    <div key={step.label} className="flex items-center gap-2">
                      <CheckCircle2 className={`h-4 w-4 ${step.done ? 'text-[#146c43]' : 'text-[#c9c6be]'}`} />
                      <span className={step.done ? 'text-[#13161c] font-medium' : 'text-[#8c8a82]'}>{step.label}</span>
                    </div>
                  ))}
                </div>
                <Link to={`${portalBase}/skills`} className="block w-full rounded-xl bg-[#13161c] py-2.5 text-center text-xs font-bold text-white hover:bg-[#2a2e38]">
                  Continue roadmap
                </Link>
              </div>

              <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                <h3 className="text-xs font-bold text-[#13161c]">People you may know</h3>
                {instituteNetwork.members.length === 0 ? (
                  <p className="text-xs text-[#6e6c65]">Add your institute in Profile to see batchmates and alumni.</p>
                ) : (
                  instituteNetwork.members.slice(0, 4).map((m) => {
                    const isConnected = (user?.connections || []).some((id) => String(id) === String(m.id))
                    return (
                      <div key={m.id} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fef3c7] text-[10px] font-bold text-[#92400e]">
                            {initials(m.name)}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-[#13161c]">{m.name}</div>
                            <div className="truncate text-[10px] text-[#6e6c65]">{m.degree || m.role}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleConnect(m.id)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold shrink-0 ${
                            isConnected ? 'border-[#146c43] bg-[#e8f5ee] text-[#146c43]' : 'border-[#dcdad2] text-[#13161c] hover:bg-[#faf9f6]'
                          }`}
                        >
                          {isConnected ? 'Connected' : 'Connect'}
                        </button>
                      </div>
                    )
                  })
                )}
              </div>

              <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                <h3 className="text-xs font-bold text-[#13161c]">Open roles for you</h3>
                {opportunities.length === 0 ? (
                  <p className="text-xs text-[#6e6c65]">No open roles posted yet.</p>
                ) : (
                  opportunities.slice(0, 2).map((opp) => (
                    <div key={opp.id} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-3 space-y-2">
                      <div>
                        <div className="text-xs font-bold text-[#13161c]">{opp.title}</div>
                        <div className="text-[11px] text-[#6e6c65]">{opp.company} · {opp.location || 'Remote'}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => quickApply(opp)}
                        className="w-full rounded-xl bg-[#f05a28] py-2 text-xs font-bold text-white hover:bg-[#d94d1f]"
                      >
                        Quick apply
                      </button>
                    </div>
                  ))
                )}
              </div>
            </aside>
          </div>
        )}

        {/* =================================================================
            PAGE 2: STUDENT PROFILE
        ================================================================= */}
        {section === 'profile' && (
          <div className="space-y-6">
            <section className="overflow-hidden rounded-3xl border border-[#e6e4dd] bg-white shadow-xs">
              <div className="relative h-28 bg-[#13161c] overflow-hidden">
                <svg className="pointer-events-none absolute -bottom-16 right-8 h-64 w-64 opacity-50" viewBox="0 0 260 260" fill="none">
                  <circle cx="150" cy="150" r="40" stroke="#f05a28" strokeWidth="1.5" />
                  <circle cx="150" cy="150" r="75" stroke="#f05a28" strokeWidth="1.2" strokeOpacity="0.6" />
                  <circle cx="150" cy="150" r="110" stroke="#f05a28" strokeWidth="1" strokeOpacity="0.3" />
                </svg>
              </div>
              <div className="px-6 pb-6 -mt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 relative z-10">
                <div className="flex items-end gap-4">
                  <div className="flex h-18 w-18 items-center justify-center rounded-full border-4 border-white bg-[#f05a28] font-heading text-xl font-bold text-white shadow-sm">
                    {initials(user?.name)}
                  </div>
                  <div className="pb-1">
                    <h1 className="font-heading text-2xl font-bold text-[#13161c]">{user?.name || 'Student Profile'}</h1>
                    <p className="text-xs text-[#6e6c65]">
                      {[user?.degree || user?.education, user?.institute, user?.location].filter(Boolean).join(' · ') || 'Add your degree and institute'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(window.location.href).catch(() => {})
                      setProfileNotice('Profile link copied.')
                    }}
                    className="rounded-xl bg-[#f05a28] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94d1f]"
                  >
                    Share profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProfile((v) => !v)}
                    className="rounded-xl border border-[#dcdad2] bg-white px-4 py-2 text-xs font-bold text-[#13161c] hover:bg-[#faf9f6]"
                  >
                    {editingProfile ? 'Cancel' : 'Edit profile'}
                  </button>
                </div>
              </div>
            </section>

            {profileNotice && (
              <div className="rounded-2xl border border-[#ccebd9] bg-[#e8f5ee] px-4 py-2.5 text-xs font-semibold text-[#146c43]">
                {profileNotice}
              </div>
            )}

            {editingProfile && (
              <form onSubmit={saveProfile} className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs grid gap-4 sm:grid-cols-2">
                <input value={profileForm.name} onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))} placeholder="Full name" className="rounded-xl border border-[#dcdad2] px-3 py-2 text-xs" required />
                <input value={profileForm.institute} onChange={(e) => setProfileForm((p) => ({ ...p, institute: e.target.value }))} placeholder="Institute / University" className="rounded-xl border border-[#dcdad2] px-3 py-2 text-xs" />
                <input value={profileForm.degree} onChange={(e) => setProfileForm((p) => ({ ...p, degree: e.target.value }))} placeholder="Degree (e.g. Final-year B.Tech ECE)" className="rounded-xl border border-[#dcdad2] px-3 py-2 text-xs" />
                <input value={profileForm.location} onChange={(e) => setProfileForm((p) => ({ ...p, location: e.target.value }))} placeholder="Location (e.g. Silchar, Assam)" className="rounded-xl border border-[#dcdad2] px-3 py-2 text-xs" />
                <input value={profileForm.skills} onChange={(e) => setProfileForm((p) => ({ ...p, skills: e.target.value }))} placeholder="Skills (comma separated)" className="rounded-xl border border-[#dcdad2] px-3 py-2 text-xs sm:col-span-2" />
                <textarea rows={3} value={profileForm.summary} onChange={(e) => setProfileForm((p) => ({ ...p, summary: e.target.value }))} placeholder="About you..." className="rounded-xl border border-[#dcdad2] px-3 py-2 text-xs sm:col-span-2" />
                <div className="sm:col-span-2 flex justify-end">
                  <button type="submit" disabled={profileSaving} className="rounded-xl bg-[#13161c] px-5 py-2 text-xs font-bold text-white">
                    {profileSaving ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-8 space-y-6">
                <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs">
                  <h2 className="font-heading text-base font-bold text-[#13161c]">About</h2>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#4f4d46]">
                    {user?.summary || user?.bio || 'Click Edit profile to add a short summary of what you build and what roles you are open to.'}
                  </p>
                </section>

                <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
                  <h2 className="font-heading text-base font-bold text-[#13161c]">Skills</h2>
                  {(user?.skills || []).length === 0 ? (
                    <p className="text-xs text-[#6e6c65]">No skills listed yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {user.skills.map((skill, idx) => {
                        const pct = Math.max(45, 90 - idx * 10)
                        const level = pct >= 80 ? 'Advanced' : pct >= 60 ? 'Intermediate' : 'Learning'
                        return (
                          <div key={skill}>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="font-semibold text-[#13161c]">{skill}</span>
                              <span className="text-[#6e6c65]">{level}</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#eceae3] overflow-hidden">
                              <div className={`h-full rounded-full ${level === 'Learning' ? 'bg-[#146c43]' : 'bg-[#f05a28]'}`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>

                <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-base font-bold text-[#13161c]">Projects</h2>
                    <button type="button" onClick={() => setAddingProject((v) => !v)} className="text-xs font-bold text-[#f05a28]">
                      {addingProject ? 'Close' : '+ Add project'}
                    </button>
                  </div>

                  {addingProject && (
                    <form onSubmit={saveProject} className="grid gap-3 rounded-2xl border border-[#e6e4dd] bg-[#faf9f6] p-4 sm:grid-cols-2">
                      <input value={projectDraft.title} onChange={(e) => setProjectDraft((p) => ({ ...p, title: e.target.value }))} placeholder="Project title" className="rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs" required />
                      <input value={projectDraft.tech} onChange={(e) => setProjectDraft((p) => ({ ...p, tech: e.target.value }))} placeholder="Tag / Tech (e.g. Embedded, Full-stack)" className="rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs" />
                      <input value={projectDraft.summary} onChange={(e) => setProjectDraft((p) => ({ ...p, summary: e.target.value }))} placeholder="Short description" className="rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs sm:col-span-2" />
                      <button type="submit" className="rounded-xl bg-[#13161c] px-4 py-2 text-xs font-bold text-white w-fit">Save to MongoDB</button>
                    </form>
                  )}

                  {(user?.projects || []).length === 0 ? (
                    <p className="text-xs text-[#6e6c65]">No projects added yet.</p>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-3">
                      {user.projects.map((proj, idx) => (
                        <article key={proj._id || idx} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-4 flex flex-col justify-between gap-3">
                          <div>
                            <span className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-bold ${idx % 3 === 0 ? 'bg-[#ede9fe] text-[#5b21b6]' : idx % 3 === 1 ? 'bg-[#fff1ec] text-[#c2410c]' : 'bg-[#e8f5ee] text-[#146c43]'}`}>
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <h3 className="mt-2.5 text-xs font-bold text-[#13161c]">{proj.title}</h3>
                            <p className="mt-1 text-[11px] text-[#6e6c65] leading-relaxed">{proj.summary}</p>
                          </div>
                          {proj.tech && (
                            <span className="w-fit rounded-lg border border-[#e6e4dd] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#5c5a53]">
                              {proj.tech}
                            </span>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <aside className="lg:col-span-4 space-y-4">
                <div className="rounded-3xl bg-[#13161c] p-5 text-white flex items-center gap-4">
                  <ScoreRing value={scoreBreakdown.total || user?.aiVisibilityScore || 0} size={74} stroke={6} dark />
                  <div>
                    <h3 className="text-sm font-bold text-white">AI Recruiter Visibility</h3>
                    <p className="mt-1 text-xs text-[#b2b5be]">Recruiter AI tools can find, read and verify this profile.</p>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                  <h3 className="text-xs font-bold text-[#13161c]">Verified credentials</h3>
                  {certificates.length === 0 ? (
                    <p className="text-xs text-[#6e6c65]">No verified credentials issued yet.</p>
                  ) : (
                    certificates.map((c) => (
                      <div key={c.id} className="flex items-center gap-2.5 text-xs">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e8f5ee] text-[#146c43]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <div className="font-bold text-[#13161c]">{c.programName}</div>
                          <div className="text-[11px] text-[#6e6c65]">Verified by {c.organization || 'JUSTSKILL'}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                  <h3 className="text-xs font-bold text-[#13161c]">Learning roadmap</h3>
                  <p className="text-[11px] text-[#6e6c65]">Search Engineering Foundations</p>
                  <Link to={`${portalBase}/skills`} className="block w-full rounded-xl bg-[#13161c] py-2.5 text-center text-xs font-bold text-white">
                    Continue roadmap
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* =================================================================
            PAGES 3 & 5: INSTITUTE NETWORK & MEMBER FULL PROFILE
        ================================================================= */}
        {section === 'network' && !selectedMember && (
          <div className="space-y-6">
            <section className="relative overflow-hidden rounded-3xl bg-[#13161c] p-6 sm:p-8 text-white">
              <span className="inline-block rounded-full bg-[#e8f5ee] px-3 py-1 text-[11px] font-bold text-[#146c43]">
                Joined automatically when you signed in
              </span>
              <h1 className="mt-3 font-heading text-2xl sm:text-3xl font-bold text-white">
                {instituteNetwork.institute || user?.institute || 'Your Institute Network'}
              </h1>
              <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-[#b2b5be]">
                Everyone from your institute is here: students, alumni and faculty. Message anyone, and open an alumnus's full profile to see where they work and how they can help.
              </p>
              <svg className="pointer-events-none absolute -bottom-16 right-8 h-64 w-64 opacity-45" viewBox="0 0 260 260" fill="none">
                <circle cx="150" cy="150" r="40" stroke="#f05a28" strokeWidth="1.5" />
                <circle cx="150" cy="150" r="75" stroke="#f05a28" strokeWidth="1.2" strokeOpacity="0.6" />
                <circle cx="150" cy="150" r="110" stroke="#f05a28" strokeWidth="1" strokeOpacity="0.3" />
              </svg>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: 'All members' },
                  { id: 'students', label: 'Students' },
                  { id: 'alumni', label: 'Alumni' },
                  { id: 'faculty', label: 'Faculty' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setNetworkTab(tab.id)
                      setNetworkDeptFilter('')
                      setNetworkBatchFilter('')
                    }}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                      networkTab === tab.id ? 'bg-[#13161c] text-white' : 'border border-[#e6e4dd] bg-white text-[#5c5a53]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={networkDeptFilter}
                  onChange={(e) => setNetworkDeptFilter(e.target.value)}
                  className="rounded-full border border-[#e6e4dd] bg-white px-3.5 py-1.5 text-xs font-medium text-[#3b3933]"
                >
                  <option value="">All Departments</option>
                  {networkDepartments.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                {(networkTab === 'alumni' || networkTab === 'students' || networkTab === 'all') && (
                  <select
                    value={networkBatchFilter}
                    onChange={(e) => setNetworkBatchFilter(e.target.value)}
                    className="rounded-full border border-[#e6e4dd] bg-white px-3.5 py-1.5 text-xs font-medium text-[#3b3933]"
                  >
                    <option value="">All Sessions / Batches</option>
                    {networkBatches.map((b) => <option key={b} value={b}>Batch {b}</option>)}
                  </select>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredMembers.length === 0 ? (
                  <div className="sm:col-span-2 lg:col-span-3 rounded-3xl border border-[#e6e4dd] bg-white p-8 text-center text-xs text-[#6e6c65]">
                    No members found in your institute network yet.
                  </div>
                ) : (
                  filteredMembers.map((m) => (
                    <article key={m.id} className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs flex flex-col justify-between gap-4 text-center">
                      <div>
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e8f5ee] text-sm font-bold text-[#146c43]">
                          {initials(m.name)}
                        </div>
                        <h2 className="mt-3 text-sm font-bold text-[#13161c]">{m.name}</h2>
                        <p className="mt-0.5 text-[11px] text-[#6e6c65]">
                          {[m.degree || m.role, m.currentRole || m.profession].filter(Boolean).join(' · ')}
                        </p>
                        {(m.department || m.batch) && (
                          <p className="mt-0.5 text-[10px] text-[#8c8a82]">
                            {[m.department || m.education, m.batch ? `Batch ${m.batch}` : ''].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        {m.skills?.[0] && (
                          <span className="mt-2 inline-block rounded-lg bg-[#f6f5f0] px-2.5 py-0.5 text-[11px] font-medium text-[#5c5a53]">
                            {m.skills[0]}
                          </span>
                        )}
                      </div>
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => setSelectedMember(m)}
                          className="w-full rounded-xl bg-[#13161c] py-2 text-xs font-bold text-white hover:bg-[#2a2e38]"
                        >
                          Message
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedMember(m)}
                          className="w-full rounded-xl border border-[#dcdad2] bg-white py-2 text-xs font-semibold text-[#13161c] hover:bg-[#faf9f6]"
                        >
                          View full details
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>

              <aside className="lg:col-span-3 space-y-4">
                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-2">
                  <h3 className="text-xs font-bold text-[#13161c]">Reach out</h3>
                  <p className="text-xs leading-relaxed text-[#6e6c65]">
                    Choose Message on anyone in your institute network. Your note is delivered inside the portal, and contact details stay private until they reply.
                  </p>
                </div>
                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                  <h3 className="text-xs font-bold text-[#13161c]">Open roles from alumni</h3>
                  {opportunities.slice(0, 2).map((opp) => (
                    <div key={opp.id} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-3 space-y-2">
                      <div className="text-xs font-bold text-[#13161c]">{opp.title}</div>
                      <div className="text-[11px] text-[#6e6c65]">{opp.company} · {opp.location || 'Remote'}</div>
                      <button type="button" onClick={() => quickApply(opp)} className="w-full rounded-xl bg-[#f05a28] py-2 text-xs font-bold text-white">
                        Quick apply
                      </button>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* PAGE 5: ALUMNUS / MEMBER FULL PROFILE */}
        {section === 'network' && selectedMember && (
          <div className="space-y-5">
            <button type="button" onClick={() => { setSelectedMember(null); setMemberNotice('') }} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5a53] hover:text-[#13161c]">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to institute network</span>
            </button>

            <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f5ee] font-heading text-lg font-bold text-[#146c43]">
                  {initials(selectedMember.name)}
                </span>
                    <div className="min-w-0">
                      <h1 className="font-heading text-xl font-bold text-[#13161c]">{selectedMember.name}</h1>
                      <p className="mt-0.5 text-xs text-[#6e6c65]">
                        {[selectedMember.currentRole || selectedMember.profession || selectedMember.specialization, selectedMember.currentCompany].filter(Boolean).join(' · ') || selectedMember.role}
                      </p>
                      <p className="text-[11px] text-[#8c8a82]">
                        {[selectedMember.degree, selectedMember.domain, instituteNetwork.institute, selectedMember.location].filter(Boolean).join(' · ')}
                      </p>
                    </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-[#e6e4dd] bg-[#faf9f6] px-3 py-1 text-[11px] font-semibold text-[#5c5a53]">Open to mentoring</span>
                <span className="rounded-full border border-[#e6e4dd] bg-[#faf9f6] px-3 py-1 text-[11px] font-semibold text-[#5c5a53]">Can refer</span>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-8 space-y-5">
                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs">
                  <h2 className="font-heading text-sm font-bold text-[#13161c]">About</h2>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#4f4d46]">
                    {selectedMember.summary || selectedMember.bio || 'Institute member available for project feedback and career guidance.'}
                  </p>
                </div>

                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
                  <h2 className="font-heading text-sm font-bold text-[#13161c]">
                    {selectedMember.role === 'faculty' ? 'Academic Record & Work Domain' : 'Workplace & Career Path'}
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2 text-xs">
                    <div className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-3.5">
                      <span className="text-[10px] font-semibold uppercase text-[#8c8a82]">
                        {selectedMember.role === 'faculty' ? 'Department / Domain' : 'Current Workplace'}
                      </span>
                      <p className="mt-1 font-bold text-[#13161c]">
                        {selectedMember.role === 'faculty'
                          ? [selectedMember.education || selectedMember.domain, selectedMember.specialization].filter(Boolean).join(' · ') || instituteNetwork.institute
                          : [selectedMember.currentRole || selectedMember.profession, selectedMember.currentCompany].filter(Boolean).join(' @ ') || 'Not listed'}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-3.5">
                      <span className="text-[10px] font-semibold uppercase text-[#8c8a82]">Experience &amp; Qualification</span>
                      <p className="mt-1 font-bold text-[#13161c]">
                        {[selectedMember.degree, selectedMember.yearsExperience != null ? `${selectedMember.yearsExperience} yrs exp` : ''].filter(Boolean).join(' · ') || instituteNetwork.institute}
                      </p>
                    </div>
                  </div>
                </div>

                {/* All Scores (Platform Score, Coding Platforms, Skill Tests) */}
                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-sm font-bold text-[#13161c]">All Scores &amp; Verified Skills</h2>
                    <span className="rounded-full bg-[#13161c] px-3 py-1 text-xs font-bold text-white">
                      Skill Score: {selectedMember.aiVisibilityScore || 0} / 100
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(selectedMember.codingPlatforms || {})
                      .filter(([, v]) => v?.connected)
                      .map(([key, v]) => (
                        <span key={key} className="rounded-lg border border-[#ccebd9] bg-[#e8f5ee] px-3 py-1 text-xs font-semibold text-[#146c43] capitalize">
                          {key} {v.stats?.solvedTotal ? `(${v.stats.solvedTotal} solved)` : v.stats?.rating ? `(Rating ${v.stats.rating})` : `(+${v.pointsEarned || 0} pts)`}
                        </span>
                      ))}
                    {(selectedMember.skillTests || []).filter((t) => t.status === 'verified').map((t) => (
                      <span key={t._id || t.skill} className="rounded-lg border border-[#ccebd9] bg-[#e8f5ee] px-3 py-1 text-xs font-bold text-[#146c43]">
                        ✓ {t.skill} ({t.score}%)
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(selectedMember.skills || []).map((s) => (
                      <span key={s} className="rounded-full border border-[#e6e4dd] bg-[#faf9f6] px-3 py-1 text-xs font-medium text-[#3b3933]">{s}</span>
                    ))}
                  </div>
                </div>

                {/* Work, Projects & Resume */}
                {(selectedMember.projects?.length > 0 || selectedMember.resumeUrl || selectedMember.portfolioUrl) && (
                  <div className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-heading text-sm font-bold text-[#13161c]">Work, Projects &amp; Resume</h2>
                      <div className="flex flex-wrap gap-2">
                        {/^https?:\/\//i.test(selectedMember.resumeUrl || '') && (
                          <a href={selectedMember.resumeUrl} target="_blank" rel="noreferrer" className="rounded-xl bg-[#f05a28] px-3.5 py-1.5 text-xs font-bold text-white">
                            Open Resume
                          </a>
                        )}
                        {/^https?:\/\//i.test(selectedMember.portfolioUrl || '') && (
                          <a href={selectedMember.portfolioUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-[#dcdad2] bg-white px-3.5 py-1.5 text-xs font-bold text-[#13161c]">
                            Portfolio
                          </a>
                        )}
                      </div>
                    </div>
                    {(selectedMember.projects || []).length > 0 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {selectedMember.projects.map((p, idx) => (
                          <div key={p._id || idx} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-4">
                            <div className="text-xs font-bold text-[#13161c]">{p.title}</div>
                            {p.tech && <div className="text-[11px] font-medium text-[#f05a28] mt-0.5">{p.tech}</div>}
                            {p.summary && <p className="mt-1 text-[11px] text-[#6e6c65]">{p.summary}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Faculty Research Papers & Publications */}
                {(selectedMember.role === 'faculty' || selectedMember.researchPapers?.length > 0) && (
                  <div className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
                    <h2 className="font-heading text-sm font-bold text-[#13161c]">Research Papers &amp; Publications</h2>
                    {(selectedMember.researchPapers || []).length === 0 ? (
                      <p className="text-xs text-[#6e6c65]">No research papers added yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {selectedMember.researchPapers.map((paper, idx) => (
                          <div key={paper._id || idx} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs font-bold text-[#13161c]">{paper.title}</div>
                              {paper.year && <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#5c5a53] border border-[#e6e4dd]">{paper.year}</span>}
                            </div>
                            {paper.journal && <div className="text-[11px] text-[#f05a28] font-medium mt-0.5">{paper.journal}</div>}
                            {paper.summary && <p className="mt-1 text-[11px] text-[#6e6c65]">{paper.summary}</p>}
                            {/^https?:\/\//i.test(paper.link || '') && (
                              <a href={paper.link} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[11px] font-bold text-[#13161c] underline">
                                Read Paper →
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Achievements Till Now */}
                {(selectedMember.achievements?.length > 0 || selectedMember.certifications?.length > 0 || selectedMember.certificates?.length > 0) && (
                  <div className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
                    <h2 className="font-heading text-sm font-bold text-[#13161c]">Achievements &amp; Credentials</h2>
                    <ul className="space-y-1.5 text-xs text-[#4f4d46] list-disc pl-4">
                      {(selectedMember.achievements || []).map((a, idx) => <li key={`ach-${idx}`}>{a}</li>)}
                      {(selectedMember.certifications || []).map((c, idx) => <li key={`cert-${idx}`}>{c}</li>)}
                      {(selectedMember.certificates || []).map((c) => <li key={c.id}>{c.programName} · {c.organization}</li>)}
                    </ul>
                  </div>
                )}

                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
                  <h2 className="font-heading text-sm font-bold text-[#13161c]">How they can help</h2>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { title: 'Mentoring', desc: 'Project and career guidance for your target roles.' },
                      { title: 'Referrals', desc: 'Can refer strong juniors to open roles.' },
                      { title: 'Mock interviews', desc: 'Technical practice rounds before placements.' },
                    ].map((h) => (
                      <div key={h.title} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-4">
                        <div className="text-xs font-bold text-[#13161c]">{h.title}</div>
                        <div className="mt-1 text-[11px] text-[#6e6c65]">{h.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <aside className="lg:col-span-4 space-y-4">
                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                  <h3 className="text-sm font-bold text-[#13161c]">Contact {selectedMember.name.split(' ')[0]}</h3>
                  <p className="text-[11px] text-[#6e6c65]">
                    Messages are delivered inside the portal. Email and phone stay private unless shared.
                  </p>
                  <textarea
                    rows={4}
                    value={memberMessage}
                    onChange={(e) => setMemberMessage(e.target.value)}
                    placeholder="Say who you are and what you would like to ask"
                    className="w-full rounded-xl border border-[#dcdad2] bg-[#faf9f6] p-3 text-xs text-[#13161c]"
                  />
                  {memberNotice && <p className="rounded-xl bg-[#e8f5ee] px-3 py-2 text-xs font-semibold text-[#146c43]">{memberNotice}</p>}
                  <button
                    type="button"
                    onClick={() => sendPortalMessage('message')}
                    disabled={sendingMessage}
                    className="w-full rounded-xl bg-[#f05a28] py-2.5 text-xs font-bold text-white hover:bg-[#d94d1f]"
                  >
                    Send message
                  </button>
                  <button
                    type="button"
                    onClick={() => sendPortalMessage('mentoring_request')}
                    disabled={sendingMessage}
                    className="w-full rounded-xl border border-[#dcdad2] bg-white py-2.5 text-xs font-bold text-[#13161c] hover:bg-[#faf9f6]"
                  >
                    Request a mentoring call
                  </button>
                </div>

                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-2">
                  <h3 className="text-xs font-bold text-[#13161c]">What you share</h3>
                  <ul className="space-y-1.5 text-xs text-[#4f4d46]">
                    <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#f05a28]" />Same institute: {instituteNetwork.institute}</li>
                    {user?.degree && <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#f05a28]" />Academic track: {user.degree}</li>}
                  </ul>
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* =================================================================
            PAGE 7: YOUR SKILL SCORE & CODING PLATFORMS
        ================================================================= */}
        {section === 'skills' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl font-bold text-[#13161c]">Your Skill Score</h1>
                <p className="text-xs text-[#6e6c65]">Attach your resume and connect your coding accounts. Recruiters see your score and the skills we verified.</p>
              </div>
              <div className="flex gap-2">
                <Link to={`${portalBase}/resume`} className="rounded-xl bg-[#f05a28] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94d1f]">
                  Build ATS resume
                </Link>
                <Link to={`${portalBase}/profile`} className="rounded-xl border border-[#dcdad2] bg-white px-4 py-2 text-xs font-bold text-[#13161c]">
                  See what recruiters see
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6 rounded-3xl bg-[#13161c] p-6 text-white flex items-center gap-6">
                <ScoreRing value={scoreBreakdown.total} size={96} stroke={8} dark />
                <div className="flex-1 space-y-2">
                  <h2 className="font-heading text-lg font-bold text-white">Skill Score out of 100</h2>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-[#c7cad1]"><span>Institute-verified profile</span><span>{scoreBreakdown.profilePts} of 14</span></div>
                    <div className="flex justify-between text-[#c7cad1]"><span>Resume attached</span><span>{scoreBreakdown.resumePts} of 20</span></div>
                    <div className="flex justify-between text-[#c7cad1]"><span>Coding platforms</span><span>{scoreBreakdown.codingPts} of 66</span></div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs flex flex-col justify-between gap-4">
                <div>
                  <h2 className="text-sm font-bold text-[#13161c]">Resume</h2>
                  {user?.resumeFileName ? (
                    <div className="mt-3 flex items-center justify-between rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-3">
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-[#fff1ec] px-2 py-1 text-[10px] font-bold text-[#f05a28]">PDF</span>
                        <div>
                          <div className="text-xs font-bold text-[#13161c]">{user.resumeFileName}</div>
                          <div className="text-[11px] text-[#6e6c65]">Attached to your record. Recruiters can open it.</div>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#e8f5ee] px-2.5 py-0.5 text-[10px] font-bold text-[#146c43]">Attached</span>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-[#6e6c65]">No resume attached yet.</p>
                  )}
                </div>
                <div className="space-y-2">
                  {user?.resumeFileName ? (
                    <button type="button" onClick={() => updateResumeRecord('')} disabled={resumeBusy} className="w-full rounded-xl border border-[#dcdad2] py-2 text-xs font-bold text-[#13161c]">
                      Remove resume
                    </button>
                  ) : (
                    <button type="button" onClick={() => updateResumeRecord(`${(user?.name || 'Resume').replace(/\s+/g, '_')}_ATS.pdf`)} disabled={resumeBusy} className="w-full rounded-xl bg-[#13161c] py-2 text-xs font-bold text-white">
                      Attach resume to record
                    </button>
                  )}
                  <p className="text-[11px] text-[#6e6c65]">
                    No resume yet? <Link to={`${portalBase}/resume`} className="font-bold text-[#f05a28]">Build an ATS-friendly one</Link> from your verified skills.
                  </p>
                </div>
              </div>
            </div>

            <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-base font-bold text-[#13161c]">Coding platforms</h2>
                <span className="text-xs text-[#6e6c65]">Connect once. Your record updates itself after every solved problem and contest.</span>
              </div>

              {platformError && (
                <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {platformError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {CODING_PLATFORMS.map((p) => {
                  const state = user?.codingPlatforms?.[p.key]
                  const connected = Boolean(state?.connected)
                  const isPrompting = platformInput.key === p.key
                  const earnedPts = connected ? (state?.pointsEarned || p.pts) : p.pts
                  return (
                    <div key={p.key} className="rounded-2xl border border-[#eceae3] bg-[#faf9f6] p-4 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-[#e6e4dd] text-[11px] font-bold text-[#13161c]">{p.code}</span>
                            <div>
                              <div className="text-xs font-bold text-[#13161c]">{p.name}</div>
                              <div className="text-[10px] text-[#6e6c65]">{p.desc}</div>
                            </div>
                          </div>
                          <span className="text-[11px] font-bold text-[#146c43]">+{earnedPts} pts</span>
                        </div>
                        <p className={`mt-3 text-[11px] font-medium ${connected ? 'text-[#146c43]' : 'text-[#8c8a82]'}`}>
                          {connected ? `Connected (${state.username || 'verified'})` : 'Not connected'}
                        </p>
                        {connected && p.key === 'leetcode' && state?.stats && (
                          <div className="mt-2 rounded-xl border border-[#ccebd9] bg-[#e8f5ee] px-2.5 py-1.5 text-[10px] font-medium text-[#146c43]">
                            {state.stats.solvedTotal || 0} solved ({state.stats.easySolved || 0}E / {state.stats.mediumSolved || 0}M / {state.stats.hardSolved || 0}H)
                            {state.stats.contestRating > 0 ? ` · Rating ${state.stats.contestRating}` : ''}
                          </div>
                        )}
                        {connected && p.key === 'github' && state?.stats && (
                          <div className="mt-2 rounded-xl border border-[#ccebd9] bg-[#e8f5ee] px-2.5 py-1.5 text-[10px] font-medium text-[#146c43]">
                            {state.stats.publicRepos || 0} public repos · {state.stats.followers || 0} followers
                          </div>
                        )}
                        {connected && p.key === 'codeforces' && state?.stats && (
                          <div className="mt-2 rounded-xl border border-[#ccebd9] bg-[#e8f5ee] px-2.5 py-1.5 text-[10px] font-medium text-[#146c43]">
                            Rating {state.stats.rating || 0} {state.stats.rank ? `(${state.stats.rank})` : ''}
                          </div>
                        )}
                      </div>

                      {connected ? (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCodingPlatform(p.key, true, state.username)}
                            disabled={platformBusy === p.key}
                            className="flex-1 rounded-xl bg-[#13161c] py-2 text-xs font-bold text-white hover:bg-[#2a2e38]"
                          >
                            {platformBusy === p.key ? 'Syncing…' : 'Sync'}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCodingPlatform(p.key, false)}
                            disabled={platformBusy === p.key}
                            className="rounded-xl border border-[#dcdad2] bg-white px-3 py-2 text-xs font-bold text-[#13161c]"
                          >
                            Disconnect
                          </button>
                        </div>
                      ) : isPrompting ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={platformInput.username}
                            onChange={(e) => setPlatformInput({ key: p.key, username: e.target.value })}
                            placeholder={`${p.name} username`}
                            className="w-full rounded-lg border border-[#dcdad2] bg-white px-2.5 py-1.5 text-xs"
                          />
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              disabled={platformBusy === p.key}
                              onClick={() => toggleCodingPlatform(p.key, true, platformInput.username)}
                              className="flex-1 rounded-lg bg-[#f05a28] py-1.5 text-[11px] font-bold text-white"
                            >
                              {platformBusy === p.key ? 'Fetching…' : 'Sync & Save'}
                            </button>
                            <button type="button" onClick={() => setPlatformInput({ key: '', username: '' })} className="rounded-lg border border-[#dcdad2] bg-white px-2.5 text-[11px]">
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlatformInput({ key: p.key, username: '' })}
                          className="w-full rounded-xl bg-[#13161c] py-2 text-xs font-bold text-white hover:bg-[#2a2e38]"
                        >
                          Connect {p.name}
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-heading text-base font-bold text-[#13161c]">JUSTSKILL Skill Verification Test</h2>
                  <p className="text-xs text-[#6e6c65]">Add a new skill, pass the quick test, and get a verified badge from Admin that recruiters can see.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={testSkillInput}
                  onChange={(e) => setTestSkillInput(e.target.value)}
                  placeholder="Enter a new skill to test (e.g. React, Python, Embedded C, SQL)"
                  className="flex-1 rounded-xl border border-[#dcdad2] bg-[#faf9f6] px-3.5 py-2 text-xs text-[#13161c]"
                />
                <button
                  type="button"
                  onClick={() => startSkillTest(testSkillInput)}
                  disabled={!testSkillInput.trim()}
                  className="rounded-xl bg-[#f05a28] px-5 py-2 text-xs font-bold text-white hover:bg-[#d94d1f] disabled:opacity-50"
                >
                  Start JUSTSKILL Test
                </button>
              </div>

              {testFeedback && (
                <p role="status" className="rounded-xl border border-[#ccebd9] bg-[#e8f5ee] px-3.5 py-2.5 text-xs font-semibold text-[#146c43]">
                  {testFeedback}
                </p>
              )}

              {activeSkillTest && (
                <form onSubmit={submitSkillTest} className="rounded-2xl border border-[#e6e4dd] bg-[#faf9f6] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#13161c]">Assessment: {activeSkillTest.skill}</h3>
                    <button type="button" onClick={() => setActiveSkillTest(null)} className="text-xs font-semibold text-[#6e6c65]">Cancel</button>
                  </div>
                  {activeSkillTest.questions.map((q, idx) => (
                    <div key={q.id} className="space-y-2">
                      <p className="text-xs font-semibold text-[#13161c]">{idx + 1}. {q.prompt}</p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => (
                          <label key={optIdx} className="flex items-center gap-2 rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-xs cursor-pointer hover:border-[#f05a28]">
                            <input
                              type="radio"
                              name={q.id}
                              required
                              checked={Number(testAnswers[q.id]) === optIdx}
                              onChange={() => setTestAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button type="submit" disabled={testSubmitting} className="rounded-xl bg-[#13161c] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2a2e38]">
                    {testSubmitting ? 'Submitting…' : 'Submit Test for Admin Verification'}
                  </button>
                </form>
              )}
            </section>

            <section className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-base font-bold text-[#13161c]">Skills on your record</h2>
                <span className="text-xs text-[#6e6c65]">Verified skills come from platform data or Admin-approved JUSTSKILL tests.</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(user?.skillTests || []).map((t) => (
                  <span
                    key={t._id || `${t.skill}-${t.testedAt}`}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      t.status === 'verified'
                        ? 'border-[#ccebd9] bg-[#e8f5ee] text-[#146c43]'
                        : t.status === 'rejected'
                          ? 'border-rose-200 bg-rose-50 text-rose-700'
                          : 'border-[#fde68a] bg-[#fef3c7] text-[#92400e]'
                    }`}
                  >
                    {t.skill} ({t.score}%) · {t.status === 'verified' ? `✓ Verified · ${t.badgeId}` : t.status === 'rejected' ? 'Not verified' : 'Pending Admin Verification'}
                  </span>
                ))}
                {verifiedPlatformSkills.map((s) => (
                  <span key={`${s.name}-${s.source}`} className="rounded-lg border border-[#ccebd9] bg-[#e8f5ee] px-3 py-1.5 text-xs font-semibold text-[#146c43]">
                    {s.name} · <span className="font-normal">Verified · {s.source}</span>
                  </span>
                ))}
                {(user?.skills || []).map((s) => (
                  <span key={s} className="rounded-lg border border-[#e6e4dd] bg-[#faf9f6] px-3 py-1.5 text-xs font-medium text-[#5c5a53]">
                    {s} · <span className="text-[#8c8a82]">Self-declared · Resume</span>
                  </span>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* =================================================================
            PAGE 8: ATS RESUME BUILDER
        ================================================================= */}
        {(section === 'resume' || section === 'ats-checker') && (
          <div className="space-y-6">
            <Link to={`${portalBase}/skills`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5a53] hover:text-[#13161c]">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Skill Score</span>
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl font-bold text-[#13161c]">ATS resume builder</h1>
                <p className="text-xs text-[#6e6c65]">A clean one-column resume that applicant tracking systems can read, filled from your verified record.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {aiResume?.status === 'verified' ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#e8f5ee] px-3.5 py-2 text-xs font-bold text-[#146c43]">
                      <CheckCircle2 className="h-4 w-4" />
                      Verified ({aiResume.verifiedBadgeId})
                    </span>
                    <button type="button" onClick={downloadVerifiedResume} className="rounded-xl bg-[#f05a28] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94d1f]">
                      Download Verified PDF
                    </button>
                    <button type="button" onClick={sendVerifiedToEmailAndPhone} disabled={resumeBusy} className="rounded-xl border border-[#dcdad2] bg-white px-4 py-2 text-xs font-bold text-[#13161c]">
                      {resumeBusy ? 'Sending…' : 'Send PDF to Email & Phone'}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled
                    title="Available after 24-hour JUSTSKILL verification"
                    className="rounded-xl border border-[#dcdad2] bg-[#f0efe9] px-4 py-2 text-xs font-bold text-[#8c8a82] cursor-not-allowed"
                  >
                    {aiResume?.status === 'pending_verification' ? 'Download locked (24h verification)' : 'Generate AI resume to verify'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => updateResumeRecord(`${(user?.name || 'Resume').replace(/\s+/g, '_')}_ATS.pdf`)}
                  disabled={resumeBusy}
                  className="rounded-xl border border-[#dcdad2] bg-white px-4 py-2 text-xs font-bold text-[#13161c]"
                >
                  Attach to my record
                </button>
              </div>
            </div>

            {/* AI Prompt Resume Generator + 24-Hour Verification Banner */}
            <form onSubmit={generateAiResume} className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#13161c]">AI Resume Prompt</h2>
                  <p className="text-[11px] text-[#6e6c65]">Describe your target role. JUSTSKILL verifies your AI resume within 24 hours, issues a Verified Badge, unlocks PDF download, and sends it to your email &amp; phone.</p>
                </div>
                {aiResume?.status === 'pending_verification' && (
                  <span className="rounded-full bg-[#fef3c7] px-3 py-1 text-[11px] font-bold text-[#92400e]">
                    Verifying · Ready {aiResume.verifyAt ? new Date(aiResume.verifyAt).toLocaleString() : 'in 24 hours'}
                  </span>
                )}
                {aiResume?.status === 'verified' && (
                  <span className="rounded-full bg-[#e8f5ee] px-3 py-1 text-[11px] font-bold text-[#146c43]">
                    ✓ JUSTSKILL Verified Resume · {aiResume.verifiedBadgeId}
                  </span>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. Build my resume for a Full-Stack & AI Search Engineer internship highlighting my React and LeetCode work"
                  className="flex-1 rounded-xl border border-[#dcdad2] bg-[#faf9f6] px-3.5 py-2.5 text-xs text-[#13161c]"
                  required
                />
                <button
                  type="submit"
                  disabled={aiGenerating}
                  className="rounded-xl bg-[#13161c] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2a2e38] shrink-0"
                >
                  {aiGenerating ? 'Generating…' : 'Generate & Submit (24h Verify)'}
                </button>
              </div>
            </form>

            {resumeNotice && (
              <div className="rounded-2xl border border-[#ccebd9] bg-[#e8f5ee] px-4 py-2.5 text-xs font-semibold text-[#146c43]">
                {resumeNotice}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              <aside className="lg:col-span-4 space-y-4">
                <div className="rounded-3xl bg-[#13161c] p-5 text-white space-y-4">
                  <div className="flex items-center gap-4">
                    <ScoreRing value={jdAnalysis.readiness} size={72} stroke={6} dark />
                    <div>
                      <h2 className="text-sm font-bold text-white">ATS readiness</h2>
                      <p className="text-[11px] text-[#b2b5be]">How easily an applicant tracking system can read and match this resume.</p>
                    </div>
                  </div>
                  <ul className="space-y-2 text-xs text-[#c7cad1]">
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#22c55e]" />Standard section headings</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#22c55e]" />One column, no tables, no images</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#22c55e]" />Plain fonts and one date format</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className={`h-4 w-4 ${includeVerifiedSkills ? 'text-[#22c55e]' : 'text-[#64748b]'}`} />Keywords match your verified skills</li>
                  </ul>
                </div>

                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#13161c]">Add verified skills from my record</div>
                    <div className="text-[11px] text-[#6e6c65]">Pulled from connected coding accounts.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIncludeVerifiedSkills((v) => !v)}
                    className={`h-6 w-11 rounded-full p-0.5 transition-colors ${includeVerifiedSkills ? 'bg-[#146c43]' : 'bg-[#d6d4cc]'}`}
                  >
                    <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${includeVerifiedSkills ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                <div className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs space-y-3">
                  <h3 className="text-xs font-bold text-[#13161c]">Target job description</h3>
                  <textarea
                    rows={4}
                    value={targetJd}
                    onChange={(e) => setTargetJd(e.target.value)}
                    placeholder="Paste the job description here to see which keywords your resume matches"
                    className="w-full rounded-xl border border-[#dcdad2] bg-[#faf9f6] p-3 text-xs text-[#13161c]"
                  />
                  <div>
                    <div className="text-[11px] font-bold text-[#146c43] mb-1.5">Matched keywords</div>
                    <div className="flex flex-wrap gap-1.5">
                      {jdAnalysis.matched.length === 0 ? (
                        <span className="text-[11px] text-[#8c8a82]">Add skills to match</span>
                      ) : (
                        jdAnalysis.matched.map((k) => <span key={k} className="rounded-lg bg-[#e8f5ee] px-2.5 py-0.5 text-[11px] font-semibold text-[#146c43]">{k}</span>)
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#92400e] mb-1.5">Missing keywords</div>
                    <div className="flex flex-wrap gap-1.5">
                      {jdAnalysis.missing.slice(0, 5).map((k) => (
                        <span key={k} className="rounded-lg bg-[#fef3c7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400e]">{k}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </aside>

              {/* Live One-Column Resume Preview */}
              <div className="lg:col-span-8 rounded-3xl border border-[#e6e4dd] bg-white p-8 sm:p-10 shadow-xs space-y-5">
                <header className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-2xl font-bold text-[#13161c]">{aiResume?.content?.name || user?.name || 'Your Name'}</h2>
                    <p className="mt-1 text-xs text-[#6e6c65]">
                      {[aiResume?.content?.email || user?.email, aiResume?.content?.phone || user?.phone, aiResume?.content?.location || user?.location, user?.github || user?.linkedin].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  {aiResume?.status === 'verified' && (
                    <span className="rounded-full border border-[#ccebd9] bg-[#e8f5ee] px-3 py-1 text-[11px] font-bold text-[#146c43]">
                      ✓ JUSTSKILL Verified · {aiResume.verifiedBadgeId}
                    </span>
                  )}
                </header>

                <div className="border-t border-[#e6e4dd] pt-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#13161c]">Summary</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4f4d46]">
                    {aiResume?.content?.summary || user?.summary || user?.bio || 'Student building verified software and engineering projects.'}
                  </p>
                </div>

                <div className="border-t border-[#e6e4dd] pt-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#13161c]">Skills</h3>
                  <p className="mt-1.5 text-xs text-[#4f4d46]">
                    <strong className="text-[#13161c]">Core:</strong> {aiResume?.content?.skills || (user?.skills || []).join(', ') || 'Add skills in Profile'}
                  </p>
                  {includeVerifiedSkills && verifiedPlatformSkills.length > 0 && (
                    <p className="mt-1 text-xs text-[#4f4d46]">
                      <strong className="text-[#13161c]">Verified:</strong> {verifiedPlatformSkills.map((s) => s.name).join(', ')}
                    </p>
                  )}
                </div>

                <div className="border-t border-[#e6e4dd] pt-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#13161c]">Projects</h3>
                  <div className="mt-2 space-y-3">
                    {aiResume?.content?.projects ? (
                      <p className="whitespace-pre-line text-xs text-[#4f4d46]">{aiResume.content.projects}</p>
                    ) : (user?.projects || []).length === 0 ? (
                      <p className="text-xs text-[#6e6c65]">Add projects in your Profile to display them here.</p>
                    ) : (
                      user.projects.map((p, idx) => (
                        <div key={p._id || idx}>
                          <div className="flex justify-between text-xs font-bold text-[#13161c]">
                            <span>{p.title}</span>
                            <span className="font-normal text-[#6e6c65]">{p.tech}</span>
                          </div>
                          {p.summary && <p className="mt-1 text-xs text-[#4f4d46]">{p.summary}</p>}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="border-t border-[#e6e4dd] pt-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#13161c]">Education</h3>
                  <div className="mt-1.5 flex justify-between text-xs">
                    <div>
                      <div className="font-bold text-[#13161c]">{aiResume?.content?.education || user?.degree || user?.education || 'Degree'}</div>
                      <div className="text-[#6e6c65]">{user?.institute || 'Institute'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            JOBS / OPPORTUNITIES TAB
        ================================================================= */}
        {(section === 'opportunities' || section === 'applications' || section === 'certificates') && (
          <div className="space-y-6">
            <h1 className="font-heading text-2xl font-bold text-[#13161c]">
              {section === 'applications' ? 'My Applications' : section === 'certificates' ? 'Verified Certificates' : 'Open Roles & Opportunities'}
            </h1>

            {section === 'opportunities' && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredOpportunities.length === 0 ? (
                  <p className="sm:col-span-3 rounded-3xl border border-[#e6e4dd] bg-white p-8 text-center text-xs text-[#6e6c65]">No open opportunities found.</p>
                ) : (
                  filteredOpportunities.map((opp) => (
                    <article key={opp.id} className="rounded-3xl border border-[#e6e4dd] bg-white p-5 shadow-xs flex flex-col justify-between gap-4">
                      <div>
                        <span className="rounded-full bg-[#e8f5ee] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#146c43]">{opp.type}</span>
                        <h2 className="mt-2.5 text-sm font-bold text-[#13161c]">{opp.title}</h2>
                        <p className="mt-0.5 text-xs text-[#6e6c65]">{opp.company} · {opp.location || 'Remote'}</p>
                      </div>
                      <button type="button" onClick={() => quickApply(opp)} className="w-full rounded-xl bg-[#f05a28] py-2 text-xs font-bold text-white hover:bg-[#d94d1f]">
                        Quick apply
                      </button>
                    </article>
                  ))
                )}
              </div>
            )}

            {section === 'applications' && (
              <div className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
                {applications.length === 0 ? (
                  <p className="text-xs text-[#6e6c65]">You have not applied to any roles yet.</p>
                ) : (
                  applications.map((a) => (
                    <div key={a.id} className="flex items-center justify-between border-b border-[#f0efe9] pb-3 last:border-0">
                      <div>
                        <div className="text-xs font-bold text-[#13161c]">{a.title}</div>
                        <div className="text-[11px] text-[#6e6c65]">{a.organization}</div>
                      </div>
                      <span className="rounded-full bg-[#e8f5ee] px-3 py-1 text-[11px] font-bold capitalize text-[#146c43]">{a.status || 'submitted'}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {section === 'certificates' && (
              <div className="rounded-3xl border border-[#e6e4dd] bg-white p-6 shadow-xs space-y-3">
                {certificates.length === 0 ? (
                  <p className="text-xs text-[#6e6c65]">No verified certificates earned yet.</p>
                ) : (
                  certificates.map((c) => (
                    <div key={c.id} className="flex items-center justify-between border-b border-[#f0efe9] pb-3 last:border-0">
                      <div>
                        <div className="text-xs font-bold text-[#13161c]">{c.programName}</div>
                        <div className="text-[11px] text-[#6e6c65]">{c.organization}</div>
                      </div>
                      <span className="rounded-full bg-[#e8f5ee] px-3 py-1 text-[11px] font-bold text-[#146c43]">Verified</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
