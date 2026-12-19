import { Router } from 'express'
import { listServices, getService, createService } from '../controllers/serviceController.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = Router()
router.get('/', listServices)
router.get('/:slug', getService)
router.post('/', protect, adminOnly, createService)

export default router
