function stripUnsafeKeys(value) {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      stripUnsafeKeys(value[i])
    }
    return value
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete value[key]
      } else {
        stripUnsafeKeys(value[key])
      }
    }
  }
  return value
}

export function enforceHttps(req, res, next) {
  if (process.env.NODE_ENV === 'production' && req.path !== '/api/health') {
    const proto = req.headers['x-forwarded-proto']
    if (proto && String(proto).split(',')[0].trim() !== 'https') {
      return res.status(403).json({ message: 'HTTPS is required.' })
    }
  }
  next()
}

export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('X-XSS-Protection', '0')
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
  next()
}

export function sanitizeNoSql(req, res, next) {
  if (req.body && typeof req.body === 'object') stripUnsafeKeys(req.body)
  if (req.query && typeof req.query === 'object') stripUnsafeKeys(req.query)
  if (req.params && typeof req.params === 'object') stripUnsafeKeys(req.params)
  next()
}

export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 200, message = 'Too many requests, please try again later.' } = {}) {
  const hits = new Map()
  const cleanup = setInterval(() => {
    const now = Date.now()
    for (const [ip, entry] of hits.entries()) {
      if (entry.resetAt <= now) hits.delete(ip)
    }
  }, windowMs)
  if (typeof cleanup.unref === 'function') cleanup.unref()

  return (req, res, next) => {
    const cfIp = req.headers['cf-connecting-ip']
    const ip = (typeof cfIp === 'string' && cfIp.trim()) || req.ip || req.socket?.remoteAddress || 'unknown'
    const now = Date.now()
    let entry = hits.get(ip)
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs }
      hits.set(ip, entry)
    }
    entry.count += 1
    res.setHeader('X-RateLimit-Limit', String(max))
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - entry.count)))
    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000)
      res.setHeader('Retry-After', String(retryAfter))
      return res.status(429).json({ message })
    }
    next()
  }
}
