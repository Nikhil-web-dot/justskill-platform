import mongoose from 'mongoose'

const resumePdfPurchaseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  razorpayOrderId: { type: String, required: true, unique: true },
  razorpayPaymentId: { type: String, unique: true, sparse: true },
  amount: { type: Number, required: true },
  currency: { type: String, required: true, default: 'INR' },
  status: { type: String, enum: ['created', 'paid'], default: 'created', index: true },
  remainingCredits: { type: Number, default: 0, min: 0, max: 3 },
  paidAt: { type: Date },
}, { timestamps: true })

export default mongoose.model('ResumePdfPurchase', resumePdfPurchaseSchema)
