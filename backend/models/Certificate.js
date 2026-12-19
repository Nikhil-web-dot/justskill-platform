import mongoose from 'mongoose'

const certificateSchema = new mongoose.Schema(
  {
    certificateId: { type: String, required: true, unique: true, index: true },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', unique: true, sparse: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    programName: { type: String, required: true, trim: true },
    programType: { type: String, enum: ['internship', 'work', 'competition', 'hackathon', 'other'], required: true },
    organization: { type: String, required: true, trim: true },
    issueDate: { type: Date, default: Date.now, required: true },
    completionDate: { type: Date, required: true },
    grade: { type: String, trim: true },
    skillsVerified: [{ type: String, trim: true }],
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['valid', 'revoked'], default: 'valid' },
  },
  { timestamps: true }
)

export default mongoose.model('Certificate', certificateSchema)
