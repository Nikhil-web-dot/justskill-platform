import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CalendarDays, CheckCircle2, Clock3, MapPin, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { submitOpportunityApplication } from '../utils/applicationApi'
import { fetchCompanyOpportunity, fetchCompanyOpportunities } from '../utils/opportunityApi'

function postedDate(value) {
  if (!value) return 'Recently posted'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Recently posted' : date.toLocaleDateString()
}

export default function InternshipDetail() {
  const { internshipId } = useParams()
  const { user, refreshNotifications } = useAuth()
  const [internship, setInternship] = useState(null)
  const [relatedInternships, setRelatedInternships] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [applying, setApplying] = useState(false)
  const [applicationError, setApplicationError] = useState('')
  const [applicationSaved, setApplicationSaved] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    Promise.all([fetchCompanyOpportunity(internshipId), fetchCompanyOpportunities('internship')])
      .then(([item, allInternships]) => {
        if (!active) return
        if (item.type !== 'internship') throw new Error('This internship is no longer available.')
        setInternship(item)
        const matching = allInternships.filter((other) => other.id !== item.id
          && (!item.category || other.category?.toLowerCase() === item.category.toLowerCase()))
        setRelatedInternships((matching.length ? matching : allInternships.filter((other) => other.id !== item.id)).slice(0, 3))
      })
      .catch((error) => { if (active) setLoadError(error.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [internshipId])

  const apply = async () => {
    if (user?.role === 'company') return
    setApplying(true)
    setApplicationError('')
    try {
      const result = await submitOpportunityApplication(internship, 'internship')
      setEmailSent(result.emailSent)
      setApplicationSaved(true)
      await refreshNotifications()
    } catch (error) {
      setApplicationError(error.message)
    } finally {
      setApplying(false)
    }
  }

  const additionalDetails = [
    ['Location', internship?.location],
    ['Duration', internship?.duration],
    ['Eligibility', internship?.eligibility],
    ['Work arrangement', internship?.workMode],
    ['Internship type', internship?.internshipType],
    ['Application deadline', internship?.deadline],
  ].filter(([, value]) => Boolean(value))

  if (loading) return <div className="min-h-screen bg-slate-50 px-4 pt-32 text-center text-sm text-slate-500">Loading internship details…</div>
  if (!internship) return <div className="min-h-screen bg-slate-50 px-4 pt-32 text-center"><p className="text-slate-700">{loadError || 'This internship is no longer available.'}</p><Link to="/internships" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700"><ArrowLeft className="h-4 w-4" /> Back to internships</Link></div>

  return (
    <div className="min-h-screen bg-slate-50 px-4 pb-20 pt-28 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link to="/internships" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-700"><ArrowLeft className="h-4 w-4" /> All internships</Link>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <main className="min-w-0 space-y-5">
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              {internship.banner ? <img src={internship.banner} alt={`${internship.title} banner`} className="h-48 w-full object-cover sm:h-60" /> : <div className="h-24 bg-gradient-to-r from-indigo-100 via-blue-50 to-violet-100 sm:h-32" />}
              <div className="p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-indigo-700">Internship</span>
                  {internship.category && <span className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-semibold text-slate-600">{internship.category}</span>}
                </div>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{internship.title}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                  <span className="font-semibold text-slate-800">{internship.company}</span>
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-slate-400" />{internship.location || 'Location not specified'}</span>
                  <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-slate-400" />Posted {postedDate(internship.createdAt)}</span>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {internship.compensation && <span className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">Stipend: {internship.compensation}</span>}
                  {internship.workMode && internship.workMode !== 'Not specified' && <span className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">{internship.workMode}</span>}
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center gap-2"><BriefcaseBusiness className="h-5 w-5 text-indigo-600" /><h2 className="text-lg font-bold">Internship details</h2></div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{internship.description}</p>
              {internship.skills?.length > 0 && <div className="mt-6 border-t border-slate-100 pt-5"><h3 className="text-sm font-bold text-slate-900">Skills and qualifications</h3><div className="mt-3 flex flex-wrap gap-2">{internship.skills.map((skill) => <span key={skill} className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-800">{skill}</span>)}</div></div>}
            </section>

            {(additionalDetails.length > 0 || internship.additionalInfo) && <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-bold">Additional information</h2>
              {additionalDetails.length > 0 && <dl className="mt-4 grid gap-3 sm:grid-cols-2">{additionalDetails.map(([label, value]) => <div key={label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-1 text-sm font-medium text-slate-800">{value}</dd></div>)}</dl>}
              {internship.additionalInfo && <div className="mt-4 rounded-2xl border border-slate-200 p-4"><h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Other requirements</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{internship.additionalInfo}</p></div>}
            </section>}

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center gap-2"><Clock3 className="h-5 w-5 text-indigo-600" /><h2 className="text-lg font-bold">Application process</h2></div>
              <ol className="mt-5 grid gap-3 sm:grid-cols-3">
                {['Submit your application', 'Company reviews your profile', 'Track updates in notifications'].map((step, index) => <li key={step} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">{index + 1}</span><span className="pt-1 text-xs font-medium leading-relaxed text-slate-700">{step}</span></li>)}
              </ol>
            </section>

            {relatedInternships.length > 0 && <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Similar internships</h2><p className="mt-1 text-xs text-slate-500">More roles posted by companies.</p></div><Sparkles className="h-5 w-5 text-violet-600" /></div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{relatedInternships.map((item) => <Link key={item.id} to={`/internships/${item.id}`} className="rounded-2xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:shadow-md"><p className="line-clamp-2 text-sm font-bold text-slate-900">{item.title}</p><p className="mt-1 truncate text-xs text-slate-500">{item.company}</p>{item.compensation && <p className="mt-3 text-xs font-semibold text-emerald-700">{item.compensation}</p>}<span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">View role <ArrowRight className="h-3.5 w-3.5" /></span></Link>)}</div>
            </section>}
          </main>

          <aside className="space-y-5">
            <section className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
              <h2 className="text-base font-bold text-slate-900">Apply for this internship</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">Your application will be sent to {internship.company} and saved to your account.</p>
              {applicationSaved ? <div role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800"><CheckCircle2 className="mr-1 inline h-4 w-4" />Application submitted. {emailSent ? 'Confirmation email sent.' : 'Check your notifications for updates.'}</div> : user?.role === 'company' ? <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs font-medium text-slate-600">Internship applications are for student accounts. Companies can post internships from their dashboard.</p> : <button type="button" onClick={apply} disabled={applying} className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-60">{applying ? 'Submitting…' : 'Apply now'}</button>}
              {applicationError && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{applicationError} {applicationError.includes('sign in') && <Link to="/login" className="font-semibold underline">Sign in</Link>}</p>}
              <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-600"><p className="font-semibold text-slate-900">About the company</p><p className="mt-2">{internship.company}</p>{internship.industry && <p className="mt-1">{internship.industry}</p>}</div>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500"><CheckCircle2 className="h-4 w-4 text-emerald-600" />Posted by a registered company</div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
