import { Router } from 'express'
import { createCareerSession, deleteCareerSession, listAdminCareerSessions, listPublishedCareerSessions, updateCareerSession } from '../controllers/careerSessionController.js'
import { adminOnly, protect } from '../middleware/auth.js'

const router = Router()
router.get('/', listPublishedCareerSessions)
router.get('/admin', protect, adminOnly, listAdminCareerSessions)
router.post('/', protect, adminOnly, createCareerSession)
router.patch('/:id', protect, adminOnly, updateCareerSession)
router.delete('/:id', protect, adminOnly, deleteCareerSession)

export default router
