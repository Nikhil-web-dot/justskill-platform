import nodemailer from 'nodemailer'
import Application from '../models/Application.js'
import Notification from '../models/Notification.js'

const allowedTypes = ['internship', 'job', 'competition', 'hackathon', 'other']

export async function listMyApplications(req, res) {
  try {
    const applications = await Application.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()
    res.json({ applications: applications.map(({ _id, ...application }) => ({ ...application, id: String(_id) })) })
  } catch (error) {
    console.error('[applications] Could not load student applications:', error)
    res.status(500).json({ message: 'Could not load your applications' })
  }
}

function createEmailTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null
  const port = Number(SMTP_PORT || 587)
  return {
    transporter: nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    }),
    from: SMTP_FROM || SMTP_USER,
  }
}

export async function submitApplication(req, res) {
  const { opportunityId, opportunityType, title, organization, teamName, teamMembers } = req.body
  if (req.user?.role === 'company' && opportunityType === 'internship') {
    return res.status(403).json({ message: 'Company accounts cannot apply for internships.' })
  }
  if (typeof opportunityId !== 'string' || !opportunityId.trim()
    || !allowedTypes.includes(opportunityType)
    || typeof title !== 'string' || !title.trim()
    || typeof organization !== 'string' || !organization.trim()) {
    return res.status(400).json({ message: 'A valid opportunity ID, type, title, and organization are required' })
  }

  let application
  try {
    application = await Application.create({
      user: req.user._id,
      opportunityId: opportunityId.trim(),
      opportunityType,
      title: title.trim(),
      organization: organization.trim(),
      ...(opportunityType === 'hackathon' && {
        teamName: typeof teamName === 'string' ? teamName.trim() : '',
        teamMembers: Array.isArray(teamMembers) ? teamMembers.filter((email) => typeof email === 'string').map((email) => email.trim()).filter(Boolean) : [],
      }),
    })
    const notification = await Notification.create({
      user: req.user._id,
      application: application._id,
      title: 'Application submitted',
      message: `Your application for ${application.title} at ${application.organization} was received.`,
      link: `/portal/${req.user.role}`,
    })

    let emailSent = false
    let mail = null
    try {
      mail = createEmailTransport()
    } catch (mailSetupError) {
      console.error('[applications] Could not initialize confirmation email transport:', mailSetupError)
    }
    if (mail) {
      try {
        await mail.transporter.sendMail({
          from: mail.from,
          to: req.user.email,
          subject: `Application received: ${application.title}`,
          text: `Hello ${req.user.name},\n\nWe received your application for ${application.title} at ${application.organization}. You can view updates in your JUSTSKILL account notifications.\n\nJUSTSKILL & Co.`,
          html: `<p>Hello ${escapeHtml(req.user.name)},</p><p>We received your application for <strong>${escapeHtml(application.title)}</strong> at <strong>${escapeHtml(application.organization)}</strong>.</p><p>You can view updates in your JUSTSKILL account notifications.</p><p>JUSTSKILL &amp; Co.</p>`,
        })
        emailSent = true
      } catch (mailError) {
        console.error('[applications] Application saved, but confirmation email failed:', mailError)
      }
    }

    res.status(201).json({
      application: { id: application._id, status: application.status },
      notification: { id: notification._id, title: notification.title, message: notification.message },
      emailSent,
    })
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'You have already applied for this opportunity.' })
    if (application) await Application.deleteOne({ _id: application._id }).catch(() => {})
    console.error('[applications] Could not submit application:', err)
    res.status(500).json({ message: 'Could not submit your application' })
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}
