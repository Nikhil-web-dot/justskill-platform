import mongoose from 'mongoose'
import { randomBytes } from 'node:crypto'
import InstituteAmbassador from '../models/InstituteAmbassador.js'
import User from '../models/User.js'
import Application from '../models/Application.js'
import Opportunity from '../models/Opportunity.js'
import Notification from '../models/Notification.js'
import Certificate from '../models/Certificate.js'

function safeRegex(value) {
  const text = typeof value === 'string' ? value.trim().slice(0, 100) : ''
  return text ? new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null
}

export async function listStudentResumes(req, res) {
  if (req.user?.role !== 'company') {
    return res.status(403).json({ message: 'Company account required' })
  }

  const filter = { role: 'student' }
  for (const field of ['institute', 'domain', 'profession']) {
    const value = safeRegex(req.query[field])
    if (value) filter[field] = value
  }

  const search = safeRegex(req.query.search)
  if (search) {
    filter.$or = ['name', 'institute', 'degree', 'domain', 'profession', 'currentRole', 'summary', 'skills']
      .map((field) => ({ [field]: search }))
  }

  try {
    const baseFilter = { role: 'student' }
    const [students, institutes, domains, professions, total] = await Promise.all([
      User.find(filter)
        .select('name institute degree domain profession currentRole skills summary resumeUrl linkedin location updatedAt aiVisibilityScore verificationBadge skillTests codingPlatforms')
        .sort({ updatedAt: -1, name: 1 })
        .limit(250)
        .lean(),
      User.distinct('institute', baseFilter),
      User.distinct('domain', baseFilter),
      User.distinct('profession', baseFilter),
      User.countDocuments(filter),
    ])

    res.json({
      students: students.map(({ _id, ...student }) => ({ ...student, id: String(_id) })),
      total,
      limit: 250,
      filters: {
        institutes: institutes.filter(Boolean).sort((a, b) => a.localeCompare(b)),
        domains: domains.filter(Boolean).sort((a, b) => a.localeCompare(b)),
        professions: professions.filter(Boolean).sort((a, b) => a.localeCompare(b)),
      },
    })
  } catch (error) {
    console.error('[company/student-resumes] Could not load student resumes:', error)
    res.status(500).json({ message: 'Could not load student resumes' })
  }
}

export async function getStudentCompanyProfile(req, res) {
  if (req.user?.role !== 'company') {
    return res.status(403).json({ message: 'Company account required' })
  }
  if (!mongoose.isValidObjectId(req.params.studentId)) {
    return res.status(400).json({ message: 'Invalid student profile' })
  }

  try {
    const student = await User.findOne({ _id: req.params.studentId, role: 'student' })
      .select('name profilePhoto email phone location linkedin github website summary bio institute education degree currentSemester careerStatus currentRole currentCompany achievements skills domain profession specialization yearsExperience portfolioUrl resumeUrl certifications aiVisibilityScore verificationBadge skillTests codingPlatforms')
      .lean()
    if (!student) return res.status(404).json({ message: 'Student profile not found' })
    const { _id, ...profile } = student
    res.json({ student: { ...profile, id: String(_id) } })
  } catch (error) {
    console.error('[company/student-profile] Could not load student profile:', error)
    res.status(500).json({ message: 'Could not load student profile' })
  }
}

export async function listInstituteAmbassadors(req, res) {
  if (req.user?.role !== 'company') {
    return res.status(403).json({ message: 'Company account required' })
  }

  try {
    const [assignments, instituteCounts] = await Promise.all([
      InstituteAmbassador.find()
        .populate({ path: 'student', match: { role: 'student' }, select: 'name institute profession currentRole domain resumeUrl' })
        .sort({ institute: 1 })
        .lean(),
      User.aggregate([
        { $match: { role: 'student', institute: { $type: 'string' } } },
        { $addFields: { normalizedInstitute: { $toLower: { $trim: { input: '$institute' } } } } },
        { $match: { normalizedInstitute: { $ne: '' } } },
        { $group: { _id: '$normalizedInstitute', studentCount: { $sum: 1 } } },
      ]),
    ])
    const countByInstitute = new Map(instituteCounts.map(({ _id, studentCount }) => [_id, studentCount]))
    const ambassadors = assignments
      .filter((assignment) => assignment.student
        && String(assignment.student.institute || '').trim().replace(/\s+/g, ' ').toLowerCase() === assignment.instituteKey)
      .map((assignment) => {
        const { _id, ...student } = assignment.student
        return {
          institute: assignment.institute,
          studentCount: countByInstitute.get(assignment.instituteKey) || 0,
          student: { ...student, id: String(_id) },
        }
      })
    res.json({ ambassadors })
  } catch (error) {
    console.error('[company/institute-ambassadors] Could not load ambassadors:', error)
    res.status(500).json({ message: 'Could not load institute ambassadors' })
  }
}

export async function listCompanyInstitutes(req, res) {
  if (req.user?.role !== 'company') {
    return res.status(403).json({ message: 'Company account required' })
  }

  try {
    const institutes = await User.aggregate([
      { $match: { role: 'student', institute: { $type: 'string' } } },
      { $addFields: { normalizedInstitute: { $toLower: { $trim: { input: '$institute' } } } } },
      { $match: { normalizedInstitute: { $ne: '' } } },
      { $sort: { institute: 1, createdAt: 1, _id: 1 } },
      {
        $group: {
          _id: '$normalizedInstitute',
          institute: { $first: '$institute' },
          studentCount: { $sum: 1 },
        },
      },
      { $sort: { institute: 1 } },
      { $project: { _id: 0, institute: 1, studentCount: 1 } },
    ])
    res.json({ institutes })
  } catch (error) {
    console.error('[company/institutes] Could not load institute counts:', error)
    res.status(500).json({ message: 'Could not load institute counts' })
  }
}

export async function listCompanyApplications(req, res) {
  if (req.user?.role !== 'company') {
    return res.status(403).json({ message: 'Company account required' })
  }

  try {
    const opportunities = await Opportunity.find({ company: req.user._id }).select('_id type').lean()
    if (!opportunities.length) return res.json({ applications: [], total: 0 })
    const ownedOpportunityTypes = opportunities.map(({ _id, type }) => ({
      opportunityId: String(_id),
      opportunityType: type,
    }))
    const ownedApplicationFilter = { $or: ownedOpportunityTypes }
    const [records, countResult] = await Promise.all([
      Application.find(ownedApplicationFilter)
        .populate({
          path: 'user',
          match: { role: 'student' },
          select: 'name institute degree domain profession currentRole skills summary resumeUrl linkedin',
        })
        .sort({ createdAt: -1 })
        .limit(250)
        .lean(),
      Application.aggregate([
        { $match: ownedApplicationFilter },
        { $lookup: { from: User.collection.name, localField: 'user', foreignField: '_id', as: 'student' } },
        { $unwind: '$student' },
        { $match: { 'student.role': 'student' } },
        { $count: 'total' },
      ]),
    ])
    const certificateRecords = await Certificate.find({ application: { $in: records.map(({ _id }) => _id) } })
      .select('application certificateId')
      .lean()
    const certificateIds = new Map(certificateRecords.map((certificate) => [String(certificate.application), certificate.certificateId]))
    const applications = records.filter((record) => record.user).map((record) => {
      const { _id, ...student } = record.user
      return {
        id: String(record._id),
        title: record.title,
        organization: record.organization,
        status: record.status,
        certificateId: certificateIds.get(String(record._id)) || '',
        createdAt: record.createdAt,
        student: { ...student, id: String(_id) },
      }
    })
    res.json({ applications, total: countResult[0]?.total || 0, limit: 250 })
  } catch (error) {
    console.error('[company/applications] Could not load applications:', error)
    res.status(500).json({ message: 'Could not load company applications' })
  }
}

export async function issueCompanyApplicationCertificate(req, res) {
  if (req.user?.role !== 'company') {
    return res.status(403).json({ message: 'Company account required' })
  }
  if (!mongoose.isValidObjectId(req.params.applicationId)) {
    return res.status(404).json({ message: 'Application not found' })
  }

  const { completionDate, grade = '', skillsVerified = [] } = req.body || {}
  const parsedCompletionDate = typeof completionDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(completionDate)
    ? new Date(`${completionDate}T00:00:00.000Z`)
    : new Date(Number.NaN)
  if (Number.isNaN(parsedCompletionDate.getTime()) || parsedCompletionDate.toISOString().slice(0, 10) !== completionDate || parsedCompletionDate > new Date()) {
    return res.status(400).json({ message: 'Enter a valid completion date that is not in the future' })
  }
  if (typeof grade !== 'string' || grade.trim().length > 120
    || !Array.isArray(skillsVerified)
    || skillsVerified.length > 30
    || skillsVerified.some((skill) => typeof skill !== 'string' || skill.trim().length > 80)) {
    return res.status(400).json({ message: 'Check the grade and verified skills and try again' })
  }

  try {
    const application = await Application.findById(req.params.applicationId)
    if (!application) return res.status(404).json({ message: 'Application not found' })
    if (application.status !== 'accepted') {
      return res.status(409).json({ message: 'Approve the application before issuing a certificate' })
    }
    if (!await User.exists({ _id: application.user, role: 'student' })) {
      return res.status(404).json({ message: 'Student recipient not found' })
    }
    if (!mongoose.isValidObjectId(application.opportunityId)) {
      return res.status(403).json({ message: 'This application is not connected to a company posting' })
    }
    const opportunity = await Opportunity.findOne({
      _id: application.opportunityId,
      company: req.user._id,
      type: application.opportunityType,
    }).select('_id type title')
    if (!opportunity) return res.status(403).json({ message: 'You can only issue certificates for your own postings' })

    const existing = await Certificate.findOne({ application: application._id }).select('certificateId')
    if (existing) return res.status(409).json({ message: 'A certificate has already been issued for this application', certificateId: existing.certificateId })

    const programType = opportunity.type === 'internship' ? 'internship' : opportunity.type === 'hackathon' ? 'hackathon' : 'work'
    const certificateId = `JS-${new Date().getFullYear()}-${randomBytes(5).toString('hex').toUpperCase()}`
    const certificate = await Certificate.create({
      certificateId,
      application: application._id,
      user: application.user,
      programName: opportunity.title,
      programType,
      organization: req.user.companyName || req.user.name,
      completionDate: parsedCompletionDate,
      grade: grade.trim(),
      skillsVerified: skillsVerified.map((skill) => skill.trim()).filter(Boolean),
      issuedBy: req.user._id,
    })
    await Notification.create({
      user: application.user,
      application: application._id,
      title: 'Certificate issued',
      message: `${req.user.companyName || req.user.name} issued you a certificate for ${opportunity.title}.`,
      link: '/portal/student#my-certificates',
    }).catch((notificationError) => {
      console.error('[company/certificate] Could not notify student:', notificationError)
    })

    return res.status(201).json({ certificate: { id: certificate.certificateId, programName: certificate.programName } })
  } catch (error) {
    if (error.code === 11000) {
      const existing = await Certificate.findOne({ application: req.params.applicationId }).select('certificateId').catch(() => null)
      if (existing) return res.status(409).json({ message: 'A certificate has already been issued for this application', certificateId: existing.certificateId })
    }
    console.error('[company/certificate] Could not issue certificate:', error)
    return res.status(500).json({ message: 'Could not issue the certificate' })
  }
}

export async function updateCompanyApplicationStatus(req, res) {
  if (req.user?.role !== 'company') {
    return res.status(403).json({ message: 'Company account required' })
  }

  const { status } = req.body || {}
  if (!['under_review', 'accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Choose a valid application status' })
  }
  if (!mongoose.isValidObjectId(req.params.applicationId)) {
    return res.status(404).json({ message: 'Application not found' })
  }

  try {
    const application = await Application.findById(req.params.applicationId)
    if (!application) return res.status(404).json({ message: 'Application not found' })
    if (!mongoose.isValidObjectId(application.opportunityId)) {
      return res.status(403).json({ message: 'This application is not connected to a company posting' })
    }
    const ownedOpportunity = await Opportunity.findOne({
      _id: application.opportunityId,
      company: req.user._id,
      type: application.opportunityType,
    }).select('_id')
    if (!ownedOpportunity) return res.status(403).json({ message: 'You can only update applications for your own posts' })

    application.status = status
    await application.save()

    const message = status === 'accepted'
      ? `Your application for ${application.title} at ${req.user.companyName || req.user.name} was approved.`
      : status === 'rejected'
        ? `Your application for ${application.title} at ${req.user.companyName || req.user.name} was declined.`
        : `Your application for ${application.title} at ${req.user.companyName || req.user.name} is under review.`
    await Notification.create({
      user: application.user,
      application: application._id,
      title: status === 'accepted' ? 'Application approved' : status === 'rejected' ? 'Application update' : 'Application under review',
      message,
      link: '/portal/student',
    }).catch((notificationError) => {
      console.error('[company/application-status] Could not notify student:', notificationError)
    })

    return res.json({ application: { id: String(application._id), status: application.status } })
  } catch (error) {
    console.error('[company/application-status] Could not update application:', error)
    return res.status(500).json({ message: 'Could not update application status' })
  }
}
