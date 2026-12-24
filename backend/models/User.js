import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    memberId: { type: String, unique: true, sparse: true },
    profilePhoto: { type: String, maxlength: 410000 },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    emailVerified: { type: Boolean, default: false },
    phone: { type: String, trim: true },
    location: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    github: { type: String, trim: true },
    summary: { type: String, trim: true },
    bio: { type: String, trim: true },
    role: {
      type: String,
      enum: ['admin', 'student', 'professional', 'freelancer', 'company', 'consultant', 'client', 'candidate', 'faculty'],
      default: 'student',
    },
    // Company / Employer specific
    companyName: { type: String, trim: true, maxlength: 160 },
    industry: { type: String },
    companySize: { type: String },
    companyLogo: { type: String, maxlength: 410000 },
    companyDescription: { type: String, trim: true, maxlength: 3000 },
    companyGallery: [{ type: String, maxlength: 1400050 }],
    activeJobPosts: { type: Number, default: 0 },
    
    // Candidate / Student specific
    skills: [{ type: String }],
    institute: { type: String },
    department: { type: String, trim: true },
    batch: { type: String, trim: true },
    domain: { type: String, trim: true },
    education: { type: String },
    degree: { type: String },
    currentSemester: { type: String, trim: true },
    careerStatus: { type: String, enum: ['student', 'seeking', 'placed', 'working'], default: 'student' },
    currentRole: { type: String, trim: true },
    currentCompany: { type: String, trim: true },
    achievements: [{ type: String, trim: true }],
    projects: [{
      title: { type: String, trim: true, maxlength: 140, required: true },
      tech: { type: String, trim: true, maxlength: 200 },
      link: { type: String, trim: true, maxlength: 300 },
      imageUrl: { type: String, trim: true, maxlength: 1400050 },
      videoUrl: { type: String, trim: true, maxlength: 4500000 },
      summary: { type: String, trim: true, maxlength: 600 },
      createdAt: { type: Date, default: Date.now },
    }],
    researchPapers: [{
      title: { type: String, trim: true, maxlength: 200, required: true },
      journal: { type: String, trim: true, maxlength: 160 },
      year: { type: String, trim: true, maxlength: 16 },
      link: { type: String, trim: true, maxlength: 300 },
      summary: { type: String, trim: true, maxlength: 600 },
      createdAt: { type: Date, default: Date.now },
    }],
    networkPosts: [{
      type: { type: String, enum: ['work', 'request', 'idea'], required: true },
      content: { type: String, trim: true, maxlength: 1200, required: true },
      createdAt: { type: Date, default: Date.now },
    }],
    aiVisibilityScore: { type: Number, default: 85 },
    verificationBadge: {
      verified: { type: Boolean, default: false },
      badgeId: { type: String, trim: true, default: '' },
      label: { type: String, trim: true, default: '' },
      message: { type: String, trim: true, maxlength: 500, default: '' },
      grantedAt: { type: Date },
    },
    skillTests: [{
      skill: { type: String, trim: true, maxlength: 80, required: true },
      score: { type: Number, min: 0, max: 100, required: true },
      correctAnswers: { type: Number, min: 0, required: true },
      totalQuestions: { type: Number, min: 1, required: true },
      status: { type: String, enum: ['pending_verification', 'verified', 'rejected'], default: 'pending_verification' },
      badgeId: { type: String, trim: true, default: '' },
      testedAt: { type: Date, default: Date.now },
      verifiedAt: { type: Date },
    }],
    resumeUrl: { type: String },
    resumeFileName: { type: String, trim: true, maxlength: 160 },
    aiResume: {
      prompt: { type: String, trim: true, maxlength: 2000, default: '' },
      status: { type: String, enum: ['none', 'pending_verification', 'verified'], default: 'none' },
      submittedAt: { type: Date },
      verifyAt: { type: Date },
      verifiedAt: { type: Date },
      verifiedBadgeId: { type: String, trim: true, default: '' },
      emailSent: { type: Boolean, default: false },
      smsSent: { type: Boolean, default: false },
      content: {
        name: { type: String, default: '' },
        title: { type: String, default: '' },
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        location: { type: String, default: '' },
        summary: { type: String, default: '' },
        skills: { type: String, default: '' },
        projects: { type: String, default: '' },
        education: { type: String, default: '' },
      },
    },
    certifications: [{ type: String }],
    codingPlatforms: {
      leetcode: {
        connected: { type: Boolean, default: false },
        username: { type: String, trim: true, default: '' },
        syncedAt: { type: Date },
        pointsEarned: { type: Number, default: 0 },
        stats: {
          solvedTotal: { type: Number, default: 0 },
          easySolved: { type: Number, default: 0 },
          mediumSolved: { type: Number, default: 0 },
          hardSolved: { type: Number, default: 0 },
          contestRating: { type: Number, default: 0 },
          ranking: { type: Number, default: 0 },
        },
      },
      geeksforgeeks: { connected: { type: Boolean, default: false }, username: { type: String, trim: true, default: '' }, syncedAt: { type: Date }, pointsEarned: { type: Number, default: 0 } },
      codeforces: {
        connected: { type: Boolean, default: false },
        username: { type: String, trim: true, default: '' },
        syncedAt: { type: Date },
        pointsEarned: { type: Number, default: 0 },
        stats: { rating: { type: Number, default: 0 }, maxRating: { type: Number, default: 0 }, rank: { type: String, default: '' } },
      },
      codechef: { connected: { type: Boolean, default: false }, username: { type: String, trim: true, default: '' }, syncedAt: { type: Date }, pointsEarned: { type: Number, default: 0 } },
      hackerrank: { connected: { type: Boolean, default: false }, username: { type: String, trim: true, default: '' }, syncedAt: { type: Date }, pointsEarned: { type: Number, default: 0 } },
      github: {
        connected: { type: Boolean, default: false },
        username: { type: String, trim: true, default: '' },
        syncedAt: { type: Date },
        pointsEarned: { type: Number, default: 0 },
        stats: { publicRepos: { type: Number, default: 0 }, followers: { type: Number, default: 0 } },
      },
    },
    connections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    roadmapCompleted: [{ type: String, trim: true }],
    openToMentoring: { type: Boolean, default: false },
    canRefer: { type: Boolean, default: false },
    mockInterviews: { type: Boolean, default: false },
    visibleToStudents: { type: Boolean, default: true },
    
    // Consultant specific
    specialization: { type: String },
    profession: { type: String },
    hourlyRate: { type: Number },
    yearsExperience: { type: Number },
    portfolioUrl: { type: String },
    website: { type: String },
    bio: { type: String },
    
    subscription: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
    subscriptionExpiry: { type: Date },
    isBlocked: { type: Boolean, default: false },
    blockedReason: { type: String, trim: true, maxlength: 300 },
    blockedAt: { type: Date },
    adminAccessPlan: { type: String, enum: ['none', 'pro', 'enterprise'], default: 'none' },
    adminAccessUntil: { type: Date },
    adminCoupons: [{
      code: { type: String, required: true, uppercase: true, trim: true },
      discountPercent: { type: Number, required: true, min: 1, max: 100 },
      expiresAt: { type: Date, required: true },
      active: { type: Boolean, default: true },
      createdAt: { type: Date, default: Date.now },
    }],
    savedArticles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Article' }],
    savedCases: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Case' }],
    alertTopics: [{ type: String }],
  },
  { timestamps: true }
)

userSchema.pre('save', async function () {
  if (!this.memberId) this.memberId = `JS-${this._id.toString().toUpperCase()}`
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 10)
})

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

export default mongoose.model('User', userSchema)
