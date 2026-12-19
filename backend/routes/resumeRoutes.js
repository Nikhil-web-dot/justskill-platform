import { Router } from 'express'
import {
  analyzeResume,
  assistResume,
  deliverVerifiedResume,
  downloadVerifiedPdf,
  enhanceUploadedResume,
  generateResumeFromPrompt,
  getVerificationStatus,
} from '../controllers/resumeController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.post('/analyze', protect, analyzeResume)
router.post('/assist', protect, assistResume)
router.post('/enhance', protect, enhanceUploadedResume)
router.post('/generate-from-prompt', protect, generateResumeFromPrompt)
router.get('/verification-status', protect, getVerificationStatus)
router.get('/download-verified-pdf', protect, downloadVerifiedPdf)
router.post('/deliver-verified', protect, deliverVerifiedResume)

export default router
