import React, { useCallback, useEffect, useState } from 'react'
import { CalendarDays, CheckCircle2, Clock3, Pencil, Plus, Trash2, Video } from 'lucide-react'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
const EMPTY_FORM = {
  title: '', category: 'Career Guidance', sessionType: 'consultation', hostName: '', hostTitle: '', description: '',
  date: '', startTime: '', durationMinutes: '30', mode: 'Online', location: '', fee: '0', capacity: '', published: false,
}

function toSessionForm(session) {
  return {
    title: session.title || '', category: session.category || 'Career Guidance', sessionType: session.sessionType || 'consultation',
    hostName: session.hostName || '', hostTitle: session.hostTitle || '', description: session.description || '',
    date: session.date ? new Date(session.date).toISOString().slice(0, 10) : '', startTime: session.startTime || '',
    durationMinutes: String(session.durationMinutes || 30), mode: session.mode || 'Online', location: session.location || '',
    fee: String(session.fee || 0), capacity: session.capacity ? String(session.capacity) : '', published: Boolean(session.published),
  }
}

export default function CareerSessionAdminPanel() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadSessions = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/career-sessions/admin`, { headers: { Authorization: `Bearer ${localStorage.getItem('justskill_auth_token') || ''}` } })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not load sessions.')
      setSessions(Array.isArray(result.sessions) ? result.sessions : [])
    } catch (err) {
      setError(err.message || 'Could not load sessions.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadSessions() }, [loadSessions])

  const resetForm = () => { setForm(EMPTY_FORM); setEditingId(''); setMessage('') }

  const submitSession = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const payload = { ...form, durationMinutes: Number(form.durationMinutes), fee: Number(form.fee), capacity: form.capacity ? Number(form.capacity) : undefined }
      const response = await fetch(`${API_BASE_URL}/career-sessions${editingId ? `/${editingId}` : ''}`, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('justskill_auth_token') || ''}` },
        body: JSON.stringify(payload),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not save the session.')
      setMessage(editingId ? 'Session updated.' : 'Session added to the schedule.')
      resetForm()
      await loadSessions()
    } catch (err) {
      setError(err.message || 'Could not save the session.')
    } finally {
      setBusy(false)
    }
  }

  const editSession = (session) => {
    setForm(toSessionForm(session))
    setEditingId(session._id || session.id)
    setError('')
    setMessage('Editing this session.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const removeSession = async (session) => {
    const id = session._id || session.id
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch(`${API_BASE_URL}/career-sessions/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('justskill_auth_token') || ''}` } })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not remove the session.')
      setSessions((current) => current.filter((item) => (item._id || item.id) !== id))
      if (editingId === id) resetForm()
      setMessage('Session removed.')
    } catch (err) {
      setError(err.message || 'Could not remove the session.')
    } finally {
      setBusy(false)
    }
  }

  const togglePublished = async (session) => {
    const id = session._id || session.id
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch(`${API_BASE_URL}/career-sessions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('justskill_auth_token') || ''}` },
        body: JSON.stringify({ ...toSessionForm(session), published: !session.published }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Could not update session visibility.')
      setSessions((current) => current.map((item) => (item._id || item.id) === id ? result.session : item))
      setMessage(result.session.published ? 'Session is now visible to students.' : 'Session has been unpublished.')
    } catch (err) {
      setError(err.message || 'Could not update session visibility.')
    } finally {
      setBusy(false)
    }
  }

  const fieldClass = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:border-indigo-500'

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><span className="inline-flex items-center gap-2 text-xs font-bold text-indigo-700"><Video className="h-4 w-4"/> CAREER &amp; LIVE SESSIONS</span><h2 className="mt-2 text-lg font-bold text-slate-900">Publish sessions for students</h2><p className="mt-1 text-xs text-slate-500">Only published sessions appear in Career Assistant.</p></div><span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">{sessions.length} listed</span></div>

      <form onSubmit={submitSession} className="grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="text-xs font-semibold text-slate-600">Session title<input required maxLength={180} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. HR Resume Review Live" className={fieldClass}/></label>
        <label className="text-xs font-semibold text-slate-600">Category<select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} className={fieldClass}>{['Career Guidance', 'HR & Recruitment', 'Mock Interview', 'Resume Review', 'Industry Q&A', 'Other'].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="text-xs font-semibold text-slate-600">Session type<select value={form.sessionType} onChange={(event) => setForm((current) => ({ ...current, sessionType: event.target.value }))} className={fieldClass}><option value="consultation">1:1 Consultation</option><option value="live_session">Live Session</option><option value="mock_interview">Mock Interview</option><option value="workshop">Workshop</option></select></label>
        <label className="text-xs font-semibold text-slate-600">Host / consultant<input required maxLength={120} value={form.hostName} onChange={(event) => setForm((current) => ({ ...current, hostName: event.target.value }))} className={fieldClass}/></label>
        <label className="text-xs font-semibold text-slate-600">Host title<input maxLength={160} value={form.hostTitle} onChange={(event) => setForm((current) => ({ ...current, hostTitle: event.target.value }))} placeholder="HR & Recruitment Consultant" className={fieldClass}/></label>
        <label className="text-xs font-semibold text-slate-600">Date<input required type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} className={fieldClass}/></label>
        <label className="text-xs font-semibold text-slate-600">Start time<input required type="time" value={form.startTime} onChange={(event) => setForm((current) => ({ ...current, startTime: event.target.value }))} className={fieldClass}/></label>
        <label className="text-xs font-semibold text-slate-600">Duration (minutes)<input required type="number" min="15" max="480" value={form.durationMinutes} onChange={(event) => setForm((current) => ({ ...current, durationMinutes: event.target.value }))} className={fieldClass}/></label>
        <label className="text-xs font-semibold text-slate-600">Mode<select value={form.mode} onChange={(event) => setForm((current) => ({ ...current, mode: event.target.value }))} className={fieldClass}><option>Online</option><option>Offline</option></select></label>
        <label className="text-xs font-semibold text-slate-600">Location (optional)<input maxLength={180} value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} className={fieldClass}/></label>
        <label className="text-xs font-semibold text-slate-600">Fee<input type="number" min="0" max="1000000" value={form.fee} onChange={(event) => setForm((current) => ({ ...current, fee: event.target.value }))} className={fieldClass}/></label>
        <label className="text-xs font-semibold text-slate-600">Capacity (optional)<input type="number" min="1" max="10000" value={form.capacity} onChange={(event) => setForm((current) => ({ ...current, capacity: event.target.value }))} className={fieldClass}/></label>
        <label className="text-xs font-semibold text-slate-600 sm:col-span-2 xl:col-span-3">Description<textarea required maxLength={2400} rows={3} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className={fieldClass}/></label>
        <div className="flex flex-col justify-between gap-3"><label className="flex items-center gap-2 pt-2 text-xs font-semibold text-slate-700"><input type="checkbox" checked={form.published} onChange={(event) => setForm((current) => ({ ...current, published: event.target.checked }))} className="h-4 w-4 accent-indigo-600"/>Publish for students</label><div className="flex gap-2"><button disabled={busy} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-bold text-white disabled:opacity-60"><Plus className="h-4 w-4"/>{busy ? 'Saving…' : editingId ? 'Update session' : 'Add session'}</button>{editingId && <button type="button" onClick={resetForm} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600">Cancel</button>}</div></div>
      </form>
      {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}{message && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">{message}</p>}

      <div className="mt-5 space-y-3">{loading ? <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Loading session listings…</p> : sessions.length ? sessions.map((session) => <article key={session._id || session.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 lg:flex-row lg:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-bold text-slate-900">{session.title}</h3><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{session.category}</span><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${session.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{session.published ? 'Published' : 'Draft'}</span></div><p className="mt-1 text-xs text-slate-600">{session.hostName}{session.hostTitle ? ` · ${session.hostTitle}` : ''}</p><p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500"><span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5"/>{new Date(session.date).toLocaleDateString()}</span><span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5"/>{session.startTime} · {session.durationMinutes} min</span><span>{session.mode}{session.fee ? ` · Fee ${session.fee}` : ' · Free'}</span></p></div><div className="flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={() => editSession(session)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"><Pencil className="h-3.5 w-3.5"/>Edit</button><button type="button" disabled={busy} onClick={() => togglePublished(session)} className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700">{session.published ? 'Unpublish' : 'Publish'}</button><button type="button" disabled={busy} onClick={() => removeSession(session)} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700"><Trash2 className="h-3.5 w-3.5"/>Remove</button></div></article>) : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No sessions listed yet. Add a consultant session, HR guidance, mock interview, or live workshop above.</p>}</div>
    </section>
  )
}
