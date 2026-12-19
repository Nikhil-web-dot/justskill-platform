import { Router } from 'express'
import { listTeamMembers, createTeamMember } from '../controllers/teamController.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = Router()
router.get('/', listTeamMembers)
router.post('/', protect, adminOnly, createTeamMember)

export default router
