import Case from '../models/Case.js'
import { hasPremiumAccess } from '../utils.js'

export async function searchCases(req, res) {
  const { name, court, year, topic, citation } = req.query
  const filter = {}
  if (name) filter.title = { $regex: name, $options: 'i' }
  if (court) filter.court = { $regex: court, $options: 'i' }
  if (topic) filter.legalArea = { $regex: topic, $options: 'i' }
  if (citation) filter.citation = { $regex: citation, $options: 'i' }
  if (year) {
    filter.date = { $gte: new Date(`${year}-01-01`), $lte: new Date(`${year}-12-31`) }
  }

  const isPremiumUser = hasPremiumAccess(req.user)
  if (!isPremiumUser) filter.isPremium = false

  const cases = await Case.find(filter).sort({ date: -1 }).limit(50)
  res.json(cases)
}

export async function getCase(req, res) {
  const legalCase = await Case.findById(req.params.id).populate('relatedCases', 'title court date')
  if (!legalCase) return res.status(404).json({ message: 'Case not found' })
  if (legalCase.isPremium && !hasPremiumAccess(req.user)) {
    return res.status(403).json({ message: 'Premium subscription required' })
  }
  res.json(legalCase)
}

export async function createCase(req, res) {
  try {
    const legalCase = await Case.create(req.body)
    res.status(201).json(legalCase)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
