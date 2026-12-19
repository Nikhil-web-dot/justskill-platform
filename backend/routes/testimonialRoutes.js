import { Router } from 'express'
import { listTestimonials, createTestimonial } from '../controllers/testimonialController.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = Router()
router.get('/', listTestimonials)
router.post('/', protect, adminOnly, createTestimonial)

export default router
