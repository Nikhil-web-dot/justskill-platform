import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, Mail, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import siteLogo from '../assets/LOGO.svg'
import InstitutePicker, { DegreePicker, DepartmentPicker, SessionBatchPicker } from '../components/InstitutePicker'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
const roles = [
  { value: 'student', label: 'Student' },
  { value: 'freelancer', label: 'Freelancer' },
  { value: 'company', label: 'Company' },
  { value: 'consultant', label: 'Consultant' },
  { value: 'client', label: 'Client' },
]

async function requestJson(path, body) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.message || 'Request failed. Please try again.')
  return result
}

const registerRoleCards = [
  {
    value: 'student',
    title: 'Student',
    desc: 'Join your institute network, build a Skill Score and an ATS resume.',
  },
  {
    value: 'professional',
    title: 'Alumnus or alumna',
    desc: 'Stay connected with your institute and help students with mentoring and referrals.',
  },
  {
    value: 'faculty',
    title: 'Faculty',
    desc: 'Connect with your institute students, endorse projects, and guide academic cohorts.',
  },
  {
    value: 'company',
    title: 'Recruiter or company',
    desc: 'Find candidates by verified skills and shortlist them.',
  },
  {
    value: 'consultant',
    title: 'Consultant',
    desc: 'Offer 1:1 advisory sessions, portfolio reviews, and technical sprints.',
  },
]

export default function Login({ initialMode = 'login' }) {
  const { loginCustom } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState(initialMode)
  const [step, setStep] = useState(1)
  useEffect(() => {
    setMode(initialMode)
    setStep(1)
  }, [initialMode])
  const [loginMethod, setLoginMethod] = useState('password')
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', otp: '', role: 'student',
    institute: '', department: '', batch: '', education: '', degree: '', profession: '', specialization: '',
    yearsExperience: '', skills: '', portfolioUrl: '', companyName: '', industry: '',
    companySize: '', website: '',
  })
  const [otpSent, setOtpSent] = useState(false)
  const [loginOtpSent, setLoginOtpSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const isRegistering = mode === 'register'

  const sendOtp = async () => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await requestJson('/auth/send-registration-otp', { email: form.email })
      setOtpSent(true)
      setMessage(result.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const sendLoginOtp = async () => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await requestJson('/auth/send-login-otp', { email: form.email })
      setLoginOtpSent(true)
      setMessage(result.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      if (isRegistering && form.password !== form.confirmPassword) {
        throw new Error('Passwords do not match')
      }
      const useEmailOtp = !isRegistering && loginMethod === 'otp'
      const payload = isRegistering
        ? Object.fromEntries(Object.entries(form).filter(([key, value]) => key !== 'confirmPassword' && value !== ''))
        : useEmailOtp ? { email: form.email, otp: form.otp } : { email: form.email, password: form.password }
      const endpoint = isRegistering ? '/auth/register' : useEmailOtp ? '/auth/login-otp' : '/auth/login'
      const result = await requestJson(endpoint, payload)
      loginCustom(result.user, result.token)
      navigate(`/portal/${result.user.role}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const switchMode = () => {
    setMode(isRegistering ? 'login' : 'register')
    setStep(1)
    setError('')
    setMessage('')
    setOtpSent(false)
    setLoginOtpSent(false)
    setLoginMethod('password')
  }

  const inputClass = 'w-full rounded-xl border border-[#dcdad2] bg-white px-3.5 py-2.5 text-sm text-[#13161c] outline-none transition focus:border-[#f05a28] focus:ring-2 focus:ring-[#f05a28]/15 placeholder:text-[#98968f]'
  const labelClass = 'mb-1.5 block text-xs font-semibold text-[#1e2128]'

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#f6f5f0] text-[#13161c]">
      {/* Left Dark Panel (PDF Pages 4 & 6) */}
      <aside className="relative overflow-hidden bg-[#13161c] px-8 py-10 sm:px-14 sm:py-14 flex flex-col justify-between text-white">
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img src={siteLogo} alt="JUSTSKILL" className="h-9 w-auto rounded-lg object-contain" />
            <span className="font-heading text-base font-bold tracking-tight text-white">JUSTSKILL</span>
          </Link>
        </div>

        <div className="relative z-10 my-14 max-w-md space-y-5">
          <h1 className="font-heading text-4xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-white">
            {isRegistering
              ? 'Create your account in two minutes.'
              : 'Sign in. Your institute network is already there.'}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#b2b5be]">
            {isRegistering
              ? 'Use your institute email and your network is built for you. Connect your coding accounts later to earn a verified Skill Score.'
              : 'Use your institute email. We find your college, and connect you to batchmates, seniors, faculty and alumni, so you can reach anyone from day one.'}
          </p>
        </div>

        <div className="relative z-10">
          {isRegistering ? (
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#c7cad1]">
              <li className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#f05a28] shrink-0" />
                <span>Reach students, alumni and faculty of your institute</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#f05a28] shrink-0" />
                <span>Skills update from your coding accounts</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#f05a28] shrink-0" />
                <span>Build an ATS-friendly resume from your record</span>
              </li>
            </ul>
          ) : (
            <p className="text-xs text-[#9599a5]">
              Students, alumni and faculty of the same institute see each other automatically.
            </p>
          )}
        </div>

        {/* Concentric Coral Rings Decoration */}
        <svg className="pointer-events-none absolute -bottom-24 -right-20 h-96 w-96 opacity-45" viewBox="0 0 320 320" fill="none">
          <circle cx="210" cy="210" r="55" stroke="#f05a28" strokeWidth="1.5" />
          <circle cx="210" cy="210" r="95" stroke="#f05a28" strokeWidth="1.2" strokeOpacity="0.65" />
          <circle cx="210" cy="210" r="135" stroke="#f05a28" strokeWidth="1" strokeOpacity="0.35" />
          <circle cx="210" cy="210" r="175" stroke="#f05a28" strokeWidth="1" strokeOpacity="0.18" />
        </svg>
      </aside>

      {/* Right Warm Ivory Panel */}
      <main className="flex flex-col items-center justify-center px-5 py-12 sm:px-10 bg-[#f6f5f0]">
        <div className="w-full max-w-md">
          {/* 3-Step Registration Progress Bar (PDF Page 6) */}
          {isRegistering && (
            <div className="mb-6 grid grid-cols-3 gap-2.5">
              {[
                { num: 1, label: 'Role' },
                { num: 2, label: 'Details' },
                { num: 3, label: 'Verify' },
              ].map((s) => (
                <div key={s.num} className="space-y-1.5">
                  <div className={`h-1 rounded-full transition-colors ${step >= s.num ? 'bg-[#f05a28]' : 'bg-[#e3e1da]'}`} />
                  <p className={`text-[11px] font-semibold ${step >= s.num ? 'text-[#13161c]' : 'text-[#98968f]'}`}>{s.label}</p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="rounded-3xl border border-[#e6e4dd] bg-white p-7 sm:p-8 shadow-sm space-y-4">
            {!isRegistering ? (
              <>
                <div>
                  <h2 className="font-heading text-2xl font-bold text-[#13161c]">Welcome back</h2>
                  <p className="mt-1 text-xs text-[#6e6c65]">
                    {loginMethod === 'otp' ? 'Sign in securely with a one-time email code.' : 'Sign in with the email your institute gave you.'}
                  </p>
                </div>

                <div>
                  <label className={labelClass} htmlFor="account-email">Institute email</label>
                  <div className="relative">
                    <input
                      id="account-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => {
                        update(event)
                        setLoginOtpSent(false)
                      }}
                      className={`${inputClass} ${loginMethod === 'otp' ? 'pr-28' : ''}`}
                      placeholder="name@your-institute.edu"
                    />
                    {loginMethod === 'otp' && (
                      <button type="button" onClick={sendLoginOtp} disabled={!form.email || busy} className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#13161c] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#2a2e38] disabled:opacity-50">
                        {loginOtpSent ? 'Resend' : 'Send code'}
                      </button>
                    )}
                  </div>
                </div>

                {loginMethod === 'otp' ? (
                  loginOtpSent && (
                    <div>
                      <label className={labelClass} htmlFor="email-otp">Verification code</label>
                      <input id="email-otp" name="otp" inputMode="numeric" autoComplete="one-time-code" required value={form.otp} onChange={update} className={inputClass} placeholder="6-digit code" maxLength={6} />
                    </div>
                  )
                ) : (
                  <div>
                    <label className={labelClass} htmlFor="account-password">Password</label>
                    <input id="account-password" name="password" type="password" required minLength={8} autoComplete="current-password" value={form.password} onChange={update} className={inputClass} placeholder="Your password" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod((current) => current === 'password' ? 'otp' : 'password')
                    setLoginOtpSent(false)
                    setForm((current) => ({ ...current, otp: '' }))
                    setError('')
                    setMessage('')
                  }}
                  className="text-xs font-semibold text-[#f05a28] hover:underline"
                >
                  {loginMethod === 'password' ? 'Sign in with an email code instead' : 'Use password instead'}
                </button>
              </>
            ) : step === 1 ? (
              <>
                <div>
                  <h2 className="font-heading text-2xl font-bold text-[#13161c]">I am joining as</h2>
                  <p className="mt-1 text-xs text-[#6e6c65]">This sets up the right portal for you.</p>
                </div>

                <div className="space-y-2.5">
                  {registerRoleCards.map((item) => {
                    const selected = form.role === item.value
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setForm((c) => ({ ...c, role: item.value }))}
                        className={`w-full rounded-2xl border p-4 text-left transition-all ${
                          selected
                            ? 'border-[#f05a28] bg-[#fff9f6] ring-1 ring-[#f05a28]'
                            : 'border-[#e6e4dd] bg-white hover:border-[#c8c5bc]'
                        }`}
                      >
                        <div className="text-sm font-bold text-[#13161c]">{item.title}</div>
                        <div className="mt-0.5 text-xs text-[#6e6c65] leading-relaxed">{item.desc}</div>
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setStep(2)
                  }}
                  className="w-full rounded-xl bg-[#f05a28] py-3 text-sm font-bold text-white transition hover:bg-[#d94d1f]"
                >
                  Continue
                </button>
              </>
            ) : step === 2 ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-heading text-2xl font-bold text-[#13161c]">Your details</h2>
                    <p className="mt-1 text-xs text-[#6e6c65]">Tell us about your account and institute.</p>
                  </div>
                  <button type="button" onClick={() => setStep(1)} className="text-xs font-semibold text-[#6e6c65] hover:text-[#13161c]">Back</button>
                </div>

                <div>
                  <label className={labelClass} htmlFor="registration-name">Full name</label>
                  <input id="registration-name" name="name" required autoComplete="name" value={form.name} onChange={update} className={inputClass} placeholder="Aarav Sharma" />
                </div>

                <div>
                  <label className={labelClass} htmlFor="account-email">Institute or work email</label>
                  <input id="account-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={update} className={inputClass} placeholder="name@your-institute.edu" />
                </div>

                {['student', 'professional', 'faculty'].includes(form.role) && (
                  <>
                    <InstitutePicker id="institute" name="institute" required={['student', 'faculty'].includes(form.role)} value={form.institute} onChange={update} labelClassName={labelClass} className={inputClass} />
                    <DepartmentPicker id="department" name="department" required={['student', 'faculty'].includes(form.role)} value={form.department} onChange={update} labelClassName={labelClass} className={inputClass} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <SessionBatchPicker
                        id="batch"
                        name="batch"
                        label={form.role === 'faculty' ? 'Session (Start - End)' : 'Batch Session (Start - End)'}
                        value={form.batch}
                        onChange={update}
                        labelClassName={labelClass}
                        className={inputClass}
                      />
                      {form.role === 'faculty' ? (
                        <div>
                          <label className={labelClass} htmlFor="degree">Designation / Title</label>
                          <input id="degree" name="degree" value={form.degree} onChange={update} className={inputClass} placeholder="e.g. Assistant Professor" />
                        </div>
                      ) : (
                        <DegreePicker
                          id="degree"
                          name="degree"
                          value={form.degree}
                          onChange={update}
                          labelClassName={labelClass}
                          className={inputClass}
                        />
                      )}
                    </div>
                  </>
                )}

                {form.role === 'company' && (
                  <>
                    <div><label className={labelClass} htmlFor="companyName">Company name</label><input id="companyName" name="companyName" required value={form.companyName} onChange={update} className={inputClass} placeholder="Organization name" /></div>
                    <div><label className={labelClass} htmlFor="industry">Industry</label><input id="industry" name="industry" required value={form.industry} onChange={update} className={inputClass} placeholder="Technology / Fintech" /></div>
                  </>
                )}

                {form.role === 'consultant' && (
                  <div><label className={labelClass} htmlFor="specialization">Specialization</label><input id="specialization" name="specialization" required value={form.specialization} onChange={update} className={inputClass} placeholder="e.g. Search Engineering" /></div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="account-password">Password</label>
                    <input id="account-password" name="password" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={update} className={inputClass} placeholder="8+ chars" />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="confirm-password">Confirm</label>
                    <input id="confirm-password" name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" value={form.confirmPassword} onChange={update} className={inputClass} placeholder="Re-enter" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!form.name.trim() || !form.email.trim() || form.password.length < 8) {
                      setError('Fill in your name, email, and an 8+ character password.')
                      return
                    }
                    if (form.password !== form.confirmPassword) {
                      setError('Passwords do not match.')
                      return
                    }
                    setError('')
                    setStep(3)
                  }}
                  className="w-full rounded-xl bg-[#f05a28] py-3 text-sm font-bold text-white transition hover:bg-[#d94d1f]"
                >
                  Continue to Verify
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-heading text-2xl font-bold text-[#13161c]">Verify your email</h2>
                    <p className="mt-1 text-xs text-[#6e6c65]">We will send a 6-digit code to <strong className="text-[#13161c]">{form.email}</strong>.</p>
                  </div>
                  <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-[#6e6c65] hover:text-[#13161c]">Back</button>
                </div>

                <button type="button" onClick={sendOtp} disabled={!form.email || busy} className="w-full rounded-xl border border-[#13161c] bg-[#13161c] py-2.5 text-xs font-bold text-white hover:bg-[#2a2e38] disabled:opacity-50">
                  {otpSent ? 'Resend verification code' : 'Send verification code'}
                </button>

                {otpSent && (
                  <div>
                    <label className={labelClass} htmlFor="email-otp">Email verification code</label>
                    <input id="email-otp" name="otp" inputMode="numeric" autoComplete="one-time-code" required value={form.otp} onChange={update} className={inputClass} placeholder="6-digit code" maxLength={6} />
                  </div>
                )}
              </>
            )}

            {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">{error}</p>}
            {message && <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700">{message}</p>}

            {(!isRegistering || step === 3) && (
              <button
                type="submit"
                disabled={busy || (isRegistering && !otpSent) || (!isRegistering && loginMethod === 'otp' && !loginOtpSent)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f05a28] py-3 text-sm font-bold text-white transition hover:bg-[#d94d1f] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? 'Please wait…' : isRegistering ? 'Verify and create account' : 'Sign in'}
              </button>
            )}

            <p className="pt-1 text-center text-xs text-[#6e6c65]">
              {isRegistering ? 'Already have an account?' : 'New here?'}{' '}
              <button type="button" onClick={switchMode} className="font-semibold text-[#f05a28] hover:underline">
                {isRegistering ? 'Sign in' : 'Create an account with your institute email'}
              </button>
            </p>
          </form>
        </div>
      </main>
    </div>
  )
}
