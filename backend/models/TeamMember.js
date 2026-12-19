import mongoose from 'mongoose'

const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    designation: { type: String, required: true },
    category: { type: String, enum: ['Advocates', 'Legal Consultants', 'Corporate Advisors'], required: true },
    photo: { type: String },
    qualifications: { type: String },
    specialization: { type: String },
    experience: { type: String },
  },
  { timestamps: true }
)

export default mongoose.model('TeamMember', teamMemberSchema)
