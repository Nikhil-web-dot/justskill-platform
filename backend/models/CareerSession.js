import mongoose from 'mongoose'

const careerSessionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  sessionType: { type: String, enum: ['consultation', 'live_session', 'mock_interview', 'workshop'], default: 'consultation' },
  hostName: { type: String, required: true, trim: true, maxlength: 120 },
  hostTitle: { type: String, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 2400 },
  date: { type: Date, required: true, index: true },
  startTime: { type: String, required: true, trim: true, maxlength: 30 },
  durationMinutes: { type: Number, default: 30, min: 15, max: 480 },
  mode: { type: String, enum: ['Online', 'Offline'], default: 'Online' },
  location: { type: String, trim: true, maxlength: 180 },
  fee: { type: Number, default: 0, min: 0, max: 1000000 },
  capacity: { type: Number, min: 1, max: 10000 },
  published: { type: Boolean, default: false, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true })

careerSessionSchema.index({ published: 1, date: 1, startTime: 1 })

export default mongoose.model('CareerSession', careerSessionSchema)
