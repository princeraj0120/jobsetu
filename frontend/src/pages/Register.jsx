import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { MailCheck } from 'lucide-react'
import api, { getErrorMessage } from '../services/api'
import AuthCard from '../components/AuthCard'
import FormInput from '../components/FormInput'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'jobseeker' })
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/auth/register', form)
      setDone(true)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <AuthCard title="Check your email">
        <div className="text-center">
          <MailCheck size={48} className="mx-auto text-primary" />
          <p className="mt-4 text-sm text-slate-600">
            We sent a verification link to <strong>{form.email}</strong>. Open it to activate
            your account, then log in.
          </p>
          <p className="mt-3 rounded-lg bg-slate-100 p-3 text-xs text-slate-500">
            Development note: email is not configured yet, so the link is printed in your
            backend terminal.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-block rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy"
          >
            Go to Login
          </Link>
        </div>
      </AuthCard>
    )
  }

  const roleButton = (value, label) => (
    <button
      type="button"
      onClick={() => setForm({ ...form, role: value })}
      className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
        form.role === value
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-slate-300 text-slate-600 hover:bg-slate-50'
      }`}
    >
      {label}
    </button>
  )

  return (
    <AuthCard title="Create your account" subtitle="Join JobSetu as a job seeker or recruiter">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="mb-1 block text-sm font-medium text-ink">I am a</span>
          <div className="flex gap-3">
            {roleButton('jobseeker', 'Job Seeker')}
            {roleButton('recruiter', 'Recruiter')}
          </div>
        </div>

        <FormInput label="Full name" name="name" value={form.name} onChange={handleChange} required />
        <FormInput label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
        <FormInput
          label="Password"
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="At least 8 characters, with a letter and a number"
          required
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition hover:bg-navy disabled:opacity-60"
        >
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  )
}