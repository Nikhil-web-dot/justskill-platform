import { Router } from 'express'
import { createConsultation, createStudentConsultation, listConsultations, listMyConsultations, listPublicConsultants, updateConsultationStatus } from '../controllers/consultationController.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = Router()
router.get('/consultants', listPublicConsultants)
router.get('/mine', protect, listMyConsultations)
router.post('/request', protect, createStudentConsultation)
router.post('/', createConsultation)
router.get('/', protect, adminOnly, listConsultations)
router.patch('/:id/status', protect, adminOnly, updateConsultationStatus)

export default router
