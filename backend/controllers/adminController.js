import Application from '../models/Application.js'
import Certificate from '../models/Certificate.js'
import Consultation from '../models/Consultation.js'
import InstituteAmbassador from '../models/InstituteAmbassador.js'
import Notification from '../models/Notification.js'
import User from '../models/User.js'
import nodemailer from 'nodemailer'
import { randomBytes } from 'node:crypto'

const roles = ['student', 'professional', 'freelancer', 'company', 'consultant', 'client', 'candidate', 'faculty', 'admin']
const memberRoles = roles.filter((role) => role !== 'admin')
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function adminUserPayload(user) {
  return {
    id: user._id,
    memberId: user.memberId || `JS-${user._id.toString().toUpperCase()}`,
    name: user.name,
    email: user.email,
    emailVerified: Boolean(user.emailVerified),
    phone: user.phone || '',
    location: user.location || '',
    role: user.role,
    institute: user.institute || '',
    department: user.department || '',
    batch: user.batch || '',
    degree: user.degree || '',
    education: user.education || '',
    currentSemester: user.currentSemester || '',
    careerStatus: user.careerStatus || 'student',
    currentRole: user.currentRole || '',
    currentCompany: user.currentCompany || '',
    domain: user.domain || '',
    profession: user.profession || '',
    specialization: user.specialization || '',
    yearsExperience: user.yearsExperience,
    companyName: user.companyName || '',
    industry: user.industry || '',
    companySize: user.companySize || '',
    summary: user.summary || '',
    bio: user.bio || '',
    linkedin: user.linkedin || '',
    github: user.github || '',
    website: user.website || '',
    portfolioUrl: user.portfolioUrl || '',
    resumeUrl: user.resumeUrl || '',
    skills: user.skills || [],
    achievements: user.achievements || [],
    certifications: user.certifications || [],
    aiVisibilityScore: user.aiVisibilityScore,
    isBlocked: user.isBlocked,
    blockedReason: user.blockedReason,
    blockedAt: user.blockedAt,
    subscription: user.subscription,
    subscriptionExpiry: user.subscriptionExpiry,
    adminAccessPlan: user.adminAccessPlan,
    adminAccessUntil: user.adminAccessUntil,
    adminCoupons: user.adminCoupons || [],
    verificationBadge: user.verificationBadge || { verified: false },
    skillTests: user.skillTests || [],
  }
}

async function findMember(req, res) {
  const user = await User.findById(req.params.id)
  if (!user) res.status(404).json({ message: 'Member account not found' })
  return user
}

export async function createAdminUser(req, res) {
  try {
    const name = String(req.body.name || '').trim()
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    const role = String(req.body.role || '')
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || !memberRoles.includes(role)) {
      return res.status(400).json({ message: 'Enter a name, valid email, password with at least 8 characters, and a member role.' })
    }
    if (role === 'company' && (!String(req.body.companyName || '').trim() || !String(req.body.industry || '').trim())) {
      return res.status(400).json({ message: 'Company accounts need a company name and industry.' })
    }
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists.' })

    const user = new User({
      name,
      email,
      password,
      role,
      emailVerified: true,
      companyName: String(req.body.companyName || '').trim(),
      industry: String(req.body.industry || '').trim(),
      institute: String(req.body.institute || '').trim(),
    })
    await user.save()
    res.status(201).json({ user: adminUserPayload(user) })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' })
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message })
    console.error('[admin/create-user] Could not create account:', error)
    res.status(500).json({ message: 'Could not create the member account.' })
  }
}

export async function updateAdminUser(req, res) {
  try {
    const user = await findMember(req, res)
    if (!user) return

    const stringFields = [
      'name', 'phone', 'location', 'institute', 'department', 'batch', 'degree',
      'education', 'currentSemester', 'currentRole', 'currentCompany', 'domain',
      'profession', 'specialization', 'companyName', 'industry', 'companySize',
      'summary', 'bio', 'linkedin', 'github', 'website', 'portfolioUrl', 'resumeUrl',
    ]

    for (const field of stringFields) {
      if (Object.hasOwn(req.body, field)) {
        if (typeof req.body[field] !== 'string') {
          return res.status(400).json({ message: `${field} must be text.` })
        }
        const value = req.body[field].trim()
        if (field === 'name' && !value) {
          return res.status(400).json({ message: 'Name cannot be empty.' })
        }
        user[field] = value
      }
    }

    if (Object.hasOwn(req.body, 'email')) {
      const email = String(req.body.email || '').trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: 'Enter a valid email address.' })
      }
      if (email !== user.email && await User.exists({ email, _id: { $ne: user._id } })) {
        return res.status(409).json({ message: 'Another account already uses this email address.' })
      }
      user.email = email
    }

    if (Object.hasOwn(req.body, 'role')) {
      const nextRole = String(req.body.role || '')
      if (!roles.includes(nextRole)) {
        return res.status(400).json({ message: 'Choose a valid role.' })
      }
      if (String(user._id) === String(req.user._id) && nextRole !== 'admin') {
        return res.status(400).json({ message: 'You cannot remove your own Super Admin role.' })
      }
      user.role = nextRole
    }

    if (Object.hasOwn(req.body, 'careerStatus')) {
      const status = String(req.body.careerStatus || '')
      if (status && !['student', 'seeking', 'placed', 'working'].includes(status)) {
        return res.status(400).json({ message: 'Choose a valid career status.' })
      }
      if (status) user.careerStatus = status
    }

    if (Object.hasOwn(req.body, 'emailVerified')) {
      user.emailVerified = Boolean(req.body.emailVerified)
    }

    if (Object.hasOwn(req.body, 'yearsExperience')) {
      const raw = req.body.yearsExperience
      if (raw === '' || raw === null || raw === undefined) {
        user.yearsExperience = undefined
      } else {
        const yrs = Number(raw)
        if (!Number.isFinite(yrs) || yrs < 0 || yrs > 80) {
          return res.status(400).json({ message: 'Years of experience must be between 0 and 80.' })
        }
        user.yearsExperience = yrs
      }
    }

    if (Object.hasOwn(req.body, 'aiVisibilityScore')) {
      const raw = req.body.aiVisibilityScore
      if (raw !== '' && raw !== null && raw !== undefined) {
        const score = Number(raw)
        if (!Number.isFinite(score) || score < 0 || score > 100) {
          return res.status(400).json({ message: 'Platform score must be between 0 and 100.' })
        }
        user.aiVisibilityScore = Math.round(score)
      }
    }

    if (Object.hasOwn(req.body, 'skills')) {
      const list = Array.isArray(req.body.skills) ? req.body.skills : String(req.body.skills || '').split(',')
      user.skills = list.map((s) => String(s).trim()).filter(Boolean)
    }

    if (Object.hasOwn(req.body, 'achievements')) {
      const list = Array.isArray(req.body.achievements) ? req.body.achievements : String(req.body.achievements || '').split('\n')
      user.achievements = list.map((s) => String(s).trim()).filter(Boolean)
    }

    if (Object.hasOwn(req.body, 'certifications')) {
      const list = Array.isArray(req.body.certifications) ? req.body.certifications : String(req.body.certifications || '').split('\n')
      user.certifications = list.map((s) => String(s).trim()).filter(Boolean)
    }

    if (Object.hasOwn(req.body, 'newPassword') && String(req.body.newPassword || '').trim()) {
      const nextPassword = String(req.body.newPassword)
      if (nextPassword.length < 8) {
        return res.status(400).json({ message: 'New password must be at least 8 characters.' })
      }
      user.password = nextPassword
    }

    await user.save()
    res.json({ user: adminUserPayload(user), message: `${user.name}'s account data has been updated.` })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Another account already uses this email address.' })
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message })
    console.error('[admin/update-user] Could not update account:', error)
    res.status(500).json({ message: 'Could not update the member account.' })
  }
}

export async function setAdminUserBlock(req, res) {
  try {
    if (String(req.params.id) === String(req.user._id)) return res.status(400).json({ message: 'You cannot block your own Super Admin account.' })
    const user = await findMember(req, res)
    if (!user) return
    const blocked = req.body.blocked
    if (typeof blocked !== 'boolean') return res.status(400).json({ message: 'Blocked status must be true or false.' })
    user.isBlocked = blocked
    user.blockedReason = blocked ? String(req.body.reason || '').trim().slice(0, 300) : ''
    user.blockedAt = blocked ? new Date() : undefined
    await user.save()
    res.json({ user: adminUserPayload(user) })
  } catch (error) {
    console.error('[admin/user-status] Could not update account:', error)
    res.status(500).json({ message: 'Could not update the member account.' })
  }
}

export async function setAdminVerificationBadge(req, res) {
  try {
    const user = await findMember(req, res)
    if (!user) return
    const verified = Boolean(req.body.verified)
    const label = String(req.body.label || 'JUSTSKILL Verified Member').trim().slice(0, 80)
    const customMessage = String(req.body.message || 'Your JUSTSKILL profile and credentials have been verified by our administration team.').trim().slice(0, 500)

    if (!verified) {
      user.verificationBadge = { verified: false, badgeId: '', label: '', message: '', grantedAt: undefined }
      await user.save()
      return res.json({ user: adminUserPayload(user), emailSent: false, message: `Verification badge removed from ${user.name}.` })
    }

    const badgeId = `JS-VER-${randomBytes(3).toString('hex').toUpperCase()}`
    user.verificationBadge = {
      verified: true,
      badgeId,
      label,
      message: customMessage,
      grantedAt: new Date(),
    }
    await user.save()

    await Notification.create({
      user: user._id,
      title: `Verification Badge Granted (${badgeId})`,
      desc: `${label}: ${customMessage}`,
    }).catch(() => {})

    let emailSent = false
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env
    if (SMTP_HOST && SMTP_USER && SMTP_PASS && user.email) {
      try {
        const port = Number(SMTP_PORT || 587)
        const transporter = nodemailer.createTransport({
          host: SMTP_HOST,
          port,
          secure: port === 465,
          auth: { user: SMTP_USER, pass: String(SMTP_PASS).replace(/\s+/g, '') },
        })
        await transporter.sendMail({
          from: SMTP_FROM || SMTP_USER,
          to: user.email,
          subject: `Congratulations! You received a JUSTSKILL Verification Badge (${badgeId})`,
          text: `Hi ${user.name},\n\nYou have been awarded a JUSTSKILL Verification Badge by the Admin team.\n\nBadge: ${label}\nBadge ID: ${badgeId}\nMessage: ${customMessage}\n\nYour verified badge is now active on your JUSTSKILL profile.\n\nRegards,\nJUSTSKILL & Co.`,
        })
        emailSent = true
      } catch (mailError) {
        console.error('[admin/verification-badge] Email send failed:', mailError.message)
      }
    }

    res.json({
      user: adminUserPayload(user),
      emailSent,
      message: emailSent
        ? `Verification badge (${badgeId}) granted and emailed to ${user.email}.`
        : `Verification badge (${badgeId}) granted. (Email not sent — check SMTP settings.)`,
    })
  } catch (error) {
    console.error('[admin/verification-badge] Failed:', error)
    res.status(500).json({ message: 'Could not update verification badge.' })
  }
}

export async function setAdminSkillTestVerification(req, res) {
  try {
    const user = await findMember(req, res)
    if (!user) return
    const test = (user.skillTests || []).id(req.params.testId)
    if (!test) return res.status(404).json({ message: 'Skill test record not found.' })

    const approved = req.body.approved !== false
    if (!approved) {
      test.status = 'rejected'
      test.badgeId = ''
      test.verifiedAt = undefined
      await user.save()
      return res.json({ user: adminUserPayload(user), emailSent: false, message: `Marked ${test.skill} test as not verified.` })
    }

    const badgeId = `JS-SKL-${randomBytes(3).toString('hex').toUpperCase()}`
    test.status = 'verified'
    test.badgeId = badgeId
    test.verifiedAt = new Date()
    user.aiVisibilityScore = Math.min(100, Math.max(user.aiVisibilityScore || 0, 75) + 4)
    await user.save()

    await Notification.create({
      user: user._id,
      title: `Skill Verified: ${test.skill} (${badgeId})`,
      desc: `Your JUSTSKILL ${test.skill} test (${test.score}%) is now verified and visible to recruiters.`,
    }).catch(() => {})

    let emailSent = false
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env
    if (SMTP_HOST && SMTP_USER && SMTP_PASS && user.email) {
      try {
        const port = Number(SMTP_PORT || 587)
        const transporter = nodemailer.createTransport({
          host: SMTP_HOST,
          port,
          secure: port === 465,
          auth: { user: SMTP_USER, pass: String(SMTP_PASS).replace(/\s+/g, '') },
        })
        await transporter.sendMail({
          from: SMTP_FROM || SMTP_USER,
          to: user.email,
          subject: `JUSTSKILL Skill Verification Badge Granted: ${test.skill} (${badgeId})`,
          text: `Hi ${user.name},\n\nYour JUSTSKILL Skill Test for "${test.skill}" (Score: ${test.score}%) has been verified by the Admin team.\n\nBadge ID: ${badgeId}\nThis verified skill badge is now visible to recruiters in the Recruiter Hub.\n\nRegards,\nJUSTSKILL & Co.`,
        })
        emailSent = true
      } catch (mailError) {
        console.error('[admin/skill-test-verify] Email send failed:', mailError.message)
      }
    }

    res.json({
      user: adminUserPayload(user),
      emailSent,
      message: emailSent
        ? `Verified ${test.skill} badge (${badgeId}) and emailed ${user.email}.`
        : `Verified ${test.skill} badge (${badgeId}) for recruiters.`,
    })
  } catch (error) {
    console.error('[admin/skill-test-verify] Failed:', error)
    res.status(500).json({ message: 'Could not verify skill test.' })
  }
}

export async function setAdminInstituteAmbassador(req, res) {
  try {
    const student = await User.findById(req.params.id).select('role institute name')
    if (!student) return res.status(404).json({ message: 'Student account not found.' })
    if (student.role !== 'student' || !student.institute?.trim()) {
      return res.status(400).json({ message: 'Only a student with an institute can be selected as an institute ambassador.' })
    }
    if (typeof req.body.selected !== 'boolean') {
      return res.status(400).json({ message: 'Selection must be true or false.' })
    }

    const institute = student.institute.trim().replace(/\s+/g, ' ')
    const instituteKey = institute.toLowerCase()
    if (!req.body.selected) {
      await InstituteAmbassador.findOneAndDelete({ student: student._id })
      return res.json({ instituteAmbassador: null, message: `${student.name} was removed as ${institute}'s ambassador.` })
    }

    const testName = String(req.body.testName || '').trim().slice(0, 120)
    const testResult = String(req.body.testResult || '').trim().slice(0, 300)
    if (!testName || !testResult) {
      return res.status(400).json({ message: 'Enter the test name and result before selecting an ambassador.' })
    }

    const ambassador = await InstituteAmbassador.findOneAndUpdate(
      { instituteKey },
      { institute, instituteKey, student: student._id, testName, testResult, selectedBy: req.user._id, selectedAt: new Date() },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean()
    res.json({
      instituteAmbassador: {
        studentId: String(ambassador.student),
        institute: ambassador.institute,
        testName: ambassador.testName,
        testResult: ambassador.testResult,
        selectedAt: ambassador.selectedAt,
      },
      message: `${student.name} was selected as ${institute}'s ambassador.`,
    })
  } catch (error) {
    console.error('[admin/institute-ambassador] Could not update ambassador:', error)
    res.status(500).json({ message: 'Could not update the institute ambassador.' })
  }
}

export async function setAdminUserAccess(req, res) {
  try {
    const user = await findMember(req, res)
    if (!user) return
    const plan = String(req.body.plan || '')
    if (plan === 'none') {
      user.adminAccessPlan = 'none'
      user.adminAccessUntil = undefined
    } else {
      const days = Number(req.body.days)
      if (!['pro', 'enterprise'].includes(plan) || !Number.isInteger(days) || days < 1 || days > 3650) {
        return res.status(400).json({ message: 'Choose Pro or Enterprise access for 1 to 3650 days.' })
      }
      user.adminAccessPlan = plan
      user.adminAccessUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    }
    await user.save()
    res.json({ user: adminUserPayload(user) })
  } catch (error) {
    console.error('[admin/user-access] Could not update complimentary access:', error)
    res.status(500).json({ message: 'Could not update complimentary access.' })
  }
}

export async function createAdminCoupon(req, res) {
  try {
    const user = await findMember(req, res)
    if (!user) return
    const discountPercent = Number(req.body.discountPercent)
    const days = Number(req.body.days)
    if (!Number.isInteger(discountPercent) || discountPercent < 1 || discountPercent > 100 || !Number.isInteger(days) || days < 1 || days > 3650) {
      return res.status(400).json({ message: 'Enter a discount from 1 to 100 percent and expiry from 1 to 3650 days.' })
    }
    const coupon = {
      code: `JS-${randomBytes(5).toString('hex').toUpperCase()}`,
      discountPercent,
      expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    }
    user.adminCoupons.push(coupon)
    await user.save()
    res.status(201).json({ user: adminUserPayload(user), coupon: user.adminCoupons[user.adminCoupons.length - 1] })
  } catch (error) {
    console.error('[admin/user-coupon] Could not issue coupon:', error)
    res.status(500).json({ message: 'Could not issue the coupon.' })
  }
}

export async function listAdminUsers(req, res) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50))
    const search = String(req.query.search || '').trim().slice(0, 100)
    const role = String(req.query.role || '').trim()
    const query = {}

    if (role && role !== 'all' && roles.includes(role)) query.role = role
    if (role && role !== 'all' && !roles.includes(role)) {
      return res.status(400).json({ message: 'Choose a valid user role' })
    }
    if (search) {
      const safeSearch = new RegExp(escapeRegex(search), 'i')
      query.$or = [
        { name: safeSearch },
        { email: safeSearch },
        { institute: safeSearch },
        { department: safeSearch },
        { batch: safeSearch },
        { currentCompany: safeSearch },
        { currentRole: safeSearch },
      ]
    }

    const [total, records, roleCounts] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .select('memberId name email emailVerified phone location role companyName industry companySize activeJobPosts institute department batch education degree domain currentSemester careerStatus currentRole currentCompany yearsExperience profession specialization achievements skills summary bio linkedin github website portfolioUrl resumeUrl certifications aiVisibilityScore verificationBadge skillTests subscription subscriptionExpiry isBlocked blockedReason blockedAt adminAccessPlan adminAccessUntil adminCoupons networkPosts createdAt updatedAt')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    ])

    const userIds = records.map((record) => record._id)
    const [applications, certificates, consultations, ambassadors] = userIds.length
      ? await Promise.all([
        Application.find({ user: { $in: userIds } })
          .select('user opportunityType title organization status createdAt updatedAt')
          .sort({ createdAt: -1 })
          .lean(),
        Certificate.find({ user: { $in: userIds } })
          .select('certificateId user programName programType organization issueDate completionDate grade skillsVerified status')
          .sort({ completionDate: -1 })
          .lean(),
        Consultation.find({ user: { $in: userIds } })
          .select('user service date time mode description status createdAt updatedAt')
          .sort({ createdAt: -1 })
          .lean(),
        InstituteAmbassador.find({ student: { $in: userIds } })
          .select('student institute testName testResult selectedAt')
          .lean(),
      ])
      : [[], [], [], []]

    const applicationsByUser = new Map()
    applications.forEach((application) => {
      const key = String(application.user)
      const list = applicationsByUser.get(key) || []
      list.push(application)
      applicationsByUser.set(key, list)
    })
    const certificatesByUser = new Map()
    certificates.forEach((certificate) => {
      const key = String(certificate.user)
      const list = certificatesByUser.get(key) || []
      list.push(certificate)
      certificatesByUser.set(key, list)
    })
    const consultationsByUser = new Map()
    consultations.forEach((consultation) => {
      const key = String(consultation.user)
      const list = consultationsByUser.get(key) || []
      list.push(consultation)
      consultationsByUser.set(key, list)
    })
    const ambassadorsByStudent = new Map(ambassadors.map((ambassador) => [String(ambassador.student), {
      studentId: String(ambassador.student),
      institute: ambassador.institute,
      testName: ambassador.testName,
      testResult: ambassador.testResult,
      selectedAt: ambassador.selectedAt,
    }]))

    res.json({
      users: records.map((record) => ({
        ...record,
        id: record._id,
        memberId: record.memberId || `JS-${record._id.toString().toUpperCase()}`,
        networkPosts: (record.networkPosts || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        applications: applicationsByUser.get(String(record._id)) || [],
        certificates: certificatesByUser.get(String(record._id)) || [],
        consultations: consultationsByUser.get(String(record._id)) || [],
        instituteAmbassador: ambassadorsByStudent.get(String(record._id)) || null,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      roleCounts: Object.fromEntries(roleCounts.map(({ _id, count }) => [_id || 'unknown', count])),
    })
  } catch (error) {
    console.error('[admin/users] Could not load user directory:', error)
    res.status(500).json({ message: 'Could not load the user directory' })
  }
}
