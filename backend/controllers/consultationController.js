import Consultation from '../models/Consultation.js'
import CareerSession from '../models/CareerSession.js'
import User from '../models/User.js'
import mongoose from 'mongoose'

export async function listPublicConsultants(req, res) {
  try {
    const consultants = await User.find({ role: 'consultant', isBlocked: { $ne: true } })
      .select('name profilePhoto specialization profession domain yearsExperience skills summary bio location institute verificationBadge')
      .sort({ 'verificationBadge.verified': -1, createdAt: -1 })
      .limit(100)
      .lean()

    res.json({
      consultants: consultants.map((c) => ({
        id: String(c._id),
        name: c.name,
        profilePhoto: c.profilePhoto || '',
        specialization: c.specialization || c.domain || c.profession || 'Advisory',
        profession: c.profession || '',
        domain: c.domain || '',
        yearsExperience: c.yearsExperience ?? null,
        skills: Array.isArray(c.skills) ? c.skills : [],
        summary: c.summary || c.bio || '',
        location: c.location || '',
        institute: c.institute || '',
        verified: Boolean(c.verificationBadge?.verified),
      })),
    })
  } catch (err) {
    console.error('[consultations/consultants] Could not load consultants:', err)
    res.status(500).json({ message: 'Could not load consultants.' })
  }
}

export async function createStudentConsultation(req, res) {
  const { sessionId, description } = req.body || {}
  if (!['student', 'candidate'].includes(req.user?.role)) {
    return res.status(403).json({ message: 'Student accounts can request career sessions.' })
  }
  if (!mongoose.isValidObjectId(sessionId)) return res.status(400).json({ message: 'Choose a valid published session.' })
  if (description && (typeof description !== 'string' || description.length > 1000)) {
    return res.status(400).json({ message: 'Session details are too long.' })
  }
  try {
    const session = await CareerSession.findOne({ _id: sessionId, published: true })
    if (!session) return res.status(404).json({ message: 'This session is no longer available.' })
    if (session.date < new Date(new Date().setHours(0, 0, 0, 0))) return res.status(400).json({ message: 'This session has already passed.' })
    const duplicate = await Consultation.exists({ user: req.user._id, careerSession: session._id, status: { $in: ['pending', 'confirmed'] } })
    if (duplicate) return res.status(409).json({ message: 'You already requested this session time.' })
    if (session.capacity) {
      const activeRequests = await Consultation.countDocuments({ careerSession: session._id, status: { $in: ['pending', 'confirmed'] } })
      if (activeRequests >= session.capacity) return res.status(409).json({ message: 'This session is full.' })
    }

    const consultation = await Consultation.create({
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone || 'Not provided',
      service: `${session.category} session: ${session.title}`.slice(0, 180),
      date: session.date.toISOString().slice(0, 10),
      time: session.startTime,
      mode: session.mode,
      description: [session.hostName, session.hostTitle, typeof description === 'string' ? description.trim() : ''].filter(Boolean).join(' · ').slice(0, 1000),
      careerSession: session._id,
      status: 'pending',
      user: req.user._id,
    })
    res.status(201).json({ consultation })
  } catch (err) {
    console.error('[consultations/request] Could not create student session request:', err)
    res.status(500).json({ message: 'Could not request this session.' })
  }
}

export async function listMyConsultations(req, res) {
  try {
    const consultations = await Consultation.find({ user: req.user._id }).sort({ date: 1, time: 1 }).limit(50).lean()
    res.json({ consultations: consultations.map(({ _id, ...consultation }) => ({ ...consultation, id: String(_id) })) })
  } catch (err) {
    console.error('[consultations/mine] Could not load student sessions:', err)
    res.status(500).json({ message: 'Could not load your sessions.' })
  }
}

export async function createConsultation(req, res) {
  try {
    const consultation = await Consultation.create(req.body)
    res.status(201).json(consultation)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

export async function listConsultations(req, res) {
  const consultations = await Consultation.find().sort({ createdAt: -1 })
  res.json(consultations)
}

export async function updateConsultationStatus(req, res) {
  try {
    const { status } = req.body
    const consultation = await Consultation.findByIdAndUpdate(req.params.id, { status }, { new: true })
    if (!consultation) return res.status(404).json({ message: 'Consultation not found' })
    res.json(consultation)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
