import FounderSpotlight from '../models/FounderSpotlight.js'

const editableFields = [
  'name',
  'designation',
  'organization',
  'photo',
  'quote',
  'bio',
  'leadershipDomains',
  'linkedinUrl',
]

export async function getFounderSpotlight(req, res) {
  const spotlight = await FounderSpotlight.findOne({ key: 'founder-spotlight' })
  if (!spotlight) return res.status(404).json({ message: 'Founder Spotlight has not been configured' })
  res.json(spotlight)
}

export async function saveFounderSpotlight(req, res) {
  const updates = Object.fromEntries(
    editableFields
      .filter((field) => Object.hasOwn(req.body, field))
      .map((field) => [field, req.body[field]])
  )

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'Provide at least one editable Founder Spotlight field' })
  }

  try {
    const spotlight = await FounderSpotlight.findOneAndUpdate(
      { key: 'founder-spotlight' },
      { $set: updates, $setOnInsert: { key: 'founder-spotlight' } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )
    res.json(spotlight)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
