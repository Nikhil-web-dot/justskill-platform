import { Router } from 'express'
import { protect, adminOnly } from '../middleware/auth.js'
import { issueCertificate, listMyCertificates, verifyCertificate } from '../controllers/certificateController.js'

const router = Router()

router.get('/mine', protect, listMyCertificates)
router.post('/', protect, adminOnly, issueCertificate)
router.get('/:certificateId', verifyCertificate)

export default router
