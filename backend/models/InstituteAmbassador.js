import mongoose from 'mongoose'

const instituteAmbassadorSchema = new mongoose.Schema({
  instituteKey: { type: String, required: true, unique: true, trim: true, lowercase: true },
  institute: { type: String, required: true, trim: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  testName: { type: String, required: true, trim: true, maxlength: 120 },
  testResult: { type: String, required: true, trim: true, maxlength: 300 },
  selectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  selectedAt: { type: Date, default: Date.now },
}, { timestamps: true })

export default mongoose.model('InstituteAmbassador', instituteAmbassadorSchema)
