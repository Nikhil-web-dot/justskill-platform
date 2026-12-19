import ContactMessage from '../models/ContactMessage.js'

export async function createContactMessage(req, res) {
  try {
    const message = await ContactMessage.create(req.body)
    res.status(201).json(message)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
