const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read selected file.'))
    }
    reader.onerror = () => reject(new Error('Could not read selected file.'))
    reader.readAsDataURL(file)
  })
}

export async function uploadProjectMedia(file, token, kind = 'image') {
  if (!file) return ''
  const maxBytes = kind === 'video' ? 10 * 1024 * 1024 : 5 * 1024 * 1024
  if (file.size > maxBytes) {
    throw new Error(kind === 'video' ? 'Video must be 10 MB or smaller.' : 'Image must be 5 MB or smaller.')
  }

  const dataUrl = await readFileAsDataUrl(file)

  if (token) {
    try {
      const res = await fetch(`${API_BASE_URL}/hub/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ file: dataUrl, folder: 'justskill-projects' }),
      })
      if (res.ok) {
        const data = await res.json().catch(() => ({}))
        if (data.url) return data.url
      } else if (res.status !== 503) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Upload failed.')
      }
    } catch (err) {
      if (err.message && err.message !== 'Failed to fetch') throw err
    }
  }

  // Fallback when Cloudinary is not configured: store inline data URI within MongoDB limits
  const fallbackLimit = kind === 'video' ? 3 * 1024 * 1024 : 1024 * 1024
  if (file.size > fallbackLimit) {
    throw new Error(
      kind === 'video'
        ? 'Direct video upload without cloud storage is limited to 3 MB. You can also paste a video URL.'
        : 'Image must be 1 MB or smaller.'
    )
  }
  return dataUrl
}

export function getYoutubeEmbedUrl(url) {
  if (!url) return null
  const match = String(url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/)
  return match ? `https://www.youtube.com/embed/${match[1]}` : null
}
