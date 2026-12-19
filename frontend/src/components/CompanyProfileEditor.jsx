import { useEffect, useState } from 'react'
import { ImagePlus, Pencil, Save, X } from 'lucide-react'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
const MAX_GALLERY_IMAGES = 6
const MAX_IMAGE_BYTES = 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
    reader.readAsDataURL(file)
  })
}

export default function CompanyProfileEditor({ user, setUser }) {
  const [editing, setEditing] = useState(false)
  const [companyName, setCompanyName] = useState(user?.companyName || '')
  const [description, setDescription] = useState(user?.companyDescription || '')
  const [gallery, setGallery] = useState(user?.companyGallery || [])
  const [companyLogo, setCompanyLogo] = useState(user?.companyLogo || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    setCompanyName(user?.companyName || '')
    setDescription(user?.companyDescription || '')
    setGallery(Array.isArray(user?.companyGallery) ? user.companyGallery : [])
    setCompanyLogo(user?.companyLogo || '')
  }, [user?.id, user?.companyName, user?.companyDescription, user?.companyGallery, user?.companyLogo])

  const chooseLogo = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    setError('')
    if (!file) return
    if (!ALLOWED_IMAGE_TYPES.includes(file.type) || file.size > 300 * 1024) {
      setError('Use a PNG, JPG, or WebP logo up to 300 KB.')
      return
    }
    try {
      setCompanyLogo(await readImage(file))
    } catch (readError) {
      setError(readError.message)
    }
  }

  const chooseImages = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    setError('')
    if (!files.length) return
    if (gallery.length + files.length > MAX_GALLERY_IMAGES) {
      setError(`Choose up to ${MAX_GALLERY_IMAGES} images in total.`)
      return
    }
    const invalid = files.find((file) => !ALLOWED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES)
    if (invalid) {
      setError('Use PNG, JPG, or WebP images up to 1 MB each.')
      return
    }
    try {
      const images = await Promise.all(files.map(readImage))
      setGallery((current) => [...current, ...images].slice(0, MAX_GALLERY_IMAGES))
    } catch (readError) {
      setError(readError.message)
    }
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const token = localStorage.getItem('justskill_auth_token')
      if (!token) throw new Error('Sign in with your company account to save profile changes.')
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ companyName, companyLogo, companyDescription: description, companyGallery: gallery }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not save your company profile.')
      setUser(result.user)
      setMessage('Company profile saved. It is now visible in the company directory.')
      setEditing(false)
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => {
    setDescription(user?.companyDescription || '')
    setGallery(Array.isArray(user?.companyGallery) ? user.companyGallery : [])
    setCompanyName(user?.companyName || '')
    setCompanyLogo(user?.companyLogo || '')
    setError('')
    setMessage('')
    setEditing(false)
  }

  return (
    <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-heading font-bold text-slate-900">Company profile and image gallery</h2>
          <p className="mt-1 text-sm text-slate-500">Describe your company and add up to six images for your public directory profile.</p>
        </div>
        {!editing && <button type="button" onClick={() => { setMessage(''); setEditing(true); }} className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Pencil className="h-4 w-4" />Edit profile</button>}
      </div>

      {editing ? (
        <form onSubmit={saveProfile} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Company name<input required maxLength={160} value={companyName} onChange={(event) => setCompanyName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-700 outline-none focus:border-slate-500" /></label>
          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700">Company logo / icon <span className="font-normal text-slate-500">(shown as the directory thumbnail)</span></div>
            <div className="flex flex-wrap items-center gap-4">
              {companyLogo ? <img src={companyLogo} alt="Company logo preview" className="h-20 w-20 rounded-2xl border border-slate-200 bg-white object-contain p-1" /> : <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400"><ImagePlus className="h-7 w-7" /></div>}
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><ImagePlus className="h-4 w-4" />Choose logo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseLogo} className="sr-only" /></label>
                {companyLogo && <button type="button" onClick={() => setCompanyLogo('')} className="rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">Remove logo</button>}
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">PNG, JPG, or WebP · up to 300 KB.</p>
          </div>
          <label className="block text-sm font-semibold text-slate-700">About your company<textarea maxLength={3000} rows={5} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Tell students and visitors what your company does, its mission, and what it is like to work with your team." className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-700 outline-none focus:border-slate-500" /><span className="mt-1 block text-right text-xs font-normal text-slate-400">{description.length}/3000</span></label>
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-semibold text-slate-700">Company images <span className="font-normal text-slate-500">({gallery.length}/{MAX_GALLERY_IMAGES})</span></label>
              {gallery.length < MAX_GALLERY_IMAGES && <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><ImagePlus className="h-4 w-4" />Add images<input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={chooseImages} className="sr-only" /></label>}
            </div>
            <p className="mb-3 text-xs text-slate-500">PNG, JPG, or WebP · up to 1 MB per image.</p>
            {gallery.length > 0 && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{gallery.map((image, index) => <div key={`${index}-${image.slice(0, 32)}`} className="relative overflow-hidden rounded-xl border border-slate-200"><img src={image} alt={`Company gallery image ${index + 1}`} className="h-36 w-full object-cover" /><button type="button" aria-label={`Remove image ${index + 1}`} onClick={() => setGallery((current) => current.filter((_, imageIndex) => imageIndex !== index))} className="absolute right-2 top-2 rounded-full bg-white/95 p-1.5 text-slate-700 shadow hover:text-rose-600"><X className="h-4 w-4" /></button></div>)}</div>}
          </div>
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"><Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save company profile'}</button>
            <button type="button" onClick={cancelEdit} disabled={saving} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
          </div>
        </form>
      ) : (
        <div className="mt-4">
          {user?.companyDescription ? <p className="whitespace-pre-line text-sm leading-6 text-slate-600">{user.companyDescription}</p> : <p className="text-sm text-slate-500">Add a company description to introduce your organization in the public directory.</p>}
          {gallery.length > 0 ? <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{gallery.slice(0, 6).map((image, index) => <img key={`${index}-${image.slice(0, 32)}`} src={image} alt={`Company gallery image ${index + 1}`} className="h-36 w-full rounded-xl border border-slate-200 object-cover" />)}</div> : <p className="mt-3 text-xs text-slate-400">No company images added yet.</p>}
        </div>
      )}
      {message && !editing && <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
    </section>
  )
}
