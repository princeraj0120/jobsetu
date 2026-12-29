import { INDUSTRIES } from '../../utils/constants'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api, { getErrorMessage } from '../../services/api'
import SectionCard from '../../components/SectionCard'
import FormInput from '../../components/FormInput'

const JOB_TYPES = ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance']
const WORK_MODES = ['On-site', 'Remote', 'Hybrid']

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'

const empty = {
  title: '',
  description: '',
  responsibilities: '', // one per line
  qualifications: '', // one per line
  skills: '', // separated by commas
  industry: '',
  experienceMin: '0',
  experienceMax: '',
  salaryMin: '',
  salaryMax: '',
  location: '',
  jobType: 'Full Time',
  workMode: 'On-site',
  openings: '1',
  deadline: '',
}

const lines = (text) => text.split('\n').map((s) => s.trim()).filter(Boolean)
const commas = (text) => text.split(',').map((s) => s.trim()).filter(Boolean)

export default function JobForm() {
  const { id } = useParams() // exists only when editing
  const isEdit = Boolean(id)
  const { data } = useOutletContext()
  const navigate = useNavigate()

  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)

  // When editing, load the existing job and fill the form
  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/recruiter/jobs/${id}`)
      .then((res) => {
        const j = res.data.job
        setForm({
          title: j.title || '',
          description: j.description || '',
          responsibilities: (j.responsibilities || []).join('\n'),
          qualifications: (j.qualifications || []).join('\n'),
          skills: (j.skills || []).join(', '),
          industry: j.industry || '',
          experienceMin: String(j.experienceMin ?? 0),
          experienceMax: j.experienceMax != null ? String(j.experienceMax) : '',
          salaryMin: j.salaryMin != null ? String(j.salaryMin) : '',
          salaryMax: j.salaryMax != null ? String(j.salaryMax) : '',
          location: j.location || '',
          jobType: j.jobType,
          workMode: j.workMode,
          openings: String(j.openings ?? 1),
          deadline: j.deadline ? j.deadline.slice(0, 10) : '',
        })
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (form.salaryMin && form.salaryMax && Number(form.salaryMin) > Number(form.salaryMax)) {
      return toast.error('Minimum salary cannot be higher than maximum salary')
    }

    const payload = {
      ...form,
      responsibilities: lines(form.responsibilities),
      qualifications: lines(form.qualifications),
      skills: commas(form.skills),
    }

    setSaving(true)
    try {
      const res = isEdit
        ? await api.put(`/recruiter/jobs/${id}`, payload)
        : await api.post('/recruiter/jobs', payload)
      toast.success(res.data.message)
      navigate('/recruiter/jobs')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  // A new job needs a company first
  if (!isEdit && !data.company) {
    return (
      <SectionCard title="Create your company profile first">
        <p className="text-sm text-slate-600">Every job is posted under your company, so we need those details first.</p>
        <Link to="/recruiter/company" className="mt-4 inline-block rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy">
          Create Company Profile
        </Link>
      </SectionCard>
    )
  }

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
  if (loadError) return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{loadError}</p>

  const select = (name, options) => (
    <select name={name} value={form[name]} onChange={handleChange} className={inputClass}>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  )

  const textarea = (name, rows, placeholder) => (
    <textarea name={name} value={form[name]} onChange={handleChange} rows={rows} placeholder={placeholder} className={inputClass} />
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">{isEdit ? 'Edit Job' : 'Post a Job'}</h1>

      <SectionCard title="Job details">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormInput label="Job title" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Frontend Developer (React)" required />
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-ink">Job type</span>
            {select('jobType', JOB_TYPES)}
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-ink">Work mode</span>
            {select('workMode', WORK_MODES)}
          </label>
          <FormInput label="Job location" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Indore, Madhya Pradesh" required />
                    <label className="block">
            <span className="mb-1 block text-sm font-medium text-ink">Industry</span>
            <select name="industry" value={form.industry} onChange={handleChange} className={inputClass}>
              <option value="">Select industry</option>
              {INDUSTRIES.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>
          <FormInput label="Number of openings" type="number" name="openings" min="1" max="1000" value={form.openings} onChange={handleChange} />
          <FormInput
            label="Application deadline"
            type="date"
            name="deadline"
            min={new Date().toISOString().slice(0, 10)}
            value={form.deadline}
            onChange={handleChange}
            required
          />
        </div>

        <label className="mt-4 block">
          <span className="mb-1 block text-sm font-medium text-ink">Job description (at least 30 characters)</span>
          {textarea('description', 6, 'Describe the role, the team and what the candidate will work on')}
        </label>
      </SectionCard>

      <SectionCard title="Requirements">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-ink">Responsibilities (one per line)</span>
          {textarea('responsibilities', 4, 'Build reusable React components\nFix bugs and improve performance')}
        </label>
        <label className="mt-4 block">
          <span className="mb-1 block text-sm font-medium text-ink">Qualifications (one per line)</span>
          {textarea('qualifications', 3, 'B.Tech / BCA / MCA or equivalent')}
        </label>
        <div className="mt-4">
          <FormInput label="Required skills (separate with commas)" name="skills" value={form.skills} onChange={handleChange} placeholder="React, JavaScript, Tailwind CSS" />
        </div>
      </SectionCard>

      <SectionCard title="Experience and salary" subtitle="Salary is per year, in rupees. For example, 600000 means 6 LPA. Leave blank if you prefer not to show it.">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput label="Minimum experience (years)" type="number" name="experienceMin" min="0" max="60" step="0.5" value={form.experienceMin} onChange={handleChange} />
          <FormInput label="Maximum experience (years)" type="number" name="experienceMax" min="0" max="60" step="0.5" value={form.experienceMax} onChange={handleChange} />
          <FormInput label="Minimum salary (₹ per year)" type="number" name="salaryMin" min="0" value={form.salaryMin} onChange={handleChange} />
          <FormInput label="Maximum salary (₹ per year)" type="number" name="salaryMax" min="0" value={form.salaryMax} onChange={handleChange} />
        </div>
      </SectionCard>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-navy disabled:opacity-60"
        >
          {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Submit Job'}
        </button>
        <Link to="/recruiter/jobs" className="rounded-lg border border-slate-300 px-6 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
          Cancel
        </Link>
      </div>
    </form>
  )
}