import Testimonial from '../models/Testimonial.js'

export async function listTestimonials(req, res) {
  const testimonials = await Testimonial.find().sort({ createdAt: -1 })
  res.json(testimonials)
}

export async function createTestimonial(req, res) {
  try {
    const testimonial = await Testimonial.create(req.body)
    res.status(201).json(testimonial)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
