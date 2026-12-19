import mongoose from 'mongoose'

const founderSpotlightSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'founder-spotlight',
      unique: true,
      immutable: true,
    },
    name: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    organization: { type: String, trim: true, default: '' },
    photo: { type: String, trim: true, default: '' },
    quote: { type: String, required: true, trim: true },
    bio: { type: String, required: true, trim: true },
    leadershipDomains: { type: [String], default: [] },
    linkedinUrl: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
)

export default mongoose.model('FounderSpotlight', founderSpotlightSchema)
