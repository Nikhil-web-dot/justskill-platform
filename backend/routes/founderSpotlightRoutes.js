import { Router } from 'express'
import { getFounderSpotlight, saveFounderSpotlight } from '../controllers/founderSpotlightController.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = Router()

router.get('/', getFounderSpotlight)
router.put('/', protect, adminOnly, saveFounderSpotlight)

export default router
