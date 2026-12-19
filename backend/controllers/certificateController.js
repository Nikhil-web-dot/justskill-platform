import { randomBytes } from 'node:crypto'
import Certificate from '../models/Certificate.js'
import User from '../models/User.js'

function certificateResponse(certificate) {
  return {
    id: certificate.certificateId,
    programName: certificate.programName,
    programType: certificate.programType,
    organization: certificate.organization,
    issueDate: certificate.issueDate,
    completionDate: certificate.completionDate,
    grade: certificate.grade,
    skillsVerified: certificate.skillsVerified,
    status: certificate.status,
  }
}

export async function listMyCertificates(req, res) {
  try {
    const certificates = await Certificate.find({ user: req.user._id, status: 'valid' }).sort({ issueDate: -1 })
    res.json({ certificates: certificates.map(certificateResponse) })
  } catch (err) {
    console.error('[certificates/mine] Could not load certificates:', err)
    res.status(500).json({ message: 'Could not load your certificates' })
  }
}

export async function verifyCertificate(req, res) {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.certificateId, status: 'valid' })
    if (!certificate) return res.status(404).json({ message: 'Certificate not found' })
    const user = await User.findById(certificate.user).select('name')
    if (!user) return res.status(404).json({ message: 'Certificate recipient not found' })
    res.json({ certificate: { ...certificateResponse(certificate), recipientName: user.name } })
  } catch (err) {
    console.error('[certificates/verify] Could not verify certificate:', err)
    res.status(500).json({ message: 'Could not verify this certificate' })
  }
}

// Admins issue certificates only after verifying a platform internship or work completion.
export async function issueCertificate(req, res) {
  try {
    const {
      email,
      programName,
      programType,
      organization,
      completionDate,
      grade,
      skillsVerified = [],
    } = req.body

    const normalizedEmail = String(email || '').trim().toLowerCase()
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
      || typeof programName !== 'string' || !programName.trim()
      || typeof organization !== 'string' || !organization.trim()
      || !completionDate) {
      return res.status(400).json({ message: 'Recipient email, program name, organization, and completion date are required' })
    }
    if (!['internship', 'work', 'competition', 'hackathon', 'other'].includes(programType)) {
      return res.status(400).json({ message: 'Choose internship, work, competition, hackathon, or other as the program type' })
    }
    const parsedCompletionDate = new Date(completionDate)
    if (Number.isNaN(parsedCompletionDate.getTime()) || parsedCompletionDate > new Date()) {
      return res.status(400).json({ message: 'Enter a valid completion date that is not in the future' })
    }
    if (!Array.isArray(skillsVerified) || skillsVerified.some((skill) => typeof skill !== 'string')) {
      return res.status(400).json({ message: 'Verified skills must be a list of text values' })
    }

    const recipient = await User.findOne({ email: normalizedEmail })
    if (!recipient) return res.status(404).json({ message: 'No registered user found with that email' })

    const certificateId = `JS-${new Date().getFullYear()}-${randomBytes(5).toString('hex').toUpperCase()}`
    const certificate = await Certificate.create({
      certificateId,
      user: recipient._id,
      programName: programName.trim(),
      programType,
      organization: organization.trim(),
      completionDate: parsedCompletionDate,
      grade: typeof grade === 'string' ? grade.trim() : '',
      skillsVerified: skillsVerified.map((skill) => skill.trim()).filter(Boolean),
      issuedBy: req.user._id,
    })

    res.status(201).json({ certificate: certificateResponse(certificate) })
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'A certificate with that ID already exists. Please try again.' })
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message })
    console.error('[certificates/issue] Could not issue certificate:', err)
    res.status(500).json({ message: 'Could not issue the certificate' })
  }
}
