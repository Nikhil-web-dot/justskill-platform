import mongoose from 'mongoose'

const emailVerificationSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    purpose: { type: String, enum: ['registration', 'login'], default: 'registration', required: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
    attempts: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export default mongoose.model('EmailVerification', emailVerificationSchema)
