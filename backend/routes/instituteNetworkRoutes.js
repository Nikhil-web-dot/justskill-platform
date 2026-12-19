import { Router } from 'express'
import { getInstituteNetwork } from '../controllers/instituteNetworkController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.get('/institute', protect, getInstituteNetwork)

export default router
