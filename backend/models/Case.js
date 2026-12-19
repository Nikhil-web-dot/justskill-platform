import mongoose from 'mongoose'

const caseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    court: { type: String, required: true },
    date: { type: Date, required: true },
    legalArea: { type: String, required: true },
    citation: { type: String },
    summary: { type: String },
    background: { type: String },
    keyLegalIssues: { type: String },
    judgment: { type: String },
    courtsReasoning: { type: String },
    keyTakeaways: { type: String },
    relatedCases: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Case' }],
    isPremium: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.model('Case', caseSchema)
