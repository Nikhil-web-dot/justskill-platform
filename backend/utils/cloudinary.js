import { createHash } from 'node:crypto'

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  )
}

export async function uploadToCloudinary(dataUriOrUrl, { folder = 'justskill', resourceType = 'auto' } = {}) {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.')
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET
  const timestamp = Math.floor(Date.now() / 1000)

  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`
  const signature = createHash('sha1').update(paramsToSign).digest('hex')

  const form = new URLSearchParams({
    file: dataUriOrUrl,
    folder,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature,
  })

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${encodeURIComponent(resourceType)}/upload`, {
    method: 'POST',
    body: form,
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload.error?.message || 'Cloudinary upload failed.')
  }
  return {
    url: payload.secure_url,
    publicId: payload.public_id,
    bytes: payload.bytes,
    format: payload.format,
  }
}
