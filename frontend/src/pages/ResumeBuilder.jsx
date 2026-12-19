import React, { useEffect, useMemo, useState } from 'react'
import { Download, FileText, Sparkles, WandSparkles, ArrowRight, Bookmark, CheckCircle2, Clock3, Copy, Home, Plus, Search, SlidersHorizontal, Upload, Monitor, Smartphone, Maximize2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024

async function fileToBase64(file) {
  const bytes = new Uint8Array(await file.arrayBuffer())
  let binary = ''
  const chunkSize = 0x8000
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize))
  }
  return window.btoa(binary)
}

function escapeXml(value) {
  return String(value || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
}

function createDocxBlob(resume) {
  const paragraph = (text, bold = false) => `<w:p><w:r>${bold ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`
  const section = (label, value) => value?.trim() ? `${paragraph(label, true)}${value.split('\n').map((line) => paragraph(line)).join('')}` : ''
  const contact = [resume.email, resume.phone, resume.location, resume.website, resume.linkedin, resume.github].filter(Boolean).join('  |  ')
  const body = [
    paragraph(resume.name || 'Your Name', true),
    paragraph(resume.title || ''),
    paragraph(contact),
    section('PROFESSIONAL SUMMARY', resume.summary),
    section('EDUCATION', resume.education),
    section('TECHNICAL SKILLS', resume.skills),
    section('WORK EXPERIENCE', resume.experience),
    section('INTERNSHIPS', resume.internships),
    section('PROJECTS', resume.projects),
    section('CERTIFICATIONS', resume.certifications),
    section('ACHIEVEMENTS', resume.achievements),
    section('EXTRACURRICULAR ACTIVITIES', resume.extracurricular),
    '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850"/></w:sectPr>',
  ].join('')
  const files = [
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>`],
  ].map(([name, content]) => ({ name, nameBytes: new TextEncoder().encode(name), data: new TextEncoder().encode(content) }))
  const crc32 = (bytes) => {
    let crc = 0xffffffff
    for (const byte of bytes) {
      crc ^= byte
      for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
    }
    return (crc ^ 0xffffffff) >>> 0
  }
  const localParts = []
  const directoryParts = []
  let localOffset = 0
  for (const file of files) {
    const checksum = crc32(file.data)
    const local = new Uint8Array(30 + file.nameBytes.length + file.data.length)
    const localView = new DataView(local.buffer)
    localView.setUint32(0, 0x04034b50, true); localView.setUint16(4, 20, true); localView.setUint16(6, 0, true); localView.setUint16(8, 0, true)
    localView.setUint16(10, 0, true); localView.setUint16(12, 0, true); localView.setUint32(14, checksum, true); localView.setUint32(18, file.data.length, true); localView.setUint32(22, file.data.length, true)
    localView.setUint16(26, file.nameBytes.length, true); localView.setUint16(28, 0, true); local.set(file.nameBytes, 30); local.set(file.data, 30 + file.nameBytes.length)
    localParts.push(local)
    const directory = new Uint8Array(46 + file.nameBytes.length)
    const directoryView = new DataView(directory.buffer)
    directoryView.setUint32(0, 0x02014b50, true); directoryView.setUint16(4, 20, true); directoryView.setUint16(6, 20, true); directoryView.setUint16(8, 0, true); directoryView.setUint16(10, 0, true)
    directoryView.setUint16(12, 0, true); directoryView.setUint16(14, 0, true); directoryView.setUint32(16, checksum, true); directoryView.setUint32(20, file.data.length, true); directoryView.setUint32(24, file.data.length, true)
    directoryView.setUint16(28, file.nameBytes.length, true); directoryView.setUint16(30, 0, true); directoryView.setUint16(32, 0, true); directoryView.setUint16(34, 0, true); directoryView.setUint16(36, 0, true); directoryView.setUint32(38, 0, true); directoryView.setUint32(42, localOffset, true)
    directory.set(file.nameBytes, 46); directoryParts.push(directory); localOffset += local.length
  }
  const directorySize = directoryParts.reduce((total, part) => total + part.length, 0)
  const end = new Uint8Array(22)
  const endView = new DataView(end.buffer)
  endView.setUint32(0, 0x06054b50, true); endView.setUint16(4, 0, true); endView.setUint16(6, 0, true); endView.setUint16(8, files.length, true); endView.setUint16(10, files.length, true); endView.setUint32(12, directorySize, true); endView.setUint32(16, localOffset, true); endView.setUint16(20, 0, true)
  return new Blob([...localParts, ...directoryParts, end], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve(true)
  return new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

const TEMPLATES = [
  { id: 'fresher', name: 'Fresher Resume', layout: 'professional', description: 'A focused, education-first layout for students and new graduates.' },
  { id: 'engineering', name: 'Engineering Resume', layout: 'technical', description: 'Make technical skills, projects, and engineering experience easy to scan.' },
  { id: 'software', name: 'Software Developer Resume', layout: 'modern', description: 'A crisp format for software roles, tools, and shipped projects.' },
  { id: 'data', name: 'Data Analyst Resume', layout: 'minimal', description: 'A compact, ATS-friendly layout for analytical work and results.' },
  { id: 'electronics', name: 'Electronics & Communication', layout: 'technical', description: 'Highlight core ECE skills, lab work, and technical projects.' },
  { id: 'internship', name: 'Internship Resume', layout: 'sidebar', description: 'A student-friendly design for coursework, projects, and internships.' },
  { id: 'experienced', name: 'Experienced Professional', layout: 'professional', description: 'A formal layout for a deeper work history and career achievements.' },
]

function createInitialResume(user) {
  return {
    name: user?.name || '',
    title: user?.title || user?.profession || user?.specialization || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    website: user?.website || user?.portfolioUrl || '',
    linkedin: user?.linkedin || '',
    github: user?.github || '',
    summary: user?.summary || user?.bio || '',
    education: user?.education || user?.degree || '',
    experience: typeof user?.experience === 'string' ? user.experience : '',
    internships: typeof user?.internships === 'string' ? user.internships : '',
    projects: Array.isArray(user?.projects)
      ? user.projects.map((project) => `${project.name}: ${project.desc || ''}`).join('\n')
      : '',
    skills: Array.isArray(user?.skills) ? user.skills.join(', ') : user?.skills || '',
    certifications: Array.isArray(user?.certifications) ? user.certifications.join('\n') : user?.certifications || '',
    achievements: Array.isArray(user?.achievements) ? user.achievements.join('\n') : user?.achievements || '',
    extracurricular: typeof user?.extracurricular === 'string' ? user.extracurricular : '',
  }
}

function TextField({ label, name, value, onChange, multiline = false, rows = 3, placeholder = '' }) {
  const className = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span>
      {multiline ? (
        <textarea name={name} value={value} onChange={onChange} rows={rows} placeholder={placeholder} className={`${className} resize-y`} />
      ) : (
        <input name={name} value={value} onChange={onChange} placeholder={placeholder} className={className} />
      )}
    </label>
  )
}

export default function ResumeBuilder({ embedded = false }) {
  const { user } = useAuth()
  const initialResume = useMemo(() => createInitialResume(user), [user])
  const [formData, setFormData] = useState(initialResume)
  const [template, setTemplate] = useState('internship')
  const [step, setStep] = useState(2)
  const [page, setPage] = useState('editor')
  const [editorSection, setEditorSection] = useState(1)
  const [previewMode, setPreviewMode] = useState('desktop')
  const [previewFullscreen, setPreviewFullscreen] = useState(false)
  const [savedResumes, setSavedResumes] = useState([])
  const [activeResumeId, setActiveResumeId] = useState('')
  const [downloadCount, setDownloadCount] = useState(0)
  const [assistantRequest, setAssistantRequest] = useState('')
  const [assistantResult, setAssistantResult] = useState(null)
  const [assistantError, setAssistantError] = useState('')
  const [assisting, setAssisting] = useState(false)
  const [fontFamily, setFontFamily] = useState('sans')
  const [fontSize, setFontSize] = useState(14)
  const [lineSpacing, setLineSpacing] = useState(1.55)
  const [startMode, setStartMode] = useState('new')
  const [jobDescription, setJobDescription] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [analysisError, setAnalysisError] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [uploadedFile, setUploadedFile] = useState(null)
  const [enhancement, setEnhancement] = useState(null)
  const [enhancementError, setEnhancementError] = useState('')
  const [enhancing, setEnhancing] = useState(false)
  const [pdfCredits, setPdfCredits] = useState(0)
  const [buyingCredits, setBuyingCredits] = useState(false)
  const [paymentMessage, setPaymentMessage] = useState('')
  const [downloadMessage, setDownloadMessage] = useState('')
  const [watermarkForPrint, setWatermarkForPrint] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const savedKey = `justskill_saved_resumes_${user?.id || user?._id || 'guest'}`
  const downloadKey = `justskill_resume_downloads_${user?.id || user?._id || 'guest'}`

  useEffect(() => {
    try {
      const storedResumes = JSON.parse(localStorage.getItem(savedKey) || '[]')
      setSavedResumes(Array.isArray(storedResumes) ? storedResumes : [])
      setDownloadCount(Number(localStorage.getItem(downloadKey)) || 0)
    } catch {
      setSavedResumes([])
      setDownloadCount(0)
    }
  }, [savedKey, downloadKey])

  useEffect(() => {
    if (!user) {
      setPdfCredits(0)
      return undefined
    }
    let cancelled = false
    const token = localStorage.getItem('justskill_auth_token')
    fetch(`${API_BASE_URL}/payments/resume-pdf/credits`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then((response) => response.ok ? response.json() : { remainingCredits: 0 })
      .then((result) => { if (!cancelled) setPdfCredits(Number(result.remainingCredits) || 0) })
      .catch(() => { if (!cancelled) setPdfCredits(0) })
    return () => { cancelled = true }
  }, [user])

  const updateField = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))
    setAnalysis(null)
  }

  const resumeText = [
    formData.name,
    formData.title,
    formData.email,
    formData.phone,
    formData.location,
    formData.website,
    formData.linkedin,
    formData.github,
    formData.summary,
    formData.education,
    formData.experience,
    formData.internships,
    formData.projects,
    formData.skills,
    formData.certifications,
    formData.achievements,
    formData.extracurricular,
  ].filter(Boolean).join('\n')

  const saveCurrentResume = (resumeData = formData, savedAnalysis = analysis) => {
    const now = new Date().toISOString()
    const saved = {
      id: activeResumeId || (crypto.randomUUID?.() || `resume-${Date.now()}`),
      name: resumeData.name?.trim() || 'Untitled resume',
      title: resumeData.title?.trim() || 'Resume draft',
      template,
      formData: resumeData,
      analysis: savedAnalysis,
      updatedAt: now,
    }
    const updated = [saved, ...savedResumes.filter((item) => item.id !== saved.id)]
    setSavedResumes(updated)
    setActiveResumeId(saved.id)
    localStorage.setItem(savedKey, JSON.stringify(updated))
    return saved
  }

  const openSavedResume = (saved) => {
    setActiveResumeId(saved.id)
    setFormData(saved.formData || initialResume)
    setTemplate(saved.template || 'internship')
    setAnalysis(saved.analysis || null)
    setStep(2)
    setEditorSection(1)
    setPage('editor')
  }

  const duplicateResume = (saved) => {
    const copy = { ...saved, id: crypto.randomUUID?.() || `resume-${Date.now()}`, name: `${saved.name} copy`, formData: { ...saved.formData, name: `${saved.formData?.name || 'Your Name'} (Copy)` }, updatedAt: new Date().toISOString() }
    const updated = [copy, ...savedResumes]
    setSavedResumes(updated)
    localStorage.setItem(savedKey, JSON.stringify(updated))
  }

  const handleAssistantRequest = async (event) => {
    event.preventDefault()
    setAssistantError('')
    setAssistantResult(null)
    setAssisting(true)
    try {
      const token = localStorage.getItem('justskill_auth_token')
      const response = await fetch(`${API_BASE_URL}/resume/assist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ resume: formData, request: assistantRequest, jobDescription }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not complete the AI improvement.')
      setAssistantResult(result)
    } catch (error) {
      setAssistantError(error.message || 'Could not reach the AI resume assistant.')
    } finally {
      setAssisting(false)
    }
  }

  const applyAssistantDraft = () => {
    if (!assistantResult?.enhancedResume) return
    setFormData(assistantResult.enhancedResume)
    setAnalysis(null)
    setActiveResumeId('')
    setStep(2)
    setPage('editor')
  }

  const handleShareResume = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `${formData.name || 'Resume'} · JUSTSKILL`, text: resumeText })
      else {
        await navigator.clipboard.writeText(resumeText)
        setDownloadMessage('Resume text copied. You can paste it into a message or document.')
      }
    } catch { /* Sharing was dismissed or is unavailable. */ }
  }

  const handleAnalyze = async (event) => {
    event.preventDefault()
    setAnalysisError('')
    setAnalysis(null)
    setAnalyzing(true)
    try {
      const token = localStorage.getItem('justskill_auth_token')
      const response = await fetch(`${API_BASE_URL}/resume/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ resume: formData, jobDescription }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not analyze this resume. Please try again.')
      setAnalysis(result)
    } catch (error) {
      setAnalysisError(error.message || 'Could not reach the resume analysis service.')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleEnhance = async () => {
    if (!uploadedFile || !jobDescription.trim()) return
    if (uploadedFile.size > MAX_UPLOAD_BYTES) {
      setEnhancementError('Choose a resume file smaller than 8 MB.')
      return
    }
    setEnhancementError('')
    setEnhancement(null)
    setEnhancing(true)
    try {
      const token = localStorage.getItem('justskill_auth_token')
      const response = await fetch(`${API_BASE_URL}/resume/enhance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          fileName: uploadedFile.name,
          fileData: await fileToBase64(uploadedFile),
          jobDescription,
          template: TEMPLATES.find((item) => item.id === template)?.layout || 'professional',
        }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not enhance this resume. Please try again.')
      setEnhancement(result)
      setFormData(result.enhancedResume)
      setAnalysis(result)
    } catch (error) {
      setEnhancementError(error.message || 'Could not reach the resume enhancement service.')
    } finally {
      setEnhancing(false)
    }
  }

  const handleDownload = async () => {
    if (downloading) return
    setDownloading(true)
    setDownloadMessage('')
    const nextDownloadCount = downloadCount + 1
    setDownloadCount(nextDownloadCount)
    localStorage.setItem(downloadKey, String(nextDownloadCount))
    let cleanPdf = false
    let exportNotice = ''
    const token = localStorage.getItem('justskill_auth_token')
    if (token) {
      try {
        const response = await fetch(`${API_BASE_URL}/payments/resume-pdf/use-credit`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
        const result = await response.json().catch(() => ({}))
        if (response.ok) {
          cleanPdf = Boolean(result.consumed)
          setPdfCredits(Number(result.remainingCredits) || 0)
        } else {
          exportNotice = 'Could not verify PDF credits. This export will include the free watermark.'
        }
      } catch {
        exportNotice = 'Could not verify PDF credits. This export will include the free watermark.'
      }
    }

    setWatermarkForPrint(!cleanPdf)
    if (!cleanPdf) setDownloadMessage(exportNotice || 'Free PDF export includes a JUSTSKILL watermark.')
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      window.print()
      setDownloading(false)
    }))
  }

  const handleDocxDownload = (resumeData = formData) => {
    const blob = createDocxBlob(resumeData)
    const downloadUrl = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = downloadUrl
    anchor.download = `${(resumeData.name || 'justskill-resume').trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'justskill-resume'}.docx`
    anchor.click()
    URL.revokeObjectURL(downloadUrl)
    const nextDownloadCount = downloadCount + 1
    setDownloadCount(nextDownloadCount)
    localStorage.setItem(downloadKey, String(nextDownloadCount))
  }

  const handleBuyCredits = async () => {
    const token = localStorage.getItem('justskill_auth_token')
    if (!token) {
      setPaymentMessage('Sign in to purchase watermark-free PDF exports.')
      return
    }
    setBuyingCredits(true)
    setPaymentMessage('')
    try {
      const scriptLoaded = await loadRazorpayCheckout()
      if (!scriptLoaded || !window.Razorpay) throw new Error('Could not load secure checkout. Check your connection and try again.')
      const orderResponse = await fetch(`${API_BASE_URL}/payments/resume-pdf/order`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      const order = await orderResponse.json().catch(() => ({}))
      if (!orderResponse.ok) throw new Error(order.message || 'Could not start checkout.')

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'JUSTSKILL',
        description: '3 watermark-free resume PDFs',
        order_id: order.orderId,
        prefill: { name: user?.name || '', email: user?.email || '' },
        theme: { color: '#4f46e5' },
        handler: async (payment) => {
          try {
            const verifyResponse = await fetch(`${API_BASE_URL}/payments/resume-pdf/verify`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ orderId: order.orderId, paymentId: payment.razorpay_payment_id, signature: payment.razorpay_signature }),
            })
            const verification = await verifyResponse.json().catch(() => ({}))
            if (!verifyResponse.ok) throw new Error(verification.message || 'Payment could not be verified.')
            setPdfCredits(Number(verification.remainingCredits) || 0)
            setPaymentMessage('Payment verified. Your watermark-free PDF credits are ready.')
          } catch (error) {
            setPaymentMessage(error.message || 'Payment verification failed. Contact support if you were charged.')
          } finally {
            setBuyingCredits(false)
          }
        },
        modal: { ondismiss: () => setBuyingCredits(false) },
      })
      checkout.on('payment.failed', () => {
        setPaymentMessage('Payment did not complete. You have not been charged for this pack.')
        setBuyingCredits(false)
      })
      checkout.open()
    } catch (error) {
      setPaymentMessage(error.message || 'Could not start checkout.')
      setBuyingCredits(false)
    }
  }
  const selectedTemplate = TEMPLATES.find((item) => item.id === template)
  const templateLayout = selectedTemplate?.layout || 'professional'
  const editorSections = [
    { title: 'Personal Information', fields: ['name', 'email', 'phone', 'location', 'title', 'linkedin', 'github', 'website'] },
    { title: 'Professional Summary', fields: ['summary'] },
    { title: 'Education', fields: ['education'] },
    { title: 'Skills', fields: ['skills'] },
    { title: 'Work Experience', fields: ['experience'] },
    { title: 'Internships', fields: ['internships'] },
    { title: 'Projects', fields: ['projects'] },
    { title: 'Certifications', fields: ['certifications'] },
    { title: 'Achievements', fields: ['achievements'] },
    { title: 'Extracurricular', fields: ['extracurricular'] },
  ]
  const sectionHasContent = (index) => editorSections[index - 1]?.fields.some((field) => Boolean(String(formData[field] || '').trim()))

  return (
    <div className={embedded ? 'bg-transparent pb-6 text-slate-900' : 'min-h-screen bg-slate-50 px-4 pb-20 pt-24 text-slate-900 sm:px-6 lg:px-8'}>
      <div className="mx-auto max-w-none">
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 xl:flex-row xl:items-center">
          <div className="min-w-0">
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold text-blue-700"><FileText className="h-4 w-4"/><span>JUSTSKILL RESUME STUDIO</span></div>
            <h1 className="font-heading text-3xl font-bold text-slate-900 sm:text-4xl">Resume Builder</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">Create an ATS-friendly resume with AI assistance and stand out to recruiters.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3 xl:w-[420px] xl:shrink-0">{[{ label: 'Resumes', value: savedResumes.length, Icon: FileText, tone: 'blue' }, { label: 'Best ATS Score', value: savedResumes.reduce((best, item) => Math.max(best, Number(item.analysis?.score) || 0), Number(analysis?.score) || 0), suffix: '/100', Icon: CheckCircle2, tone: 'green' }, { label: 'Downloads', value: downloadCount, Icon: Download, tone: 'blue' }].map(({ label, value, suffix, Icon, tone }) => <article key={label} className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 shadow-sm sm:gap-3 sm:px-3"><span className={`hidden rounded-lg p-2 sm:inline-flex ${tone === 'green' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}><Icon className="h-4 w-4"/></span><span className="min-w-0"><span className="block truncate text-base font-extrabold text-slate-900 sm:text-lg">{value}{suffix || ''}</span><span className="block truncate text-[9px] font-medium text-slate-500 sm:text-[10px]">{label}</span></span></article>)}</div>
        </div>

        <nav aria-label="Resume workspace" className="mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
          {[
            { id: 'editor', label: 'Build Resume', Icon: FileText },
            { id: 'upload', label: 'Upload Resume', Icon: Upload },
            { id: 'assistant', label: 'AI Assistant', Icon: Sparkles },
            { id: 'checker', label: 'ATS Checker', Icon: CheckCircle2 },
            { id: 'templates', label: 'Templates', Icon: FileText },
            { id: 'saved', label: 'My Resumes', Icon: Bookmark },
          ].map(({ id, label, Icon }) => <button key={id} type="button" onClick={() => { setPage(id); if (id === 'editor') setStep(2); if (id === 'upload') setStartMode('enhance') }} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${page === id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}><Icon className="h-4 w-4"/>{label}</button>)}
        </nav>

        {page === 'upload' && <section className="grid items-start gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-700"><Upload className="h-3.5 w-3.5"/> UPLOAD &amp; ENHANCE</span>
            <h2 className="mt-3 text-xl font-bold text-slate-900">Use an existing resume</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">Upload a PDF, DOCX, or TXT. JUSTSKILL will tailor its content to a job description, calculate an ATS match score, and prepare an updated resume for download.</p>
            {!user && <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">Please <Link to="/login" className="font-bold underline">sign in</Link> to run resume enhancement.</p>}
            <label className="mt-5 block rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-blue-300 hover:bg-blue-50/40">
              <span className="mb-1 block text-sm font-semibold text-slate-800">Upload your resume</span>
              <span className="mb-3 block text-xs text-slate-500">PDF, DOCX, or TXT · maximum 8 MB</span>
              <input type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={(event) => { setUploadedFile(event.target.files?.[0] || null); setActiveResumeId(''); setEnhancement(null); setEnhancementError('') }} className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700" />
              {uploadedFile && <span className="mt-3 block truncate rounded-lg bg-white px-3 py-2 text-xs font-semibold text-blue-700">Selected: {uploadedFile.name}</span>}
            </label>
            <label className="mt-4 block text-xs font-semibold text-slate-700">Target job description<textarea value={jobDescription} onChange={(event) => { setJobDescription(event.target.value); setEnhancement(null); setAnalysis(null) }} rows={7} placeholder="Paste the job description to get a role-specific ATS score and resume improvements." className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-blue-500"/></label>
            <p className="mt-2 text-[10px] leading-relaxed text-slate-400">The ATS score and suggestions are AI estimates based on your uploaded resume and the role details. Review edits before applying.</p>
            {enhancementError && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{enhancementError}</p>}
            <button type="button" onClick={handleEnhance} disabled={!user || !uploadedFile || !jobDescription.trim() || enhancing} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><Sparkles className="h-4 w-4"/>{enhancing ? 'Analyzing and enhancing…' : 'Enhance Resume & Calculate ATS Score'}</button>
          </div>
          <div className="space-y-4">
            {enhancement ? <><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900">Enhancement report</h2><p className="mt-1 text-xs text-slate-500">Your score is based on the uploaded resume and target role.</p></div><span className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-extrabold text-emerald-700">{enhancement.score}/100 ATS</span></div><AnalysisResult result={enhancement}/><div className="mt-4 grid gap-2 sm:grid-cols-2"><button type="button" onClick={handleDownload} disabled={downloading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-3 text-xs font-bold text-white disabled:opacity-60"><Download className="h-4 w-4"/>{downloading ? 'Preparing PDF...' : 'Download Enhanced PDF'}</button><button type="button" onClick={() => handleDocxDownload(enhancement.enhancedResume)} className="rounded-xl border border-slate-200 px-3 py-3 text-xs font-bold text-slate-700">Export Enhanced DOCX</button><button type="button" onClick={() => saveCurrentResume(enhancement.enhancedResume, enhancement)} className="rounded-xl border border-blue-200 px-3 py-3 text-xs font-bold text-blue-700 sm:col-span-2">Save Enhanced Resume with ATS Score</button></div><button type="button" onClick={() => { setFormData(enhancement.enhancedResume); setAnalysis(enhancement); setPage('editor'); setStep(2); setEditorSection(1) }} className="mt-2 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-xs font-bold text-emerald-700">Continue editing in Resume Builder</button></div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-sm font-bold text-slate-900">Enhanced resume preview</h3><p className="mt-1 text-xs text-slate-500">The PDF export will use this resume content.</p><button type="button" onClick={() => { setFormData(enhancement.enhancedResume); setAnalysis(enhancement); setPage('editor'); setStep(2) }} className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">Open live preview</button></div></> : <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><span className="rounded-2xl bg-blue-50 p-4 text-blue-600"><FileText className="h-7 w-7"/></span><h2 className="mt-4 text-base font-bold text-slate-900">Your ATS score and improvements will appear here</h2><p className="mt-2 max-w-md text-xs leading-relaxed text-slate-500">Upload your resume, paste a job description, and run the AI enhancement to see your match score, missing keywords, formatting feedback, and download options.</p></div>}
          </div>
        </section>}

        {page === 'home' && <section className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#25245b] via-[#413a91] to-[#6755d9] p-6 text-white shadow-lg sm:p-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-200">Your career toolkit</p><h2 className="mt-2 text-2xl font-extrabold text-white">Turn your experience into your next opportunity.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-indigo-100">Create a polished, job-specific resume, get evidence-based feedback, and keep every draft in one workspace.</p></div><button type="button" onClick={() => { setStep(1); setPage('editor') }} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-bold text-indigo-700">Create a resume <ArrowRight className="h-4 w-4"/></button></div></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{ label: 'Total resumes', value: savedResumes.length, note: 'Saved to this account', Icon: FileText }, { label: 'Last updated', value: savedResumes[0]?.updatedAt ? new Date(savedResumes[0].updatedAt).toLocaleDateString() : '—', note: savedResumes[0]?.name || 'Save a draft to track it here', Icon: Clock3 }, { label: 'ATS score', value: savedResumes[0]?.analysis?.score != null ? `${savedResumes[0].analysis.score}/100` : analysis?.score != null ? `${analysis.score}/100` : 'Not checked', note: 'From your latest AI review', Icon: SlidersHorizontal }, { label: 'Download history', value: downloadCount, note: 'PDF export requests', Icon: Download }].map(({ label, value, note, Icon }) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between"><span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><Icon className="h-4 w-4"/></span><span className="text-lg font-extrabold text-slate-900">{value}</span></div><p className="mt-3 text-xs font-bold text-slate-800">{label}</p><p className="mt-1 truncate text-[10px] text-slate-500">{note}</p></article>)}</div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{[
            { title: 'Create Resume', text: 'Build a professional resume from scratch.', Icon: Plus, action: () => { setStartMode('new'); setStep(1); setPage('editor') }, tone: 'indigo' },
            { title: 'AI Resume Builder', text: 'Improve summaries, bullets, and job relevance with AI.', Icon: Sparkles, action: () => setPage('assistant'), tone: 'violet' },
            { title: 'Upload Resume', text: 'Upload a PDF, DOCX, or TXT and tailor it to a role.', Icon: Upload, action: () => { setStartMode('enhance'); setPage('upload') }, tone: 'blue' },
            { title: 'Resume Checker', text: 'Get a real analysis of your resume against a job description.', Icon: Search, action: () => setPage('checker'), tone: 'emerald' },
          ].map(({ title, text, Icon, action, tone }) => <button key={title} type="button" onClick={action} className="dashboard-interactive-card rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm"><span className={`inline-flex rounded-xl p-2.5 ${tone === 'indigo' ? 'bg-indigo-50 text-indigo-600' : tone === 'violet' ? 'bg-violet-50 text-violet-600' : tone === 'blue' ? 'bg-sky-50 text-sky-600' : 'bg-emerald-50 text-emerald-600'}`}><Icon className="h-5 w-5"/></span><h3 className="mt-4 text-sm font-bold text-slate-900">{title}</h3><p className="mt-1 text-xs leading-relaxed text-slate-500">{text}</p><span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-indigo-600">Open <ArrowRight className="h-3.5 w-3.5"/></span></button>)}</div>
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]"><section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-base font-bold text-slate-900">Recently updated</h2><p className="mt-1 text-xs text-slate-500">Pick up where you left off.</p></div><button type="button" onClick={() => setPage('saved')} className="text-xs font-bold text-indigo-600">View saved <ArrowRight className="ml-1 inline h-3.5 w-3.5"/></button></div>{savedResumes.length ? <div className="mt-3 divide-y divide-slate-100">{savedResumes.slice(0, 4).map((saved) => <button type="button" key={saved.id} onClick={() => openSavedResume(saved)} className="flex w-full items-center gap-3 py-3 text-left"><span className="rounded-xl bg-slate-100 p-2.5 text-slate-600"><FileText className="h-4 w-4"/></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-slate-800">{saved.name}</span><span className="mt-1 block text-[10px] text-slate-500">{saved.title} · Updated {new Date(saved.updatedAt).toLocaleDateString()}</span></span><ArrowRight className="h-4 w-4 text-slate-400"/></button>)}</div> : <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">Your saved resumes will appear here. Start a draft and choose Save resume.</p>}</section><section className="rounded-3xl border border-indigo-100 bg-indigo-50/70 p-5"><span className="inline-flex items-center gap-2 text-xs font-bold text-indigo-700"><Sparkles className="h-4 w-4"/> JOB-SPECIFIC OPTIMIZATION</span><h2 className="mt-3 text-sm font-bold text-slate-900">Tailor your resume to a real role</h2><p className="mt-2 text-xs leading-relaxed text-slate-600">Paste a job description to compare required skills, find missing keywords, and generate a truthful targeted draft.</p><button type="button" onClick={() => setPage('assistant')} className="mt-4 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-bold text-white">Optimize for a job <ArrowRight className="ml-1 inline h-3.5 w-3.5"/></button></section></div>
        </section>}

        {page === 'saved' && <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-slate-900">My saved resumes</h2><p className="mt-1 text-xs text-slate-500">Drafts are saved in this browser for your account.</p></div><button type="button" onClick={() => { setStep(1); setPage('editor') }} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-bold text-white"><Plus className="h-4 w-4"/>New resume</button></div>{savedResumes.length ? <div className="mt-5 grid gap-3 md:grid-cols-2">{savedResumes.map((saved) => <article key={saved.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-bold text-slate-900">{saved.name}</h3><p className="mt-1 text-xs text-slate-500">{saved.title} · {new Date(saved.updatedAt).toLocaleDateString()}</p></div><span className="rounded-lg bg-indigo-50 px-2 py-1 text-[10px] font-semibold text-indigo-700">{TEMPLATES.find((item) => item.id === saved.template)?.name || 'Resume'}</span></div><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => openSavedResume(saved)} className="rounded-lg bg-slate-900 px-3 py-2 text-[11px] font-bold text-white">Open</button><button type="button" onClick={() => duplicateResume(saved)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-700"><Copy className="h-3.5 w-3.5"/>Duplicate</button><button type="button" onClick={() => { const updated = savedResumes.filter((item) => item.id !== saved.id); setSavedResumes(updated); localStorage.setItem(savedKey, JSON.stringify(updated)) }} className="rounded-lg border border-rose-200 px-3 py-2 text-[11px] font-semibold text-rose-700">Delete</button></div></article>)}</div> : <p className="mt-5 rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">No saved resumes yet.</p>}</section>}

        {page === 'templates' && <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="text-xl font-bold text-slate-900">Choose a resume template</h2><p className="mt-1 text-xs text-slate-500">Select a format and continue editing in the live preview.</p><div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{TEMPLATES.map((item) => <button key={item.id} type="button" onClick={() => { setTemplate(item.id); setStep(2); setPage('editor') }} className={`rounded-2xl border p-4 text-left transition ${template === item.id ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50'}`}><span className="mb-3 flex h-24 items-center gap-2 rounded-xl border border-slate-200 bg-white p-3"><span className={`h-full w-1/4 rounded ${item.layout === 'sidebar' ? 'bg-slate-800' : 'bg-indigo-100'}`}/><span className="flex-1 space-y-2"><span className="block h-2 w-4/5 rounded bg-slate-300"/><span className="block h-1.5 w-full rounded bg-slate-200"/><span className="block h-1.5 w-5/6 rounded bg-slate-200"/><span className="block h-1.5 w-3/4 rounded bg-slate-200"/></span></span><span className="text-sm font-bold text-slate-900">{item.name}</span><span className="mt-1 block text-xs leading-relaxed text-slate-500">{item.description}</span></button>)}</div></section>}

        {page === 'assistant' && <section className="grid items-start gap-5 lg:grid-cols-[0.9fr_1.1fr]"><form onSubmit={handleAssistantRequest} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-[10px] font-bold text-indigo-700"><Sparkles className="h-3.5 w-3.5"/> AI RESUME ASSISTANT</span><h2 className="mt-4 text-lg font-bold text-slate-900">What would you like to improve?</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">Ask for a professional summary, stronger achievement bullets, missing skills, keywords, or job-specific edits. Suggestions use your draft and preserve your facts.</p><label className="mt-4 block text-xs font-semibold text-slate-700">Improvement request<textarea value={assistantRequest} onChange={(event) => setAssistantRequest(event.target.value)} rows={4} maxLength={1200} placeholder={'Example: Rewrite “Made a website using React” as a concise achievement bullet. Do not add metrics I did not provide.'} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"/></label><label className="mt-3 block text-xs font-semibold text-slate-700">Target job description <span className="font-normal text-slate-400">(optional)</span><textarea value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} rows={5} placeholder="Paste a job description for tailored keywords and skill suggestions." className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"/></label>{assistantError && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{assistantError}</p>}<button type="submit" disabled={!assistantRequest.trim() || assisting} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white disabled:opacity-50"><WandSparkles className="h-4 w-4"/>{assisting ? 'Improving your draft…' : 'Generate suggestions'}</button><p className="mt-3 text-[10px] leading-relaxed text-slate-400">Review all AI edits carefully. The assistant will not add unsupported qualifications or results.</p></form><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">{assistantResult ? <><h2 className="text-lg font-bold text-slate-900">Assistant suggestions</h2><p className="mt-2 text-sm leading-relaxed text-slate-600">{assistantResult.summary}</p>{assistantResult.recommendations?.length > 0 && <ul className="mt-4 space-y-2">{assistantResult.recommendations.map((item, index) => <li key={index} className="flex gap-2 text-xs leading-relaxed text-slate-600"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"/>{item}</li>)}</ul>}<div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4"><h3 className="text-xs font-bold text-slate-800">Suggested professional summary</h3><p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600">{assistantResult.enhancedResume?.summary || 'No summary was generated. Try requesting a summary using your current experience.'}</p><h3 className="mt-4 text-xs font-bold text-slate-800">Updated experience and projects</h3><p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600">{[assistantResult.enhancedResume?.experience, assistantResult.enhancedResume?.internships, assistantResult.enhancedResume?.projects].filter(Boolean).join('\n\n') || 'No experience edits suggested.'}</p></div><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={applyAssistantDraft} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white">Apply suggestions to draft</button><button type="button" onClick={() => saveCurrentResume(assistantResult.enhancedResume, null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700">Save this version</button></div></> : <div className="flex min-h-72 flex-col items-center justify-center text-center"><span className="rounded-2xl bg-indigo-50 p-4 text-indigo-600"><WandSparkles className="h-6 w-6"/></span><h2 className="mt-4 text-sm font-bold text-slate-900">Your tailored suggestions will appear here</h2><p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500">For example: “Developed a responsive web application using React, improving usability through reusable components and optimized frontend architecture.”</p></div>}</div></section>}

        {page === 'checker' && <section className="space-y-5"><div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700"><Search className="h-3.5 w-3.5"/> RESUME CHECKER</span><h2 className="mt-3 text-xl font-bold text-slate-900">Check your resume against a real role</h2><p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">The score and feedback below come from the configured AI analysis of your resume and the job description you provide. No sample scores are shown.</p></div><button type="button" onClick={() => { setPage('editor'); setStep(2) }} className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700">Edit resume</button></div><label className="mt-5 block text-xs font-semibold text-slate-700">Target job description<textarea value={jobDescription} onChange={(event) => { setJobDescription(event.target.value); setAnalysis(null) }} rows={6} placeholder="Paste the job description to get a job-specific score and recommendations." className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"/></label>{analysisError && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{analysisError}</p>}<button type="button" onClick={() => handleAnalyze({ preventDefault() {} })} disabled={!resumeText.trim() || !jobDescription.trim() || analyzing} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white disabled:opacity-50"><Search className="h-4 w-4"/>{analyzing ? 'Analyzing…' : 'Analyze resume'}</button></div>{analysis && <AnalysisResult result={analysis}/>}</section>}

        {page === 'editor' && step === 1 && (
        <>
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-1 text-sm font-bold text-slate-900">1. How would you like to start?</h2>
          <p className="mb-4 text-xs text-slate-500">Choose the path that fits you. You can still edit the result later.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => setStartMode('new')} aria-pressed={startMode === 'new'} className={`rounded-xl border p-4 text-left transition ${startMode === 'new' ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-slate-300'}`}>
              <span className="block text-sm font-semibold text-slate-900">Build a new resume</span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-500">Start with a template and enter your details step by step.</span>
            </button>
            <button type="button" onClick={() => setStartMode('enhance')} aria-pressed={startMode === 'enhance'} className={`rounded-xl border p-4 text-left transition ${startMode === 'enhance' ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-slate-300'}`}>
              <span className="block text-sm font-semibold text-slate-900">Enhance an existing resume</span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-500">Upload your resume, add a job description, and get an ATS-focused version.</span>
            </button>
          </div>
        </section>
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Choose a template</h2>
              <p className="mt-1 text-xs text-slate-500">Select the layout for your new or enhanced resume.</p>
            </div>
            <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:inline">{selectedTemplate?.name}</span>
          </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {TEMPLATES.map((item) => (
            <button key={item.id} type="button" onClick={() => setTemplate(item.id)} aria-pressed={template === item.id} className={`rounded-xl border p-3 text-left transition ${template === item.id ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
              <div className="mb-3 flex h-14 gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5">
                {item.layout === 'sidebar' && <span className="w-1/3 rounded-sm bg-slate-800" />}
                <span className="flex-1 space-y-1.5 py-1">
                  <span className="block h-1.5 w-3/4 rounded bg-indigo-200" />
                  <span className="block h-1 w-full rounded bg-slate-200" />
                  <span className="block h-1 w-5/6 rounded bg-slate-200" />
                  <span className="block h-1 w-2/3 rounded bg-slate-200" />
                </span>
              </div>
              <span className={`block text-xs font-bold ${template === item.id ? 'text-indigo-900' : 'text-slate-900'}`}>{item.name}</span>
              <span className="mt-1 block text-[10px] leading-relaxed text-slate-500">{item.description}</span>
            </button>
          ))}
        </div>
          <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
            <button type="button" onClick={() => setStep(startMode === 'new' ? 2 : 3)} className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700">{startMode === 'new' ? 'Continue to details' : 'Continue to upload resume'}</button>
          </div>
        </section>
        </>
        )}

        {page === 'editor' && step > 1 && (
        <div className={`grid items-start gap-4 ${previewFullscreen ? 'lg:grid-cols-1' : 'lg:grid-cols-2'}`}>
          {!previewFullscreen && <div className="space-y-5">
            {step === 2 && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5"><h2 className="text-base font-bold text-slate-900">Build Your Resume</h2><button type="button" onClick={() => setPage('templates')} className="text-[11px] font-semibold text-blue-700">{selectedTemplate?.name} · Change template</button></div>
              <div className="grid min-h-[540px] lg:grid-cols-[205px_minmax(0,1fr)]">
                <nav aria-label="Resume sections" className="border-b border-slate-200 p-2 lg:border-b-0 lg:border-r lg:p-2.5">{editorSections.map((item, index) => { const itemNumber = index + 1; const active = editorSection === itemNumber; const complete = sectionHasContent(itemNumber); return <button type="button" key={item.title} onClick={() => setEditorSection(itemNumber)} className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[11px] font-semibold transition ${active ? 'bg-blue-50 text-blue-800' : 'text-slate-700 hover:bg-slate-50'}`}><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] ${active ? 'border-blue-600 bg-blue-600 text-white' : complete ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-slate-300 bg-white text-slate-600'}`}>{complete && !active ? <CheckCircle2 className="h-4 w-4"/> : itemNumber}</span><span className="min-w-0 flex-1 truncate">{item.title}</span></button> })}</nav>
                <div className="flex min-w-0 flex-col p-4 sm:p-5">
                  <div className="mb-4"><h3 className="text-lg font-bold text-slate-900">{editorSections[editorSection - 1]?.title}</h3><p className="mt-1 text-xs text-slate-500">{editorSection === 1 ? 'Add your basic details for the resume header.' : 'Add details that help recruiters understand your experience and strengths.'}</p></div>
                  {editorSection === 1 && <div className="grid gap-3 sm:grid-cols-2"><TextField label="Full Name *" name="name" value={formData.name} onChange={updateField}/><TextField label="Professional Title" name="title" value={formData.title} onChange={updateField} placeholder="e.g. B.Tech ECE Student"/><TextField label="Email *" name="email" value={formData.email} onChange={updateField}/><TextField label="Phone *" name="phone" value={formData.phone} onChange={updateField}/><TextField label="Location" name="location" value={formData.location} onChange={updateField} placeholder="City, state"/><TextField label="LinkedIn (optional)" name="linkedin" value={formData.linkedin} onChange={updateField}/><TextField label="GitHub (optional)" name="github" value={formData.github} onChange={updateField}/><TextField label="Portfolio (optional)" name="website" value={formData.website} onChange={updateField}/></div>}
                  {editorSection === 2 && <TextField label="Professional Summary" name="summary" value={formData.summary} onChange={updateField} multiline rows={10} placeholder="A concise introduction to your experience, strengths, and career focus."/>}
                  {editorSection === 3 && <TextField label="Education Details" name="education" value={formData.education} onChange={updateField} multiline rows={10} placeholder="University, degree, specialization, dates, grades, and relevant coursework."/>}
                  {editorSection === 4 && <TextField label="Technical Skills" name="skills" value={formData.skills} onChange={updateField} multiline rows={10} placeholder="C/C++, Python, React, embedded systems… Separate skills with commas or new lines."/>}
                  {editorSection === 5 && <TextField label="Work Experience" name="experience" value={formData.experience} onChange={updateField} multiline rows={10} placeholder="One role per block: title, organization, dates, responsibilities, and achievement bullets."/>}
                  {editorSection === 6 && <TextField label="Internships" name="internships" value={formData.internships} onChange={updateField} multiline rows={10} placeholder="Role, organization, dates, technologies, responsibilities, and outcomes."/>}
                  {editorSection === 7 && <TextField label="Projects" name="projects" value={formData.projects} onChange={updateField} multiline rows={10} placeholder="Project name, tools, what you built, and measurable outcome if known."/>}
                  {editorSection === 8 && <TextField label="Certifications" name="certifications" value={formData.certifications} onChange={updateField} multiline rows={10} placeholder="Add one certification per line, with issuer and date if useful."/>}
                  {editorSection === 9 && <TextField label="Achievements" name="achievements" value={formData.achievements} onChange={updateField} multiline rows={10} placeholder="Awards, recognition, publications, and accomplishments. Keep claims accurate."/>}
                  {editorSection === 10 && <TextField label="Extracurricular Activities" name="extracurricular" value={formData.extracurricular} onChange={updateField} multiline rows={10} placeholder="Clubs, volunteering, leadership roles, and relevant activities."/>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4"><button type="button" disabled={editorSection === 1} onClick={() => setEditorSection((current) => Math.max(1, current - 1))} className="rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 disabled:opacity-40">Previous</button><div className="flex gap-2"><button type="button" onClick={saveCurrentResume} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700"><Bookmark className="h-4 w-4"/>Save Resume</button>{editorSection < editorSections.length ? <button type="button" onClick={() => setEditorSection((current) => Math.min(editorSections.length, current + 1))} className="rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white">Next: {editorSections[editorSection]?.title} <ArrowRight className="ml-1 inline h-3.5 w-3.5"/></button> : <button type="button" onClick={() => { saveCurrentResume(); setPage('checker') }} className="rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white">Finish &amp; Check ATS <ArrowRight className="ml-1 inline h-3.5 w-3.5"/></button>}</div></div>
                </div>
              </div>
            </section>
            )}

            {step === 3 && (
            <form onSubmit={handleAnalyze} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><Sparkles className="h-4 w-4" /></div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{startMode === 'enhance' ? 'Enhance your existing resume' : '3. AI review & enhancement'}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{startMode === 'enhance' ? 'Upload your current resume and a job description to get a tailored version.' : 'Compare your draft with a role or upload a resume to tailor it.'}</p>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">Add a job description to review your current draft, or upload a resume to get tailored edits.</p>
              {!user && <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">Please <Link to="/login" className="font-bold underline">sign in</Link> to run the AI review.</p>}
              <label className="block rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5 transition hover:border-indigo-300 hover:bg-indigo-50/40">
                <span className="mb-1 block text-xs font-semibold text-slate-700">Upload an existing resume</span>
                <span className="mb-3 block text-[11px] text-slate-500">PDF, DOCX, or TXT · up to 8 MB · processed for this request only</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  onChange={(event) => {
                    setUploadedFile(event.target.files?.[0] || null)
                    setEnhancement(null)
                    setEnhancementError('')
                  }}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                />
                {uploadedFile && <span className="mt-2 block truncate text-[11px] font-medium text-indigo-700">Selected: {uploadedFile.name}</span>}
              </label>
              <TextField label="Target job description" name="jobDescription" value={jobDescription} onChange={(event) => { setJobDescription(event.target.value); setAnalysis(null); setEnhancement(null) }} multiline rows={5} placeholder="Paste the complete job description here." />
              <p className="text-[10px] leading-relaxed text-slate-400">Your resume and job description go to the configured AI provider. Scores are estimates; review all edits for accuracy.</p>
              {analysisError && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{analysisError}</p>}
              {startMode === 'new' && <button type="submit" disabled={!user || analyzing || !resumeText.trim() || !jobDescription.trim()} className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
                <WandSparkles className="h-4 w-4" />
                {analyzing ? 'Reviewing your resume…' : 'Check ATS match'}
              </button>}
              {uploadedFile && <button type="button" onClick={handleEnhance} disabled={!user || enhancing || !jobDescription.trim()} className="flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50">
                <Sparkles className="h-4 w-4" />
                {enhancing ? 'Enhancing your resume…' : 'Enhance uploaded resume'}
              </button>}
              {analysis && <AnalysisResult result={analysis} />}
              {enhancementError && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{enhancementError}</p>}
              {enhancement && <div className="space-y-3"><AnalysisResult result={enhancement} /><div className="grid gap-2 sm:grid-cols-2"><button type="button" onClick={handleDownload} disabled={downloading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"><Download className="h-4 w-4"/>{downloading ? 'Preparing PDF...' : 'Download Enhanced Resume PDF'}</button><button type="button" onClick={() => handleDocxDownload(enhancement.enhancedResume)} className="rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700">Export Enhanced Resume DOCX</button><button type="button" onClick={() => saveCurrentResume(enhancement.enhancedResume, enhancement)} className="rounded-xl border border-blue-200 bg-white py-3 text-sm font-bold text-blue-700 sm:col-span-2">Save Enhanced Resume with ATS Score</button></div><button type="button" onClick={() => { setFormData(enhancement.enhancedResume); setAnalysis(enhancement); setStartMode('new'); setStep(2); setEditorSection(1) }} className="w-full rounded-xl border border-emerald-200 bg-emerald-50 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100">Continue editing enhanced resume</button></div>}
              <button type="button" onClick={() => setStep(startMode === 'enhance' ? 1 : 2)} className="w-full rounded-lg border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">{startMode === 'enhance' ? 'Back to template selection' : 'Back to details'}</button>
            </form>
            )}
          </div>}

          <div className={previewFullscreen ? 'fixed inset-3 z-50 overflow-auto bg-slate-100 p-3 sm:inset-6 sm:p-5' : 'lg:sticky lg:top-24'}>
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
              <div>
                <div className="flex flex-wrap items-center gap-2"><h2 className="text-base font-bold text-slate-900">Resume Preview</h2><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700">✦ ATS Friendly</span></div>
                <p className="mt-1 text-xs text-slate-500">{selectedTemplate?.name} · updates as you type</p>
              </div>
              <div className="flex items-center gap-1.5"><button type="button" aria-label="Desktop preview" onClick={() => setPreviewMode('desktop')} className={`rounded-lg border p-2 ${previewMode === 'desktop' ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-600'}`}><Monitor className="h-4 w-4"/></button><button type="button" aria-label="Mobile preview" onClick={() => setPreviewMode('mobile')} className={`rounded-lg border p-2 ${previewMode === 'mobile' ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-600'}`}><Smartphone className="h-4 w-4"/></button><button type="button" aria-label={previewFullscreen ? 'Exit full screen' : 'Full screen preview'} onClick={() => setPreviewFullscreen((value) => !value)} className="rounded-lg border border-slate-200 p-2 text-slate-600"><Maximize2 className="h-4 w-4"/></button></div>
            </div>

            <div className="mb-4 grid gap-3 rounded-xl bg-slate-50 p-3 print:hidden sm:grid-cols-3"><label className="text-[10px] font-semibold text-slate-600">Font<select value={fontFamily} onChange={(event) => setFontFamily(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"><option value="sans">Modern sans</option><option value="serif">Classic serif</option><option value="mono">Monospace</option></select></label><label className="text-[10px] font-semibold text-slate-600">Font size<select value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"><option value={12}>Compact</option><option value={14}>Standard</option><option value={16}>Comfortable</option></select></label><label className="text-[10px] font-semibold text-slate-600">Line spacing<select value={lineSpacing} onChange={(event) => setLineSpacing(Number(event.target.value))} className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"><option value={1.35}>Compact</option><option value={1.55}>Standard</option><option value={1.75}>Relaxed</option></select></label></div>

            <div className="mb-4 flex flex-col gap-3 rounded-xl bg-slate-50 p-3.5 print:hidden sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-800">{pdfCredits > 0 ? `${pdfCredits} watermark-free PDF ${pdfCredits === 1 ? 'export' : 'exports'} remaining` : 'Free PDF exports include a small JUSTSKILL watermark.'}</p>
                <p className="mt-1 text-[11px] text-slate-500">Purchase three clean PDF exports for ₹99.</p>
              </div>
              {user ? (
                <button type="button" onClick={handleBuyCredits} disabled={buyingCredits} className="shrink-0 rounded-lg border border-indigo-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-wait disabled:opacity-60">
                  {buyingCredits ? 'Opening secure checkout...' : 'Get 3 PDFs · ₹99'}
                </button>
              ) : <Link to="/login" className="shrink-0 rounded-lg border border-indigo-200 bg-white px-3.5 py-2.5 text-center text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50">Sign in to buy</Link>}
            </div>
            {paymentMessage && <p role="status" className="mb-3 rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-800 print:hidden">{paymentMessage}</p>}
            {downloadMessage && <p role="status" className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 print:hidden">{downloadMessage}</p>}

            <article style={{ fontFamily: fontFamily === 'serif' ? 'Georgia, serif' : fontFamily === 'mono' ? 'ui-monospace, monospace' : 'Arial, sans-serif', fontSize: `${fontSize}px`, lineHeight: lineSpacing }} className={`resume-print-area mx-auto aspect-[210/297] min-h-[750px] w-full ${previewMode === 'mobile' ? 'max-w-[360px]' : 'max-w-[540px]'} overflow-auto rounded-lg border border-slate-200 bg-white text-slate-800 shadow-sm ${templateLayout === 'sidebar' ? 'p-0' : 'px-7 py-8 sm:px-12 sm:py-12'} ${templateLayout} ${templateLayout === 'technical' ? 'text-[13px] leading-snug' : ''} ${templateLayout === 'minimal' ? 'font-mono text-[12px]' : ''}`}>
              {templateLayout === 'sidebar' ? (
                <div className="grid min-h-[750px] grid-cols-[34%_66%]">
                  <aside className="bg-slate-900 px-5 py-8 text-white sm:px-8 sm:py-10">
                    <AsideResumeSection title="Contact">
                      {formData.location && <p><span className="block text-[9px] uppercase tracking-wider text-slate-400">Address</span>{formData.location}</p>}
                      {formData.phone && <p><span className="block text-[9px] uppercase tracking-wider text-slate-400">Phone</span>{formData.phone}</p>}
                      {formData.email && <p className="break-all"><span className="block text-[9px] uppercase tracking-wider text-slate-400">Email</span>{formData.email}</p>}
                      {formData.website && <p className="break-all"><span className="block text-[9px] uppercase tracking-wider text-slate-400">Website</span>{formData.website}</p>}
                      {formData.linkedin && <p className="break-all"><span className="block text-[9px] uppercase tracking-wider text-slate-400">LinkedIn</span>{formData.linkedin}</p>}
                    </AsideResumeSection>
                    <AsideResumeSection title="Skills">
                      {formData.skills.split(/[,\n]/).map((skill) => skill.trim()).filter(Boolean).map((skill, index) => <p key={`${skill}-${index}`}>{skill}</p>)}
                    </AsideResumeSection>
                    <AsideResumeSection title="Certifications">
                      {formData.certifications.split('\n').map((item) => item.trim()).filter(Boolean).map((item, index) => <p key={`${item}-${index}`}>{item}</p>)}
                    </AsideResumeSection>
                  </aside>
                  <main className="px-6 py-8 sm:px-10 sm:py-10">
                    <header className="border-b border-slate-300 pb-5">
                      <h2 className="break-words text-3xl font-bold tracking-tight text-slate-900">{formData.name || 'Your Name'}</h2>
                      {formData.title && <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-indigo-700">{formData.title}</p>}
                    </header>
                    <ResumeSection title="Profile" content={formData.summary} template={templateLayout} />
                    <ResumeSection title="Work History" content={formData.experience} template={templateLayout} />
                    <ResumeSection title="Internships" content={formData.internships} template={templateLayout} />
                    <ResumeSection title="Education" content={formData.education} template={templateLayout} />
                    <ResumeSection title="Projects" content={formData.projects} template={templateLayout} />
                    <ResumeSection title="Achievements" content={formData.achievements} template={templateLayout} />
                    <ResumeSection title="Extracurricular Activities" content={formData.extracurricular} template={templateLayout} />
                    {!resumeText.trim() && <p className="mt-10 text-center text-sm text-slate-400">Fill in the form to preview your resume.</p>}
                  </main>
                </div>
              ) : (
                <>
              <header className={`border-b pb-5 ${templateLayout === 'modern' ? 'border-indigo-500' : 'border-slate-800'}`}>
                <h2 className={`break-words text-3xl font-bold tracking-tight ${templateLayout === 'professional' ? 'font-serif' : ''}`}>{formData.name || 'Your Name'}</h2>
                {formData.title && <p className="mt-1 text-sm font-semibold text-indigo-700">{formData.title}</p>}
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                  {[formData.email, formData.phone, formData.location, formData.website, formData.linkedin, formData.github].filter(Boolean).map((item) => <span key={item}>{item}</span>)}
                </div>
              </header>

              <ResumeSection title="Professional Summary" content={formData.summary} template={templateLayout} />
              <ResumeSection title="Education" content={formData.education} template={templateLayout} />
              <ResumeSection title="Technical Skills" content={formData.skills} template={templateLayout} />
              <ResumeSection title="Work Experience" content={formData.experience} template={templateLayout} />
              <ResumeSection title="Internships" content={formData.internships} template={templateLayout} />
              <ResumeSection title="Projects" content={formData.projects} template={templateLayout} />
              <ResumeSection title="Certifications" content={formData.certifications} template={templateLayout} />
              <ResumeSection title="Achievements" content={formData.achievements} template={templateLayout} />
              <ResumeSection title="Extracurricular Activities" content={formData.extracurricular} template={templateLayout} />
              {!resumeText.trim() && <p className="mt-10 text-center text-sm text-slate-400">Fill in the form to preview your resume.</p>}
                </>
              )}
              {watermarkForPrint && <div className="resume-watermark">Enhanced with JUSTSKILL</div>}
            </article>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 print:hidden">
              <div className="flex items-center gap-2 text-[11px] text-slate-500"><button type="button" aria-label="Previous preview page" className="rounded-lg border border-slate-200 p-2 text-slate-500" disabled><ArrowRight className="h-3.5 w-3.5 rotate-180"/></button><span>Page 1 of 1</span><button type="button" aria-label="Next preview page" className="rounded-lg border border-slate-200 p-2 text-slate-500" disabled><ArrowRight className="h-3.5 w-3.5"/></button></div>
              <div className="flex flex-wrap gap-2"><button type="button" onClick={handleDownload} disabled={downloading} className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3.5 py-2.5 text-xs font-bold text-blue-700 disabled:opacity-60"><Download className="h-4 w-4"/>{downloading ? 'Preparing PDF...' : 'Download PDF'}</button><button type="button" onClick={saveCurrentResume} className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3.5 py-2.5 text-xs font-bold text-blue-700"><Bookmark className="h-4 w-4"/>Save Resume</button><button type="button" onClick={handleDocxDownload} className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600">Export DOCX</button></div>
            </div>
            </section>
          </div>
        </div>
        )}
      </div>
    </div>
  )
}

function ResumeSection({ title, content, template }) {
  if (!content?.trim()) return null
  const headingStyle = template === 'modern'
    ? 'border-indigo-200 text-indigo-800'
    : template === 'minimal'
      ? 'border-slate-300 text-slate-700 tracking-normal'
      : 'border-slate-200 text-slate-900'
  return (
    <section className="mt-6 break-inside-avoid">
      <h3 className={`mb-2 border-b pb-1 text-xs font-bold uppercase tracking-wider ${headingStyle}`}>{title}</h3>
      <p className="whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">{content}</p>
    </section>
  )
}

function AsideResumeSection({ title, children }) {
  const items = React.Children.toArray(children).filter(Boolean)
  if (!items.length) return null
  return (
    <section className="mt-7 first:mt-0">
      <h3 className="mb-2 border-b border-white/30 pb-1 text-xs font-bold uppercase tracking-wider text-white">{title}</h3>
      <div className="space-y-1.5 break-words text-[11px] leading-relaxed text-slate-200">{items}</div>
    </section>
  )
}

function AnalysisResult({ result }) {
  const score = Number(result.score)
  const parameterScores = result.parameterScores || {}
  const scoreLabels = [['Formatting', parameterScores.formatting], ['Skills match', parameterScores.skillsMatch], ['Keywords', parameterScores.keywords], ['Experience', parameterScores.experience], ['Readability', parameterScores.readability]]
  const listSection = (title, items, color = 'text-slate-700') => items?.length ? (
    <div>
      <h3 className="mb-1 text-xs font-bold text-slate-800">{title}</h3>
      <ul className={`list-disc space-y-1 pl-4 text-xs ${color}`}>{items.map((item, index) => <li key={`${title}-${index}`}>{typeof item === 'string' ? item : item.text || item.recommendation || JSON.stringify(item)}</li>)}</ul>
    </div>
  ) : null

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-indigo-200 text-lg font-extrabold text-indigo-700">{Number.isFinite(score) ? score : '—'}</div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">ATS match score</h3>
          <p className="text-xs leading-relaxed text-slate-600">{result.summary || 'AI review complete.'}</p>
        </div>
      </div>
      {scoreLabels.some(([, value]) => Number.isFinite(Number(value))) && <div className="grid gap-2 sm:grid-cols-2">{scoreLabels.filter(([, value]) => Number.isFinite(Number(value))).map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-3"><div className="flex items-center justify-between text-[11px]"><span className="font-semibold text-slate-700">{label}</span><span className="font-bold text-slate-900">{value}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.max(0, Math.min(100, Number(value)))}%` }}/></div></div>)}</div>}
      {listSection('Strengths', result.strengths, 'text-emerald-700')}
      {listSection('Matched keywords', result.matchedKeywords, 'text-indigo-700')}
      {listSection('Missing keywords', result.missingKeywords, 'text-amber-700')}
      {listSection('Suggestions', result.recommendations, 'text-slate-700')}
      {listSection('Formatting concerns', result.formatIssues, 'text-rose-700')}
      {listSection('Enhancements made', result.enhancementNotes, 'text-slate-700')}
      <p className="border-t border-slate-200 pt-2 text-[10px] text-slate-400">AI feedback is guidance. Review suggestions and keep resume claims accurate.</p>
    </div>
  )
}
