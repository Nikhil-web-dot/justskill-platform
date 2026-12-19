import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { connectDB } from './config/db.js'
import { createRateLimiter, enforceHttps, sanitizeNoSql, securityHeaders } from './middleware/security.js'

import authRoutes from './routes/authRoutes.js'
import instituteNetworkRoutes from './routes/instituteNetworkRoutes.js'
import certificateRoutes from './routes/certificateRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import consultationRoutes from './routes/consultationRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import serviceRoutes from './routes/serviceRoutes.js'
import articleRoutes from './routes/articleRoutes.js'
import caseRoutes from './routes/caseRoutes.js'
import testimonialRoutes from './routes/testimonialRoutes.js'
import teamRoutes from './routes/teamRoutes.js'
import founderSpotlightRoutes from './routes/founderSpotlightRoutes.js'
import resumeRoutes from './routes/resumeRoutes.js'
import resumePdfPaymentRoutes from './routes/resumePdfPaymentRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import companyRoutes from './routes/companyRoutes.js'
import opportunityRoutes from './routes/opportunityRoutes.js'
import careerSessionRoutes from './routes/careerSessionRoutes.js'
import hubRoutes from './routes/hubRoutes.js'

dotenv.config()

const app = express()

app.set('trust proxy', 1)
app.disable('x-powered-by')
app.use(enforceHttps)
app.use(securityHeaders)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true)
      }
      return callback(new Error('Not allowed by CORS'))
    },
    credentials: true,
  })
)
app.use(express.json({ limit: '12mb' }))
app.use(sanitizeNoSql)
app.use('/api', createRateLimiter({ windowMs: 15 * 60 * 1000, max: 300 }))

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/companies', companyRoutes)
app.use('/api/opportunities', opportunityRoutes)
app.use('/api/career-sessions', careerSessionRoutes)
app.use('/api/hub', hubRoutes)
app.use('/api/network', instituteNetworkRoutes)
app.use('/api/certificates', certificateRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/consultations', consultationRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/services', serviceRoutes)
app.use('/api/articles', articleRoutes)
app.use('/api/cases', caseRoutes)
app.use('/api/testimonials', testimonialRoutes)
app.use('/api/team', teamRoutes)
app.use('/api/founder-spotlight', founderSpotlightRoutes)
app.use('/api/resume', resumeRoutes)
app.use('/api/payments', resumePdfPaymentRoutes)

app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }))

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendDist = path.resolve(__dirname, '../frontend/dist')
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist))
  app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'))
  })
} else {
  app.get('/', (req, res) => {
    res.json({
      status: 'ok',
      service: 'JUSTSKILL & Co. API',
      health: '/api/health',
      frontend: process.env.CLIENT_URL || 'Cloudflare Pages',
    })
  })
  app.use((req, res) => res.status(404).json({ message: 'Route not found' }))
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Server error' })
})

const PORT = process.env.PORT || 5000

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
})
