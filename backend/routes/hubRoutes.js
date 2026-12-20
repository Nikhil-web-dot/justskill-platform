import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { isCloudinaryConfigured, uploadToCloudinary } from '../utils/cloudinary.js'
import FeedPost from '../models/FeedPost.js'
import PortalMessage from '../models/PortalMessage.js'
import Notification from '../models/Notification.js'
import User from '../models/User.js'

const router = Router()

const PLATFORM_POINTS = {
  leetcode: 14,
  geeksforgeeks: 12,
  codeforces: 12,
  codechef: 10,
  hackerrank: 8,
  github: 10,
}

function computeSkillScore(user) {
  const profilePts = user.institute ? 14 : 7
  const resumePts = user.resumeUrl || user.resumeFileName ? 20 : 0
  const platforms = user.codingPlatforms || {}
  const codingPts = Object.entries(PLATFORM_POINTS).reduce((sum, [key, maxPts]) => {
    const entry = platforms[key]
    if (!entry?.connected) return sum
    const earned = typeof entry.pointsEarned === 'number' && entry.pointsEarned > 0 ? entry.pointsEarned : maxPts
    return sum + Math.min(maxPts, earned)
  }, 0)
  const total = Math.min(100, profilePts + resumePts + codingPts)
  return { total, profilePts, resumePts, codingPts }
}

async function fetchLeetCodeStats(username) {
  const query = `
    query getUserProfile($username: String!) {
      matchedUser(username: $username) {
        username
        profile { ranking }
        submitStats {
          acSubmissionNum { difficulty count }
        }
      }
      userContestRanking(username: $username) {
        rating
      }
    }
  `
  const response = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: 'https://leetcode.com',
      'User-Agent': 'JUSTSKILL-Platform/1.0',
    },
    body: JSON.stringify({ query, variables: { username } }),
  })
  if (!response.ok) {
    throw new Error('Could not reach LeetCode right now. Please try again.')
  }
  const payload = await response.json()
  const matched = payload?.data?.matchedUser
  if (!matched) {
    const err = new Error(`LeetCode user "${username}" was not found.`)
    err.status = 404
    throw err
  }
  const counts = matched.submitStats?.acSubmissionNum || []
  const getCount = (diff) => Number(counts.find((c) => c.difficulty === diff)?.count || 0)
  const solvedTotal = getCount('All')
  const easySolved = getCount('Easy')
  const mediumSolved = getCount('Medium')
  const hardSolved = getCount('Hard')
  const contestRating = Math.round(Number(payload?.data?.userContestRanking?.rating || 0))
  const ranking = Number(matched.profile?.ranking || 0)

  // Score out of 14 points based on real LeetCode problems solved and contest rating
  const solvePts = Math.min(10, Math.round((solvedTotal / 250) * 10))
  const ratingPts = contestRating >= 1800 ? 4 : contestRating >= 1500 ? 3 : contestRating >= 1200 ? 2 : contestRating > 0 ? 1 : 0
  const pointsEarned = solvedTotal === 0 && contestRating === 0 ? 1 : Math.min(14, Math.max(2, solvePts + ratingPts))

  return {
    pointsEarned,
    stats: { solvedTotal, easySolved, mediumSolved, hardSolved, contestRating, ranking },
  }
}

async function fetchGitHubStats(username) {
  const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers: { 'User-Agent': 'JUSTSKILL-Platform/1.0', Accept: 'application/vnd.github+json' },
  })
  if (response.status === 404) {
    const err = new Error(`GitHub user "${username}" was not found.`)
    err.status = 404
    throw err
  }
  if (!response.ok) throw new Error('Could not reach GitHub right now.')
  const data = await response.json()
  const publicRepos = Number(data.public_repos || 0)
  const followers = Number(data.followers || 0)
  const pointsEarned = Math.min(10, Math.max(2, Math.round((publicRepos / 15) * 7) + (followers >= 10 ? 3 : followers > 0 ? 1 : 0)))
  return { pointsEarned, stats: { publicRepos, followers } }
}

async function fetchCodeforcesStats(username) {
  const response = await fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(username)}`)
  const data = await response.json().catch(() => ({}))
  if (data.status !== 'OK' || !Array.isArray(data.result) || !data.result[0]) {
    const err = new Error(`Codeforces user "${username}" was not found.`)
    err.status = 404
    throw err
  }
  const info = data.result[0]
  const rating = Number(info.rating || 0)
  const maxRating = Number(info.maxRating || 0)
  const rank = String(info.rank || '')
  const pointsEarned = rating >= 1600 ? 12 : rating >= 1400 ? 10 : rating >= 1200 ? 8 : rating > 0 ? 5 : 2
  return { pointsEarned, stats: { rating, maxRating, rank } }
}

// Upload file (image/PDF data URI) to Cloudinary
router.post('/upload', protect, async (req, res) => {
  try {
    const file = String(req.body.file || '')
    const folder = String(req.body.folder || 'justskill').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'justskill'
    if (!file.startsWith('data:')) {
      return res.status(400).json({ message: 'Provide a valid base64 data URI file.' })
    }
    if (!isCloudinaryConfigured()) {
      return res.status(503).json({ message: 'Cloudinary is not configured yet.' })
    }
    const uploaded = await uploadToCloudinary(file, { folder })
    res.status(201).json(uploaded)
  } catch (err) {
    res.status(502).json({ message: err.message || 'Could not upload file to Cloudinary.' })
  }
})

// Feed: list posts
router.get('/feed', protect, async (req, res) => {
  try {
    const scope = String(req.query.scope || 'for_you')
    const filter = {}
    if (scope === 'campus' && req.user.institute) {
      filter.institute = req.user.institute
    } else if (scope === 'industry') {
      filter.audience = 'industry'
    }
    const posts = await FeedPost.find(filter)
      .sort({ createdAt: -1 })
      .limit(40)
      .populate('author', 'name role degree institute profession currentRole currentCompany')
    res.json({ posts })
  } catch (err) {
    res.status(500).json({ message: 'Could not load feed posts.' })
  }
})

// Feed: create post
router.post('/feed', protect, async (req, res) => {
  try {
    const content = String(req.body.content || '').trim()
    if (!content) return res.status(400).json({ message: 'Post content is required.' })
    const category = ['project', 'certificate', 'question', 'update'].includes(req.body.category)
      ? req.body.category
      : 'project'
    const audience = ['for_you', 'campus', 'industry'].includes(req.body.audience)
      ? req.body.audience
      : 'for_you'
    const tags = Array.isArray(req.body.tags)
      ? req.body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 5)
      : []

    const post = await FeedPost.create({
      author: req.user._id,
      category,
      audience,
      institute: req.user.institute || '',
      content: content.slice(0, 1500),
      tags,
      attachmentTitle: String(req.body.attachmentTitle || '').trim().slice(0, 140),
      attachmentSubtitle: String(req.body.attachmentSubtitle || '').trim().slice(0, 160),
    })
    await post.populate('author', 'name role degree institute profession currentRole currentCompany')
    res.status(201).json({ post })
  } catch (err) {
    res.status(500).json({ message: 'Could not publish post.' })
  }
})

// Feed: toggle like
router.post('/feed/:id/like', protect, async (req, res) => {
  try {
    const post = await FeedPost.findById(req.params.id)
    if (!post) return res.status(404).json({ message: 'Post not found.' })
    const uid = req.user._id.toString()
    const idx = post.likes.findIndex((id) => id.toString() === uid)
    if (idx >= 0) {
      post.likes.splice(idx, 1)
    } else {
      post.likes.push(req.user._id)
    }
    await post.save()
    res.json({ likes: post.likes })
  } catch (err) {
    res.status(500).json({ message: 'Could not update like.' })
  }
})

// Skill Score & Coding Platforms
router.get('/skill-score', protect, async (req, res) => {
  res.json({
    score: computeSkillScore(req.user),
    codingPlatforms: req.user.codingPlatforms || {},
    resumeFileName: req.user.resumeFileName || '',
    resumeUrl: req.user.resumeUrl || '',
    skills: req.user.skills || [],
  })
})

router.patch('/coding-platform', protect, async (req, res) => {
  try {
    const platform = String(req.body.platform || '').toLowerCase()
    if (!Object.hasOwn(PLATFORM_POINTS, platform)) {
      return res.status(400).json({ message: 'Unsupported coding platform.' })
    }
    const connected = Boolean(req.body.connected)
    const username = typeof req.body.username === 'string' ? req.body.username.trim().slice(0, 40) : ''
    if (!req.user.codingPlatforms) req.user.codingPlatforms = {}

    if (!connected) {
      req.user.codingPlatforms[platform] = {
        connected: false,
        username: '',
        syncedAt: undefined,
        pointsEarned: 0,
        stats: undefined,
      }
    } else {
      if (!/^[a-zA-Z0-9._-]{1,40}$/.test(username)) {
        return res.status(400).json({ message: `Enter a valid ${platform} username.` })
      }
      let pointsEarned = PLATFORM_POINTS[platform]
      let stats = undefined

      if (platform === 'leetcode') {
        const fetched = await fetchLeetCodeStats(username)
        pointsEarned = fetched.pointsEarned
        stats = fetched.stats
      } else if (platform === 'github') {
        const fetched = await fetchGitHubStats(username)
        pointsEarned = fetched.pointsEarned
        stats = fetched.stats
      } else if (platform === 'codeforces') {
        const fetched = await fetchCodeforcesStats(username)
        pointsEarned = fetched.pointsEarned
        stats = fetched.stats
      }

      req.user.codingPlatforms[platform] = {
        connected: true,
        username,
        syncedAt: new Date(),
        pointsEarned,
        ...(stats ? { stats } : {}),
      }
    }

    const score = computeSkillScore(req.user)
    req.user.aiVisibilityScore = score.total
    await req.user.save()
    res.json({
      score,
      codingPlatforms: req.user.codingPlatforms,
      aiVisibilityScore: req.user.aiVisibilityScore,
    })
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message || 'Could not update coding platform.' })
  }
})

// Attach / remove resume record
router.patch('/resume-record', protect, async (req, res) => {
  try {
    const fileName = typeof req.body.fileName === 'string' ? req.body.fileName.trim().slice(0, 160) : ''
    req.user.resumeFileName = fileName
    if (typeof req.body.resumeUrl === 'string') {
      req.user.resumeUrl = req.body.resumeUrl.trim()
    }
    const score = computeSkillScore(req.user)
    req.user.aiVisibilityScore = score.total
    await req.user.save()
    res.json({
      score,
      resumeFileName: req.user.resumeFileName,
      resumeUrl: req.user.resumeUrl,
      aiVisibilityScore: req.user.aiVisibilityScore,
    })
  } catch (err) {
    res.status(500).json({ message: 'Could not update resume record.' })
  }
})

// Submit JUSTSKILL Skill Test for Admin Verification
router.post('/skill-test', protect, async (req, res) => {
  try {
    const skill = String(req.body.skill || '').trim().slice(0, 80)
    const correctAnswers = Math.max(0, Number(req.body.correctAnswers) || 0)
    const totalQuestions = Math.max(1, Number(req.body.totalQuestions) || 5)
    if (!skill) return res.status(400).json({ message: 'Skill name is required.' })
    const score = Math.min(100, Math.round((correctAnswers / totalQuestions) * 100))

    if (!Array.isArray(req.user.skills)) req.user.skills = []
    if (!req.user.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      req.user.skills.push(skill)
    }

    if (!Array.isArray(req.user.skillTests)) req.user.skillTests = []
    req.user.skillTests.unshift({
      skill,
      score,
      correctAnswers,
      totalQuestions,
      status: 'pending_verification',
      testedAt: new Date(),
    })
    req.user.skillTests = req.user.skillTests.slice(0, 30)
    await req.user.save()

    res.status(201).json({
      skillTests: req.user.skillTests,
      skills: req.user.skills,
      message: `${skill} test completed (${score}%). Submitted to Admin for verification badge.`,
    })
  } catch (err) {
    res.status(500).json({ message: 'Could not save skill test result.' })
  }
})

// Toggle connection with another user
router.post('/connect/:userId', protect, async (req, res) => {
  try {
    if (req.params.userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot connect with yourself.' })
    }
    const target = await User.findById(req.params.userId).select('_id')
    if (!target) return res.status(404).json({ message: 'Member not found.' })
    const list = req.user.connections || []
    const idx = list.findIndex((id) => id.toString() === target._id.toString())
    if (idx >= 0) {
      list.splice(idx, 1)
    } else {
      list.push(target._id)
    }
    req.user.connections = list
    await req.user.save()
    res.json({ connections: req.user.connections })
  } catch (err) {
    res.status(500).json({ message: 'Could not update connection.' })
  }
})

// Private portal messaging & mentoring requests
router.get('/messages', protect, async (req, res) => {
  try {
    const messages = await PortalMessage.find({
      $or: [{ sender: req.user._id }, { recipient: req.user._id }],
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('sender', 'name role institute')
      .populate('recipient', 'name role institute')
    res.json({ messages })
  } catch (err) {
    res.status(500).json({ message: 'Could not load messages.' })
  }
})

router.post('/messages', protect, async (req, res) => {
  try {
    const recipientId = String(req.body.recipientId || '')
    const body = String(req.body.body || '').trim()
    const type = req.body.type === 'mentoring_request' ? 'mentoring_request' : 'message'
    if (!recipientId || !body) {
      return res.status(400).json({ message: 'Recipient and message text are required.' })
    }
    const recipient = await User.findById(recipientId).select('_id name')
    if (!recipient) return res.status(404).json({ message: 'Member not found.' })
    const msg = await PortalMessage.create({
      sender: req.user._id,
      recipient: recipient._id,
      type,
      body: body.slice(0, 1500),
    })
    res.status(201).json({ message: msg })
  } catch (err) {
    res.status(500).json({ message: 'Could not send message.' })
  }
})

// Faculty endorse student skills
router.post('/endorse/:studentId', protect, async (req, res) => {
  try {
    if (!['faculty', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Faculty access required.' })
    }
    const student = await User.findById(req.params.studentId)
    if (!student) return res.status(404).json({ message: 'Student not found.' })
    const badgeId = `JS-FAC-${Date.now().toString(36).toUpperCase()}`
    student.verificationBadge = {
      verified: true,
      badgeId,
      label: `Endorsed by ${req.user.name}`,
      message: `Skills endorsed by faculty member ${req.user.name}.`,
      grantedAt: new Date(),
    }
    await student.save()
    await Notification.create({
      user: student._id,
      title: `Skills Endorsed by ${req.user.name}`,
      desc: `Faculty endorsement (${badgeId}) added to your verified record for recruiters.`,
    }).catch(() => {})
    res.json({
      studentId: String(student._id),
      badgeId,
      message: `Endorsed ${student.name}'s skills (${badgeId}).`,
    })
  } catch (err) {
    res.status(500).json({ message: 'Could not endorse student.' })
  }
})

export default router
