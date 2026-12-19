import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AlertCircle, Award, CheckCircle2, Download, Search, ShieldCheck } from 'lucide-react'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

export default function CertificateVerify({ certificateId, embedded = false }) {
  const { certId: routeCertId } = useParams()
  const certId = certificateId ?? routeCertId
  const [query, setQuery] = useState(certId || '')
  const [certificate, setCertificate] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  const verify = async (certificateId) => {
    const id = certificateId.trim()
    if (!id) return
    setLoading(true)
    setSearched(true)
    setError('')
    setCertificate(null)
    try {
      const response = await fetch(`${API_BASE_URL}/certificates/${encodeURIComponent(id)}`)
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Certificate not found.')
      setCertificate(result.certificate)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setQuery(certId || '')
    if (certId) verify(certId)
  }, [certId])

  const handleSearch = (event) => {
    event.preventDefault()
    verify(query)
  }

  return (
    <div className={embedded ? 'bg-transparent px-0 pb-0 pt-0 text-slate-900' : 'min-h-screen bg-slate-50 px-4 pb-20 pt-28 text-slate-900 sm:px-6 lg:px-8'}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Certificate verification
          </div>
          <h1 className="text-3xl font-bold sm:text-5xl">Verify a certificate</h1>
          <p className="mt-2 text-sm text-slate-600">Check that an employer or program issuer registered a certificate for completed work.</p>
        </div>

        <form onSubmit={handleSearch} className="mb-8 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Enter a certificate ID"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none focus:border-emerald-500"
            />
          </div>
          <button type="submit" disabled={!query.trim() || loading} className="rounded-2xl bg-emerald-600 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50">{loading ? 'Checking…' : 'Verify'}</button>
        </form>

        {certificate && (
          <section className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-white p-8 shadow-xl sm:p-12">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700"><CheckCircle2 className="h-5 w-5" /> Verified certificate</div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-800">{certificate.id}</span>
            </div>

            <div className="mt-8 space-y-3 text-center">
              <Award className="mx-auto h-10 w-10 text-amber-500" />
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Certificate of completion</p>
              <h2 className="text-2xl font-extrabold sm:text-4xl">{certificate.recipientName}</h2>
              <p className="text-sm text-slate-500">completed</p>
              <h3 className="mx-auto max-w-xl text-xl font-bold text-indigo-700">{certificate.programName}</h3>
              <p className="text-sm capitalize text-slate-600">{certificate.programType} · {certificate.organization}</p>
            </div>

            {certificate.skillsVerified?.length > 0 && (
              <div className="mt-8 rounded-2xl border border-slate-100 bg-slate-50 p-5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Verified skills</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {certificate.skillsVerified.map((skill) => <span key={skill} className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">{skill}</span>)}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 text-sm text-slate-500 sm:flex-row sm:items-end">
              <div>
                <p>Completed: <strong className="font-semibold text-slate-700">{new Date(certificate.completionDate).toLocaleDateString()}</strong></p>
                <p className="mt-1">Issued: <strong className="font-semibold text-slate-700">{new Date(certificate.issueDate).toLocaleDateString()}</strong></p>
                {certificate.grade && <p className="mt-1">Result: <strong className="font-semibold text-slate-700">{certificate.grade}</strong></p>}
              </div>
              <button onClick={() => window.print()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"><Download className="h-3.5 w-3.5" />Print / Save as PDF</button>
            </div>
          </section>
        )}

        {!certificate && searched && !loading && (
          <div className="rounded-3xl border border-rose-200 bg-white p-10 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h2 className="mt-3 text-lg font-bold">Certificate not found</h2>
            <p className="mt-2 text-sm text-slate-600">{error || 'No verified certificate matched that ID.'}</p>
          </div>
        )}
      </div>
    </div>
  )
}
