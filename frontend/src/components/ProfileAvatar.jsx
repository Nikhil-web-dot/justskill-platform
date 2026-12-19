import React from 'react'

const avatarPalettes = [
  { background: '#e0e7ff', skin: '#f1c6a8', hair: '#312e81', shirt: '#4f46e5' },
  { background: '#dcfce7', skin: '#8d5524', hair: '#1f2937', shirt: '#059669' },
  { background: '#ffedd5', skin: '#f4c7a1', hair: '#78350f', shirt: '#ea580c' },
  { background: '#fae8ff', skin: '#d8a47f', hair: '#3f3f46', shirt: '#9333ea' },
  { background: '#cffafe', skin: '#a66a4c', hair: '#292524', shirt: '#0891b2' },
  { background: '#ffe4e6', skin: '#f0c8a4', hair: '#7f1d1d', shirt: '#e11d48' },
  { background: '#fef3c7', skin: '#bb8060', hair: '#422006', shirt: '#ca8a04' },
  { background: '#dbeafe', skin: '#e8b98e', hair: '#1e3a8a', shirt: '#2563eb' },
]

const hairstyles = [
  'M24 48 C18 20 34 12 51 12 C72 12 82 27 76 50 L68 39 C59 44 43 44 31 39 Z',
  'M23 48 C18 24 29 11 50 11 C73 11 83 28 77 55 L70 70 L65 42 C54 47 40 45 30 41 L29 67 L22 61 Z',
  'M25 47 C21 25 31 13 50 13 C70 13 80 25 76 47 C72 39 66 34 63 26 C53 39 41 42 25 47 Z',
]

function avatarIndex(user) {
  const id = String(user?.memberId || user?.id || user?._id || user?.name || '')
  let hash = 0
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return hash
}

export default function ProfileAvatar({ user, className = '' }) {
  const image = user?.profilePhoto || user?.avatar
  const sharedClassName = `flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`

  if (image) {
    return <img src={image} alt={`${user?.name || 'Member'} profile`} className={`${sharedClassName} object-cover`} />
  }

  const seed = avatarIndex(user)
  const palette = avatarPalettes[seed % avatarPalettes.length]
  const hairstyle = hairstyles[Math.floor(seed / avatarPalettes.length) % hairstyles.length]

  return (
    <div role="img" aria-label={`${user?.name || 'Member'} illustrated profile avatar`} className={sharedClassName} style={{ backgroundColor: palette.background }}>
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <path d="M8 100 C10 75 24 68 39 65 L61 65 C77 68 91 76 93 100 Z" fill={palette.shirt} />
        <path d="M40 60 L60 60 L63 75 C57 82 43 82 37 75 Z" fill={palette.skin} />
        <ellipse cx="50" cy="43" rx="27" ry="32" fill={palette.skin} />
        <path d={hairstyle} fill={palette.hair} />
        <ellipse cx="39" cy="48" rx="2.2" ry="2.8" fill="#292524" />
        <ellipse cx="61" cy="48" rx="2.2" ry="2.8" fill="#292524" />
        <path d="M44 61 Q50 65 56 61" fill="none" stroke="#8b4a43" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </div>
  )
}
