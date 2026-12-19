import Service from '../models/Service.js'

export async function listServices(req, res) {
  const services = await Service.find()
  res.json(services)
}

export async function getService(req, res) {
  const service = await Service.findOne({ slug: req.params.slug })
  if (!service) return res.status(404).json({ message: 'Service not found' })
  res.json(service)
}

export async function createService(req, res) {
  try {
    const service = await Service.create(req.body)
    res.status(201).json(service)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
