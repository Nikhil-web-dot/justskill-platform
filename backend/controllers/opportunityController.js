import mongoose from 'mongoose'
import Opportunity from '../models/Opportunity.js'
import User from '../models/User.js'

const allowedTypes = ['job', 'internship', 'hackathon']

function toPublicOpportunity(record) {
  return {
    id: String(record._id),
    type: record.type,
    title: record.title,
    department: record.department || '',
    category: record.department || '',
    compensation: record.compensation || '',
    salary: record.compensation || '',
    stipend: record.compensation || '',
    prizePool: record.compensation || '',
    skills: record.skills || [],
    description: record.description,
    banner: record.banner || '',
    company: record.company?.companyName || record.company?.name || 'Company',
    companyLogo: record.company?.companyLogo || '',
    industry: record.company?.industry || '',
    location: record.location || record.company?.location || 'Not specified',
    employmentType: record.type === 'job' ? 'Full-time' : '',
    workMode: record.workMode || '',
    duration: record.duration || '',
    eligibility: record.eligibility || '',
    deadline: record.deadline || '',
    internshipType: record.internshipType || '',
    additionalInfo: record.additionalInfo || '',
    eventDate: '',
    status: 'Upcoming',
    mode: 'Online',
    theme: record.description,
    teamSize: 'Not specified',
    participantsCount: 0,
    createdAt: record.createdAt,
    problemStatements: record.type === 'hackathon' ? [record.description] : [],
    rules: [],
    timeline: [],
    sponsors: record.type === 'hackathon' ? [record.company?.companyName || record.company?.name || 'Company'] : [],
  }
}

export async function listPublicOpportunities(req, res) {
  const requestedType = req.query.type
  const type = requestedType === 'competition' ? 'hackathon' : requestedType
  if (requestedType && (!['competition', ...allowedTypes].includes(requestedType) || !allowedTypes.includes(type))) {
    return res.status(400).json({ message: 'Invalid opportunity type' })
  }
  try {
    const companies = await User.find({ role: 'company', isBlocked: { $ne: true } }).select('_id')
    const records = await Opportunity.find({ ...(type ? { type } : {}), company: { $in: companies.map((company) => company._id) } })
      .populate({ path: 'company', select: 'name companyName companyLogo industry location role isBlocked' })
      .sort({ createdAt: -1 })
      .limit(500)
      .lean()
    res.json({ opportunities: records.filter((record) => record.company?.role === 'company' && !record.company.isBlocked).map(toPublicOpportunity) })
  } catch (error) {
    console.error('[opportunities] Could not load opportunities:', error)
    res.status(500).json({ message: 'Could not load opportunities' })
  }
}

export async function listCompanyOpportunities(req, res) {
  if (req.user?.role !== 'company') return res.status(403).json({ message: 'Company account required' })
  try {
    const records = await Opportunity.find({ company: req.user._id }).sort({ createdAt: -1 }).lean()
    res.json({ opportunities: records.map((record) => toPublicOpportunity({ ...record, company: req.user })) })
  } catch (error) {
    console.error('[opportunities] Could not load company postings:', error)
    res.status(500).json({ message: 'Could not load company postings' })
  }
}

export async function createCompanyOpportunity(req, res) {
  if (req.user?.role !== 'company') return res.status(403).json({ message: 'Company account required' })
  const { type, title, department, compensation, skills, description, banner, duration, eligibility, location, workMode, internshipType, deadline, additionalInfo } = req.body || {}
  if (!allowedTypes.includes(type) || typeof title !== 'string' || !title.trim() || typeof description !== 'string' || !description.trim()) {
    return res.status(400).json({ message: 'Type, title, and description are required' })
  }
  if (banner && (typeof banner !== 'string' || !/^data:image\/png;base64,/.test(banner))) {
    return res.status(400).json({ message: 'Banner must be a PNG image' })
  }
  if (banner && banner.length > 2800000) return res.status(413).json({ message: 'Banner must be 2 MB or smaller' })
  try {
    const record = await Opportunity.create({
      company: req.user._id,
      type,
      title: title.trim(),
      department: typeof department === 'string' ? department.trim() : '',
      compensation: typeof compensation === 'string' ? compensation.trim() : '',
      ...(type === 'internship' && {
        duration: typeof duration === 'string' ? duration.trim() : '',
        eligibility: typeof eligibility === 'string' ? eligibility.trim() : '',
        location: typeof location === 'string' ? location.trim() : '',
        workMode: typeof workMode === 'string' ? workMode.trim() : '',
        internshipType: typeof internshipType === 'string' ? internshipType.trim() : '',
        deadline: typeof deadline === 'string' ? deadline.trim() : '',
        additionalInfo: typeof additionalInfo === 'string' ? additionalInfo.trim() : '',
      }),
      skills: Array.isArray(skills) ? skills.filter((skill) => typeof skill === 'string').map((skill) => skill.trim()).filter(Boolean).slice(0, 30) : [],
      description: description.trim(),
      banner: banner || '',
    })
    res.status(201).json({ opportunity: toPublicOpportunity({ ...record.toObject(), company: req.user }) })
  } catch (error) {
    console.error('[opportunities] Could not create company posting:', error)
    res.status(500).json({ message: 'Could not publish opportunity' })
  }
}

export async function getPublicOpportunity(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Opportunity not found' })
  try {
    const record = await Opportunity.findById(req.params.id)
      .populate({ path: 'company', select: 'name companyName companyLogo industry location role isBlocked' })
      .lean()
    if (!record || record.company?.role !== 'company' || record.company.isBlocked) {
      return res.status(404).json({ message: 'Opportunity not found' })
    }
    return res.json({ opportunity: toPublicOpportunity(record) })
  } catch (error) {
    console.error('[opportunities] Could not load opportunity:', error)
    return res.status(500).json({ message: 'Could not load opportunity' })
  }
}
