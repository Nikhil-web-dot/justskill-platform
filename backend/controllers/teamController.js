import TeamMember from '../models/TeamMember.js'

export async function listTeamMembers(req, res) {
  const members = await TeamMember.find()
  res.json(members)
}

export async function createTeamMember(req, res) {
  try {
    const member = await TeamMember.create(req.body)
    res.status(201).json(member)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
