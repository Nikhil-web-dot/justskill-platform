import mongoose from 'mongoose'

const portalMessageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['message', 'mentoring_request'], default: 'message' },
    body: { type: String, trim: true, maxlength: 1500, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.model('PortalMessage', portalMessageSchema)
