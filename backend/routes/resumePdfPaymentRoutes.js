import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { createResumePdfOrder, getResumePdfCredits, useResumePdfCredit, verifyResumePdfPayment } from '../controllers/resumePdfPaymentController.js'

const router = Router()
router.use(protect)
router.get('/resume-pdf/credits', getResumePdfCredits)
router.post('/resume-pdf/order', createResumePdfOrder)
router.post('/resume-pdf/verify', verifyResumePdfPayment)
router.post('/resume-pdf/use-credit', useResumePdfCredit)

export default router
