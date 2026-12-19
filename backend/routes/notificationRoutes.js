import { Router } from 'express'
import { listNotifications, markNotificationRead } from '../controllers/notificationController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.get('/', protect, listNotifications)
router.patch('/:id/read', protect, markNotificationRead)

export default router
