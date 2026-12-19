import mongoose from 'mongoose'

const opportunitySchema = new mongoose.Schema({
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['job', 'internship', 'hackathon'], required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  department: { type: String, trim: true, maxlength: 120 },
  compensation: { type: String, trim: true, maxlength: 120 },
  duration: { type: String, trim: true, maxlength: 120 },
  eligibility: { type: String, trim: true, maxlength: 1000 },
  location: { type: String, trim: true, maxlength: 180 },
  workMode: { type: String, trim: true, maxlength: 40 },
  internshipType: { type: String, trim: true, maxlength: 40 },
  deadline: { type: String, trim: true, maxlength: 40 },
  additionalInfo: { type: String, trim: true, maxlength: 2000 },
  skills: [{ type: String, trim: true, maxlength: 60 }],
  description: { type: String, required: true, trim: true, maxlength: 6000 },
  banner: { type: String, maxlength: 2800000 },
}, { timestamps: true })

export default mongoose.model('Opportunity', opportunitySchema)
