import bcrypt from 'bcryptjs'
import nodemailer from 'nodemailer'
import { randomInt } from 'node:crypto'
import User from '../models/User.js'
import EmailVerification from '../models/EmailVerification.js'
import { signToken } from '../utils.js'

const registrationRoles = ['student', 'professional', 'freelancer', 'company', 'consultant', 'client', 'faculty']
function publicUser(user) {
  return {
    id: user._id,
    memberId: user.memberId || `JS-${user._id.toString().toUpperCase()}`,
    name: user.name,
    profilePhoto: user.profilePhoto || '',
    email: user.email,
    emailVerified: user.emailVerified,
    phone: user.phone,
    location: user.location,
    linkedin: user.linkedin,
    github: user.github,
    summary: user.summary,
    bio: user.bio,
    role: user.role,
    companyName: user.companyName,
    industry: user.industry,
    companySize: user.companySize,
    companyLogo: user.companyLogo || '',
    companyDescription: user.companyDescription || '',
    companyGallery: user.companyGallery || [],
    institute: user.institute,
    department: user.department || '',
    batch: user.batch || '',
    domain: user.domain,
    education: user.education,
    degree: user.degree,
    currentSemester: user.currentSemester,
    careerStatus: user.careerStatus,
    currentRole: user.currentRole,
    currentCompany: user.currentCompany,
    achievements: user.achievements,
    projects: user.projects || [],
    researchPapers: user.researchPapers || [],
    networkPosts: user.networkPosts || [],
    skills: user.skills,
    specialization: user.specialization,
    profession: user.profession,
    yearsExperience: user.yearsExperience,
    portfolioUrl: user.portfolioUrl,
    website: user.website,
    resumeUrl: user.resumeUrl,
    resumeFileName: user.resumeFileName || '',
    aiResume: user.aiResume || { status: 'none' },
    certifications: user.certifications,
    codingPlatforms: user.codingPlatforms || {},
    connections: user.connections || [],
    roadmapCompleted: user.roadmapCompleted || [],
    openToMentoring: Boolean(user.openToMentoring),
    canRefer: Boolean(user.canRefer),
    mockInterviews: Boolean(user.mockInterviews),
    visibleToStudents: user.visibleToStudents !== false,
    aiVisibilityScore: user.aiVisibilityScore,
    verificationBadge: user.verificationBadge || { verified: false },
    skillTests: user.skillTests || [],
    isBlocked: Boolean(user.isBlocked),
    adminAccessPlan: user.adminAccessPlan || 'none',
    adminAccessUntil: user.adminAccessUntil || null,
    adminCoupons: (user.adminCoupons || []).filter((coupon) => coupon.active && coupon.expiresAt > new Date()),
  }
}

const profileStringFields = [
  'name', 'phone', 'location', 'institute', 'department', 'batch', 'domain', 'education', 'degree', 'currentSemester', 'specialization', 'companyName', 'companyDescription',
  'profession', 'portfolioUrl', 'website', 'linkedin', 'github', 'summary', 'bio', 'resumeUrl',
  'currentRole', 'currentCompany',
]

const profileUrlFields = new Set(['portfolioUrl', 'website', 'linkedin', 'github', 'resumeUrl'])

function isSafeHttpUrl(value) {
  if (!value) return true
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export async function updateProfile(req, res) {
  try {
    if ((Object.hasOwn(req.body, 'companyName') || Object.hasOwn(req.body, 'companyLogo') || Object.hasOwn(req.body, 'companyDescription') || Object.hasOwn(req.body, 'companyGallery')) && req.user.role !== 'company') {
      return res.status(403).json({ message: 'Company profile fields are only available to company accounts.' })
    }

    for (const field of profileStringFields) {
      if (Object.hasOwn(req.body, field)) {
        if (typeof req.body[field] !== 'string') {
          return res.status(400).json({ message: `${field} must be text` })
        }
        const value = req.body[field].trim()
        if (field === 'companyName' && !value) {
          return res.status(400).json({ message: 'Company name is required.' })
        }
        if (profileUrlFields.has(field) && !isSafeHttpUrl(value)) {
          return res.status(400).json({ message: `${field} must be a valid http:// or https:// URL.` })
        }
        req.user[field] = value
      }
    }

    if (Object.hasOwn(req.body, 'companyLogo')) {
      const companyLogo = req.body.companyLogo
      if (typeof companyLogo !== 'string') return res.status(400).json({ message: 'Company logo must be an image.' })
      if (!companyLogo) {
        req.user.companyLogo = ''
      } else {
        const match = companyLogo.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/)
        if (!match) return res.status(400).json({ message: 'Use a PNG, JPG, or WebP file for the company logo.' })
        const imageBytes = Buffer.from(match[2], 'base64')
        if (!imageBytes.length || imageBytes.length > 300 * 1024) return res.status(400).json({ message: 'Company logo must be 300 KB or smaller.' })
        const isJpeg = match[1] === 'jpeg' && imageBytes[0] === 0xff && imageBytes[1] === 0xd8 && imageBytes[2] === 0xff
        const isPng = match[1] === 'png' && imageBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        const isWebp = match[1] === 'webp' && imageBytes.toString('ascii', 0, 4) === 'RIFF' && imageBytes.toString('ascii', 8, 12) === 'WEBP'
        if (!isJpeg && !isPng && !isWebp) return res.status(400).json({ message: 'The selected company logo is not a valid PNG, JPG, or WebP image.' })
        req.user.companyLogo = companyLogo
      }
    }

    if (Object.hasOwn(req.body, 'skills')) {
      const skills = Array.isArray(req.body.skills) ? req.body.skills : String(req.body.skills || '').split(',')
      req.user.skills = skills.map((skill) => String(skill).trim()).filter(Boolean)
    }
    if (Object.hasOwn(req.body, 'companyGallery')) {
      if (!Array.isArray(req.body.companyGallery) || req.body.companyGallery.length > 6) {
        return res.status(400).json({ message: 'Choose up to 6 company gallery images.' })
      }
      const gallery = []
      for (const image of req.body.companyGallery) {
        if (typeof image !== 'string') return res.status(400).json({ message: 'Company gallery images must be image files.' })
        const match = image.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/)
        if (!match) return res.status(400).json({ message: 'Use PNG, JPG, or WebP images in the company gallery.' })
        const imageBytes = Buffer.from(match[2], 'base64')
        if (!imageBytes.length || imageBytes.length > 1024 * 1024) {
          return res.status(400).json({ message: 'Each company gallery image must be 1 MB or smaller.' })
        }
        const isJpeg = match[1] === 'jpeg' && imageBytes[0] === 0xff && imageBytes[1] === 0xd8 && imageBytes[2] === 0xff
        const isPng = match[1] === 'png' && imageBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        const isWebp = match[1] === 'webp' && imageBytes.toString('ascii', 0, 4) === 'RIFF' && imageBytes.toString('ascii', 8, 12) === 'WEBP'
        if (!isJpeg && !isPng && !isWebp) return res.status(400).json({ message: 'A company gallery file is not a valid PNG, JPG, or WebP image.' })
        gallery.push(image)
      }
      req.user.companyGallery = gallery
    }
    if (Object.hasOwn(req.body, 'yearsExperience')) {
      const yearsExperience = Number(req.body.yearsExperience)
      if (!Number.isFinite(yearsExperience) || yearsExperience < 0) {
        return res.status(400).json({ message: 'Years of experience must be zero or more' })
      }
      req.user.yearsExperience = yearsExperience
    }
    if (Object.hasOwn(req.body, 'careerStatus')) {
      const statuses = ['student', 'seeking', 'placed', 'working']
      if (!statuses.includes(req.body.careerStatus)) {
        return res.status(400).json({ message: 'Choose a valid career status' })
      }
      req.user.careerStatus = req.body.careerStatus
    }
    if (Object.hasOwn(req.body, 'achievements')) {
      const achievements = Array.isArray(req.body.achievements)
        ? req.body.achievements
        : String(req.body.achievements || '').split('\n')
      req.user.achievements = achievements.map((item) => String(item).trim()).filter(Boolean).slice(0, 20)
    }
    if (Object.hasOwn(req.body, 'projects')) {
      if (!Array.isArray(req.body.projects)) {
        return res.status(400).json({ message: 'Projects must be a list' })
      }
      if (req.body.projects.length > 30) {
        return res.status(400).json({ message: 'Keep up to 30 portfolio projects' })
      }
      const projects = []
      for (const item of req.body.projects) {
        if (!item || typeof item.title !== 'string' || !item.title.trim()) {
          return res.status(400).json({ message: 'Each project needs a title' })
        }
        const link = typeof item.link === 'string' ? item.link.trim() : ''
        if (!isSafeHttpUrl(link)) {
          return res.status(400).json({ message: 'Project link must be a valid http:// or https:// URL.' })
        }
        const imageUrl = typeof item.imageUrl === 'string' ? item.imageUrl.trim() : ''
        if (imageUrl && !imageUrl.startsWith('data:image/') && !isSafeHttpUrl(imageUrl)) {
          return res.status(400).json({ message: 'Project image must be an uploaded image or valid URL.' })
        }
        if (imageUrl.startsWith('data:image/') && imageUrl.length > 1400000) {
          return res.status(400).json({ message: 'Project image must be 1 MB or smaller.' })
        }
        const videoUrl = typeof item.videoUrl === 'string' ? item.videoUrl.trim() : ''
        if (videoUrl && !videoUrl.startsWith('data:video/') && !isSafeHttpUrl(videoUrl)) {
          return res.status(400).json({ message: 'Project video must be an uploaded video or valid URL.' })
        }
        if (videoUrl.startsWith('data:video/') && videoUrl.length > 4500000) {
          return res.status(400).json({ message: 'Project video must be 3 MB or smaller without Cloudinary.' })
        }
        projects.push({
          title: item.title.trim().slice(0, 140),
          tech: typeof item.tech === 'string' ? item.tech.trim().slice(0, 200) : '',
          link: link.slice(0, 300),
          imageUrl,
          videoUrl,
          summary: typeof item.summary === 'string' ? item.summary.trim().slice(0, 600) : '',
          createdAt: item.createdAt || new Date(),
        })
      }
      req.user.projects = projects
    }
    if (Object.hasOwn(req.body, 'researchPapers')) {
      if (!Array.isArray(req.body.researchPapers)) {
        return res.status(400).json({ message: 'Research papers must be a list' })
      }
      if (req.body.researchPapers.length > 40) {
        return res.status(400).json({ message: 'Keep up to 40 research papers' })
      }
      const papers = []
      for (const item of req.body.researchPapers) {
        if (!item || typeof item.title !== 'string' || !item.title.trim()) {
          return res.status(400).json({ message: 'Each research paper needs a title' })
        }
        const link = typeof item.link === 'string' ? item.link.trim() : ''
        if (!isSafeHttpUrl(link)) {
          return res.status(400).json({ message: 'Paper link must be a valid http:// or https:// URL.' })
        }
        papers.push({
          title: item.title.trim().slice(0, 200),
          journal: typeof item.journal === 'string' ? item.journal.trim().slice(0, 160) : '',
          year: typeof item.year === 'string' ? item.year.trim().slice(0, 16) : '',
          link: link.slice(0, 300),
          summary: typeof item.summary === 'string' ? item.summary.trim().slice(0, 600) : '',
          createdAt: item.createdAt || new Date(),
        })
      }
      req.user.researchPapers = papers
    }
    if (Object.hasOwn(req.body, 'networkPosts')) {
      if (!Array.isArray(req.body.networkPosts)) {
        return res.status(400).json({ message: 'Posts must be a list' })
      }
      if (req.body.networkPosts.length > 30) {
        return res.status(400).json({ message: 'Keep up to 30 institute network posts' })
      }
      const allowedTypes = ['work', 'request', 'idea']
      const posts = []
      for (const post of req.body.networkPosts) {
        if (!post || !allowedTypes.includes(post.type) || typeof post.content !== 'string') {
          return res.status(400).json({ message: 'Each post needs a valid type and text' })
        }
        const content = post.content.trim()
        if (!content || content.length > 1200) {
          return res.status(400).json({ message: 'Posts must contain 1 to 1200 characters' })
        }
        posts.push({ type: post.type, content, createdAt: post.createdAt || new Date() })
      }
      req.user.networkPosts = posts
    }
    if (Object.hasOwn(req.body, 'openToMentoring')) {
      req.user.openToMentoring = Boolean(req.body.openToMentoring)
    }
    if (Object.hasOwn(req.body, 'canRefer')) {
      req.user.canRefer = Boolean(req.body.canRefer)
    }
    if (Object.hasOwn(req.body, 'mockInterviews')) {
      req.user.mockInterviews = Boolean(req.body.mockInterviews)
    }
    if (Object.hasOwn(req.body, 'visibleToStudents')) {
      req.user.visibleToStudents = Boolean(req.body.visibleToStudents)
    }
    if (Object.hasOwn(req.body, 'certifications')) {
      const certs = Array.isArray(req.body.certifications)
        ? req.body.certifications
        : String(req.body.certifications || '').split('\n')
      req.user.certifications = certs.map((c) => String(c).trim()).filter(Boolean).slice(0, 30)
    }
    if (Object.hasOwn(req.body, 'profilePhoto')) {
      const profilePhoto = req.body.profilePhoto
      if (typeof profilePhoto !== 'string') {
        return res.status(400).json({ message: 'Profile photo must be an image' })
      }
      if (!profilePhoto) {
        req.user.profilePhoto = ''
      } else {
        const match = profilePhoto.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/)
        if (!match) return res.status(400).json({ message: 'Use a JPG, PNG, or WebP profile photo' })
        const imageBytes = Buffer.from(match[2], 'base64')
        if (imageBytes.length > 300 * 1024) {
          return res.status(400).json({ message: 'Profile photo must be 300 KB or smaller' })
        }
        const isJpeg = match[1] === 'jpeg' && imageBytes[0] === 0xff && imageBytes[1] === 0xd8 && imageBytes[2] === 0xff
        const isPng = match[1] === 'png' && imageBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        const isWebp = match[1] === 'webp' && imageBytes.toString('ascii', 0, 4) === 'RIFF' && imageBytes.toString('ascii', 8, 12) === 'WEBP'
        if (!isJpeg && !isPng && !isWebp) return res.status(400).json({ message: 'The selected file is not a valid JPG, PNG, or WebP image' })
        req.user.profilePhoto = profilePhoto
      }
    }

    await req.user.save()
    res.json({ user: publicUser(req.user) })
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message })
    console.error('[auth/profile] Profile update failed:', err)
    res.status(500).json({ message: 'Could not update your profile' })
  }
}

function emailTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null

  const port = Number(SMTP_PORT || 587)
  return {
    transporter: nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      auth: { user: SMTP_USER, pass: String(SMTP_PASS).replace(/\s+/g, '') },
    }),
    from: SMTP_FROM || SMTP_USER,
  }
}

async function sendOtpEmail({ to, subject, text, html }) {
  const brevoKey = process.env.BREVO_API_KEY
  if (brevoKey) {
    const senderEmail = process.env.SMTP_FROM || process.env.SMTP_USER || 'thekumarnikhil4@gmail.com'
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'JUSTSKILL & Co.', email: senderEmail },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
    })
    const payload = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(payload.message || `Brevo error (${res.status})`)
    }
    return
  }

  const resendKey = process.env.RESEND_API_KEY
  if (resendKey) {
    const from = process.env.RESEND_FROM || 'JUSTSKILL <onboarding@resend.dev>'
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, text, html }),
    })
    const payload = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(payload.message || `Resend error (${res.status})`)
    }
    return
  }

  const mail = emailTransport()
  if (!mail) {
    const err = new Error('Email delivery is not configured. Set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS.')
    err.status = 503
    throw err
  }

  await mail.transporter.sendMail({ from: mail.from, to, subject, text, html })
}

export async function sendRegistrationOtp(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'A valid email address is required' })
  }

  if (!process.env.BREVO_API_KEY && !process.env.RESEND_API_KEY && !emailTransport()) {
    return res.status(503).json({ message: 'Email delivery is not configured. Set RESEND_API_KEY or SMTP_HOST, SMTP_USER, and SMTP_PASS in the backend environment.' })
  }

  try {
    if (await User.exists({ email })) {
      return res.status(409).json({ message: 'This email is already registered. Please sign in instead.' })
    }

    const previousCode = await EmailVerification.findOne({ email }).select('updatedAt')
    if (previousCode && Date.now() - previousCode.updatedAt.getTime() < 60 * 1000) {
      return res.status(429).json({ message: 'Wait one minute before requesting another verification code.' })
    }

    const code = String(randomInt(100000, 1000000))
    const codeHash = await bcrypt.hash(code, 10)
    await EmailVerification.findOneAndUpdate(
      { email },
      { codeHash, purpose: 'registration', expiresAt: new Date(Date.now() + 10 * 60 * 1000), attempts: 0 },
      { upsert: true, new: true, runValidators: true }
    )

    await sendOtpEmail({
      to: email,
      subject: 'Your JUSTSKILL verification code',
      text: `Your email verification code is ${code}. It expires in 10 minutes.`,
      html: `<p>Your JUSTSKILL email verification code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:6px">${code}</p><p>This code expires in 10 minutes.</p>`,
    })

    res.json({ message: 'Verification code sent. Check your inbox.' })
  } catch (err) {
    console.error('[auth/send-registration-otp] Mail error:', err.code || err.message)
    await EmailVerification.deleteOne({ email })
    res.status(err.status || 500).json({ message: `Could not send the verification email (${err.code || err.message}).` })
  }
}

export async function sendLoginOtp(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'A valid email address is required' })
  }

  const account = await User.findOne({ email }).select('isBlocked')
  if (!account) return res.status(404).json({ message: 'This email is not registered. Create an account first.' })
  if (account.isBlocked) return res.status(403).json({ message: 'This account is blocked. Contact the administrator for help.' })

  if (!process.env.BREVO_API_KEY && !process.env.RESEND_API_KEY && !emailTransport()) {
    return res.status(503).json({ message: 'Email delivery is not configured. Set RESEND_API_KEY or SMTP_HOST, SMTP_USER, and SMTP_PASS in the backend environment.' })
  }

  try {
    const previousCode = await EmailVerification.findOne({ email }).select('updatedAt')
    if (previousCode && Date.now() - previousCode.updatedAt.getTime() < 60 * 1000) {
      return res.status(429).json({ message: 'Wait one minute before requesting another verification code.' })
    }

    const code = String(randomInt(100000, 1000000))
    const codeHash = await bcrypt.hash(code, 10)
    await EmailVerification.findOneAndUpdate(
      { email },
      { codeHash, purpose: 'login', expiresAt: new Date(Date.now() + 10 * 60 * 1000), attempts: 0 },
      { upsert: true, new: true, runValidators: true }
    )

    await sendOtpEmail({
      to: email,
      subject: 'Your JUSTSKILL sign-in code',
      text: `Your JUSTSKILL sign-in code is ${code}. It expires in 10 minutes.`,
      html: `<p>Your JUSTSKILL sign-in code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:6px">${code}</p><p>This code expires in 10 minutes.</p>`,
    })

    res.json({ message: 'Sign-in code sent. Check your inbox.' })
  } catch (err) {
    console.error('[auth/send-login-otp] Mail error:', err.code || err.message)
    await EmailVerification.deleteOne({ email, purpose: 'login' })
    res.status(err.status || 500).json({ message: `Could not send the sign-in code (${err.code || err.message}).` })
  }
}

export async function register(req, res) {
  try {
    const {
      name,
      email: rawEmail,
      password,
      role,
      otp,
      institute,
      department,
      batch,
      education,
      degree,
      companyName,
      industry,
      companySize,
      specialization,
      profession,
      yearsExperience,
      skills,
      portfolioUrl,
      website,
    } = req.body

    const email = String(rawEmail || '').trim().toLowerCase()
    if (!name?.trim() || !email || !password || !otp || !role) {
      return res.status(400).json({ message: 'Name, email, password, role, and email verification code are required' })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'A valid email address is required' })
    }
    if (!registrationRoles.includes(role)) {
      return res.status(400).json({ message: 'Choose a valid registration role' })
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' })
    }

    const requiredByRole = {
      student: [['institute', institute]],
      faculty: [['institute', institute]],
      professional: [],
      freelancer: [['profession', profession], ['skills', skills]],
      company: [['company name', companyName], ['industry', industry]],
      consultant: [['specialization', specialization]],
      client: [],
    }
    const missingField = (requiredByRole[role] || []).find(([, value]) => !String(value || '').trim())
    if (missingField) {
      return res.status(400).json({ message: `${missingField[0]} is required for this role` })
    }

    const verification = await EmailVerification.findOne({ email, purpose: 'registration' })
    if (!verification || verification.expiresAt <= new Date()) {
      await EmailVerification.deleteOne({ email })
      return res.status(400).json({ message: 'Verification code is missing or expired. Request a new code.' })
    }
    if (verification.attempts >= 5) {
      await EmailVerification.deleteOne({ email })
      return res.status(429).json({ message: 'Too many incorrect attempts. Request a new verification code.' })
    }
    if (!(await bcrypt.compare(String(otp), verification.codeHash))) {
      verification.attempts += 1
      await verification.save()
      return res.status(400).json({ message: 'Incorrect verification code' })
    }

    const user = new User({
      name: name.trim(),
      email,
      password,
      emailVerified: true,
      role,
      institute: String(institute || '').trim(),
      department: String(department || '').trim(),
      batch: String(batch || '').trim(),
      education: String(education || department || '').trim(),
      degree: String(degree || '').trim(),
      companyName,
      industry,
      companySize,
      specialization,
      profession,
      yearsExperience: yearsExperience ? Number(yearsExperience) : undefined,
      skills: Array.isArray(skills) ? skills : String(skills || '').split(',').map((skill) => skill.trim()).filter(Boolean),
      portfolioUrl,
      website,
    })

    // Build the token before saving so a JWT configuration error cannot leave
    // behind an account that the user was told failed to create.
    const token = signToken(user._id)
    await user.save()
    await EmailVerification.deleteOne({ _id: verification._id }).catch((cleanupError) => {
      console.error('[auth/register] Could not remove the used verification code:', cleanupError)
    })
    res.status(201).json({ token, user: publicUser(user) })
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'This email is already registered. Please sign in instead.' })
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message })
    console.error('[auth/register] Registration failed:', err)
    res.status(500).json({ message: 'Could not complete registration' })
  }
}

export async function login(req, res) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const { password } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' })

    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    if (user.isBlocked) return res.status(403).json({ message: 'This account is blocked. Contact the administrator for help.' })

    const token = signToken(user._id)
    res.json({ token, user: publicUser(user) })
  } catch {
    res.status(500).json({ message: 'Could not sign in' })
  }
}

export async function loginWithEmailOtp(req, res) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const otp = String(req.body.otp || '').trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !otp) {
      return res.status(400).json({ message: 'A valid email address and verification code are required' })
    }

    const verification = await EmailVerification.findOne({ email, purpose: 'login' })
    if (!verification || verification.expiresAt <= new Date()) {
      await EmailVerification.deleteOne({ email, purpose: 'login' })
      return res.status(400).json({ message: 'Sign-in code is missing or expired. Request a new code.' })
    }
    if (verification.attempts >= 5) {
      await EmailVerification.deleteOne({ email, purpose: 'login' })
      return res.status(429).json({ message: 'Too many incorrect attempts. Request a new sign-in code.' })
    }
    if (!(await bcrypt.compare(otp, verification.codeHash))) {
      verification.attempts += 1
      await verification.save()
      return res.status(400).json({ message: 'Incorrect verification code' })
    }

    const user = await User.findOne({ email })
    await EmailVerification.deleteOne({ _id: verification._id })
    if (!user) return res.status(400).json({ message: 'Sign-in code is no longer valid. Request a new code.' })
    if (user.isBlocked) return res.status(403).json({ message: 'This account is blocked. Contact the administrator for help.' })

    const token = signToken(user._id)
    res.json({ token, user: publicUser(user) })
  } catch {
    res.status(500).json({ message: 'Could not sign in with the email code' })
  }
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) })
}
