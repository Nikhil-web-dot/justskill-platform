import mongoose from 'mongoose'

export async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI || ''
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      ...(uri.startsWith('mongodb+srv://') ? { tls: true } : {}),
    })
    console.log('MongoDB connected')
  } catch (err) {
    console.error('MongoDB connection error:', err.message)
    process.exit(1)
  }
}
