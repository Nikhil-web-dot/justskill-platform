import mongoose from 'mongoose'

const serviceSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    overview: { type: String, required: true },
    offerings: [{ type: String }],
    whoWeHelp: { type: String },
  },
  { timestamps: true }
)

export default mongoose.model('Service', serviceSchema)
