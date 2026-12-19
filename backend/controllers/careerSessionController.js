import mongoose from 'mongoose'
import CareerSession from '../models/CareerSession.js'

const allowedTypes = ['consultation', 'live_session', 'mock_interview', 'workshop']

function sessionFields(body = {}) {
  return {
    title: String(body.title || '').trim(),
    category: String(body.category || '').trim(),
    sessionType: String(body.sessionType || 'consultation'),
    hostName: String(body.hostName || '').trim(),
    hostTitle: String(body.hostTitle || '').trim(),
    description: String(body.description || '').trim(),
    date: body.date,
    startTime: String(body.startTime || '').trim(),
    durationMinutes: Number(body.durationMinutes || 30),
    mode: body.mode || 'Online',
    location: String(body.location || '').trim(),
    fee: Number(body.fee || 0),
    capacity: body.capacity === '' || body.capacity == null ? undefined : Number(body.capacity),
    published: body.published === true,
  }
}

function validateSession(fields) {
  if (!fields.title || !fields.category || !fields.hostName || !fields.description || !fields.date || !fields.startTime) {
    return 'Title, category, host, description, date, and start time are required.'
  }
  if (!allowedTypes.includes(fields.sessionType)) return 'Choose a valid session type.'
  if (!['Online', 'Offline'].includes(fields.mode)) return 'Choose Online or Offline mode.'
  const date = new Date(fields.date)
  if (Number.isNaN(date.getTime())) return 'Choose a valid session date.'
  if (!Number.isInteger(fields.durationMinutes) || fields.durationMinutes < 15 || fields.durationMinutes > 480) return 'Duration must be between 15 and 480 minutes.'
  if (!Number.isFinite(fields.fee) || fields.fee < 0 || fields.fee > 1000000) return 'Fee must be zero or more.'
  if (fields.capacity !== undefined && (!Number.isInteger(fields.capacity) || fields.capacity < 1 || fields.capacity > 10000)) return 'Capacity must be between 1 and 10000.'
  return ''
}

export async function listPublishedCareerSessions(req, res) {
  try {
    const sessions = await CareerSession.find({ published: true, date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } })
      .sort({ date: 1, startTime: 1 })
      .limit(200)
      .lean()
    res.json({ sessions })
  } catch (error) {
    console.error('[career-sessions] Could not load published sessions:', error)
    res.status(500).json({ message: 'Could not load career sessions.' })
  }
}

export async function listAdminCareerSessions(req, res) {
  try {
    const sessions = await CareerSession.find().sort({ date: -1, createdAt: -1 }).limit(500).lean()
    res.json({ sessions })
  } catch (error) {
    console.error('[admin/career-sessions] Could not load sessions:', error)
    res.status(500).json({ message: 'Could not load career sessions.' })
  }
}

export async function createCareerSession(req, res) {
  const fields = sessionFields(req.body)
  const errorMessage = validateSession(fields)
  if (errorMessage) return res.status(400).json({ message: errorMessage })
  try {
    const session = await CareerSession.create({ ...fields, createdBy: req.user._id })
    res.status(201).json({ session })
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message })
    console.error('[admin/career-sessions] Could not create session:', error)
    res.status(500).json({ message: 'Could not create career session.' })
  }
}

export async function updateCareerSession(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Career session not found.' })
  const fields = sessionFields(req.body)
  const errorMessage = validateSession(fields)
  if (errorMessage) return res.status(400).json({ message: errorMessage })
  try {
    const session = await CareerSession.findByIdAndUpdate(req.params.id, { $set: fields }, { new: true, runValidators: true })
    if (!session) return res.status(404).json({ message: 'Career session not found.' })
    res.json({ session })
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message })
    console.error('[admin/career-sessions] Could not update session:', error)
    res.status(500).json({ message: 'Could not update career session.' })
  }
}

export async function deleteCareerSession(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Career session not found.' })
  try {
    const session = await CareerSession.findByIdAndDelete(req.params.id)
    if (!session) return res.status(404).json({ message: 'Career session not found.' })
    res.json({ message: 'Career session removed.' })
  } catch (error) {
    console.error('[admin/career-sessions] Could not delete session:', error)
    res.status(500).json({ message: 'Could not remove career session.' })
  }
}
