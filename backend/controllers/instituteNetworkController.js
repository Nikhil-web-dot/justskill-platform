import User from '../models/User.js'
import Certificate from '../models/Certificate.js'

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function getInstituteNetwork(req, res) {
  const institute = String(req.user.institute || '').trim()
  if (!institute) {
    return res.json({ institute: '', accountCount: 0, members: [] })
  }

  try {
    const instituteMatch = new RegExp(`^\\s*${escapeRegex(institute)}\\s*$`, 'i')
    const instituteMembersQuery = {
      institute: instituteMatch,
      _id: { $ne: req.user._id },
    }
    const [accountCount, members] = await Promise.all([
      User.countDocuments(instituteMembersQuery),
      User.find(instituteMembersQuery)
        .select('memberId profilePhoto name email phone location role careerStatus currentRole currentCompany yearsExperience profession specialization domain department batch achievements projects researchPapers linkedin github website portfolioUrl resumeUrl resumeFileName aiVisibilityScore codingPlatforms skillTests verificationBadge summary bio degree education currentSemester skills certifications networkPosts')
        .sort({ name: 1 })
        .lean(),
    ])
    const certificates = members.length
      ? await Certificate.find({ user: { $in: members.map((member) => member._id) }, status: 'valid' })
        .select('certificateId user programName programType organization completionDate')
        .sort({ completionDate: -1 })
        .lean()
      : []
    const certificatesByUser = new Map()
    certificates.forEach((certificate) => {
      const userId = String(certificate.user)
      const userCertificates = certificatesByUser.get(userId) || []
      userCertificates.push({
        id: certificate.certificateId,
        programName: certificate.programName,
        programType: certificate.programType,
        organization: certificate.organization,
        completionDate: certificate.completionDate,
      })
      certificatesByUser.set(userId, userCertificates)
    })

    res.json({
      institute,
      accountCount,
      members: members.map((member) => ({
        id: member._id,
        memberId: member.memberId || `JS-${member._id.toString().toUpperCase()}`,
        profilePhoto: member.profilePhoto || '',
        name: member.name,
        email: member.email,
        phone: member.phone || '',
        location: member.location || '',
        role: member.role,
        careerStatus: member.careerStatus,
        currentRole: member.currentRole,
        currentCompany: member.currentCompany,
        yearsExperience: member.yearsExperience,
        profession: member.profession || '',
        specialization: member.specialization || '',
        domain: member.domain || '',
        department: member.department || member.education || '',
        batch: member.batch || '',
        achievements: member.achievements || [],
        projects: member.projects || [],
        researchPapers: member.researchPapers || [],
        summary: member.summary || '',
        bio: member.bio || '',
        degree: member.degree || member.education || '',
        education: member.education || '',
        currentSemester: member.currentSemester || '',
        skills: member.skills || [],
        certifications: member.certifications || [],
        resumeUrl: member.resumeUrl || '',
        resumeFileName: member.resumeFileName || '',
        aiVisibilityScore: member.aiVisibilityScore || 0,
        codingPlatforms: member.codingPlatforms || {},
        skillTests: member.skillTests || [],
        verificationBadge: member.verificationBadge || { verified: false },
        networkPosts: (member.networkPosts || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        certificates: certificatesByUser.get(String(member._id)) || [],
        linkedin: member.linkedin,
        github: member.github,
        website: member.website,
        portfolioUrl: member.portfolioUrl || '',
      })),
    })
  } catch (error) {
    console.error('[network/institute] Could not load institute directory:', error)
    res.status(500).json({ message: 'Could not load your institute network' })
  }
}
