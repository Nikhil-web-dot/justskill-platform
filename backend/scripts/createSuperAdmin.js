import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'

dotenv.config()

const email = String(process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase()
const password = process.env.SUPER_ADMIN_PASSWORD || ''
const name = String(process.env.SUPER_ADMIN_NAME || 'Super Admin').trim()

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
  console.error('Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD (at least 8 characters) in backend/.env before running this command.')
  process.exit(1)
}

try {
  await connectDB()
  let admin = await User.findOne({ email }).select('+password')
  if (admin && admin.role !== 'admin') {
    throw new Error('That email already belongs to a non-admin account. Choose a separate admin email.')
  }

  if (!admin) admin = new User({ email, name, role: 'admin', emailVerified: true })
  admin.name = name
  admin.password = password
  admin.emailVerified = true
  await admin.save()
  console.log(`Super Admin account is ready for ${email}. Sign in at /login.`)
} catch (error) {
  console.error('Could not provision the Super Admin account:', error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
