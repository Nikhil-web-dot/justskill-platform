import { Router } from 'express'
import { getStudentCompanyProfile, issueCompanyApplicationCertificate, listCompanyApplications, listCompanyInstitutes, listInstituteAmbassadors, listStudentResumes, updateCompanyApplicationStatus } from '../controllers/companyController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.get('/student-resumes', protect, listStudentResumes)
router.get('/students/:studentId', protect, getStudentCompanyProfile)
router.get('/institute-ambassadors', protect, listInstituteAmbassadors)
router.get('/institutes', protect, listCompanyInstitutes)
router.get('/applications', protect, listCompanyApplications)
router.patch('/applications/:applicationId/status', protect, updateCompanyApplicationStatus)
router.post('/applications/:applicationId/certificate', protect, issueCompanyApplicationCertificate)

export default router
