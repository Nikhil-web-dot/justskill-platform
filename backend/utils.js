import jwt from 'jsonwebtoken'

export function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

export function hasPremiumAccess(user) {
  if (!user) return false
  const now = new Date()
  const subscriptionActive = ['pro', 'enterprise', 'premium'].includes(user.subscription)
    && (!user.subscriptionExpiry || user.subscriptionExpiry > now)
  const adminGrantActive = ['pro', 'enterprise'].includes(user.adminAccessPlan)
    && user.adminAccessUntil > now
  return subscriptionActive || adminGrantActive
}
