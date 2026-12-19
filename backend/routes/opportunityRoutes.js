import { Router } from 'express'
import { createCompanyOpportunity, getPublicOpportunity, listCompanyOpportunities, listPublicOpportunities } from '../controllers/opportunityController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.get('/', listPublicOpportunities)
router.get('/company', protect, listCompanyOpportunities)
router.post('/', protect, createCompanyOpportunity)
router.get('/:id', getPublicOpportunity)

export default router
