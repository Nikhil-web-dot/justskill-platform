import { Router } from 'express'
import { searchCases, getCase, createCase } from '../controllers/caseController.js'
import { protect, adminOnly, optionalAuth } from '../middleware/auth.js'

const router = Router()
router.get('/', optionalAuth, searchCases)
router.get('/:id', optionalAuth, getCase)
router.post('/', protect, adminOnly, createCase)

export default router
