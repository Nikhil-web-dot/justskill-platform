import mongoose from 'mongoose'

const feedPostSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, enum: ['project', 'certificate', 'question', 'update'], default: 'project' },
    audience: { type: String, enum: ['for_you', 'campus', 'industry'], default: 'for_you' },
    institute: { type: String, trim: true, default: '' },
    content: { type: String, trim: true, maxlength: 1500, required: true },
    tags: [{ type: String, trim: true, maxlength: 40 }],
    attachmentTitle: { type: String, trim: true, maxlength: 140, default: '' },
    attachmentSubtitle: { type: String, trim: true, maxlength: 160, default: '' },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export default mongoose.model('FeedPost', feedPostSchema)
