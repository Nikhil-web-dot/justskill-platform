import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    opportunityId: { type: String, required: true, trim: true },
    opportunityType: { type: String, enum: ['internship', 'job', 'competition', 'hackathon', 'other'], required: true },
    title: { type: String, required: true, trim: true },
    organization: { type: String, required: true, trim: true },
    teamName: { type: String, trim: true },
    teamMembers: [{ type: String, trim: true }],
    status: { type: String, enum: ['submitted', 'under_review', 'accepted', 'rejected'], default: 'submitted' },
  },
  { timestamps: true }
)

applicationSchema.index({ user: 1, opportunityId: 1, opportunityType: 1 }, { unique: true })

export default mongoose.model('Application', applicationSchema)
