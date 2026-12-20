import { Router } from 'express'
import { createAdminCoupon, createAdminUser, listAdminUsers, setAdminInstituteAmbassador, setAdminSkillTestVerification, setAdminUserAccess, setAdminUserBlock, setAdminVerificationBadge, updateAdminUser } from '../controllers/adminController.js'
import { adminOnly, protect } from '../middleware/auth.js'

const router = Router()
router.get('/users', protect, adminOnly, listAdminUsers)
router.post('/users', protect, adminOnly, createAdminUser)
router.patch('/users/:id', protect, adminOnly, updateAdminUser)
router.patch('/users/:id/block', protect, adminOnly, setAdminUserBlock)
router.patch('/users/:id/verification-badge', protect, adminOnly, setAdminVerificationBadge)
router.patch('/users/:id/skill-tests/:testId', protect, adminOnly, setAdminSkillTestVerification)
router.patch('/users/:id/institute-ambassador', protect, adminOnly, setAdminInstituteAmbassador)
router.patch('/users/:id/access', protect, adminOnly, setAdminUserAccess)
router.post('/users/:id/coupons', protect, adminOnly, createAdminCoupon)

export default router
