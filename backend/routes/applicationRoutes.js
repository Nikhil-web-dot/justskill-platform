import { Router } from 'express'
import { listMyApplications, submitApplication } from '../controllers/applicationController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.get('/mine', protect, listMyApplications)
router.post('/', protect, submitApplication)

export default router
