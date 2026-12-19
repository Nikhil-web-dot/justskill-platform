import { Router } from 'express'
import { register, login, me, updateProfile, sendLoginOtp, sendRegistrationOtp, loginWithEmailOtp } from '../controllers/authController.js'
import { protect } from '../middleware/auth.js'
import { createRateLimiter } from '../middleware/security.js'

const router = Router()
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.',
})

router.post('/register', authLimiter, register)
router.post('/send-registration-otp', authLimiter, sendRegistrationOtp)
router.post('/send-login-otp', authLimiter, sendLoginOtp)
router.post('/login-otp', authLimiter, loginWithEmailOtp)
router.post('/login', authLimiter, login)
router.get('/me', protect, me)
router.patch('/profile', protect, updateProfile)

export default router
