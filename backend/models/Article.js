import mongoose from 'mongoose'

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    body: { type: String, required: true },
    isPremium: { type: Boolean, default: false },
    author: { type: String },
    publishDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

export default mongoose.model('Article', articleSchema)
