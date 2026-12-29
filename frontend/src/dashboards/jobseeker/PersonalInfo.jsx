import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import api, { getErrorMessage } from '../../services/api'
import SectionCard from '../../components/SectionCard'
import FormInput from '../../components/FormInput'

const JOB_TYPES = ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance']
const WORK_MODES = ['On-site', 'Remote', 'Hybrid']

export default function PersonalInfo() {
  const { profile, setProfile } = useOutletContext()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: profile.user?.name || '',
    phone: profile.phone || '',
    headline: profile.headline || '',
    summary: profile.summary || '',
    currentLocation: profile.currentLocation || '',
    totalExperienceYears: profile.totalExperienceYears ?? 0,
    isFresher: profile.isFresher || false,
    salaryMin: profile.expectedSalary?.min || '',
    salaryMax: profile.expectedSalary?.max || '',
    jobTypes: profile.careerPreferences?.jobTypes || [],
    workModes: profile.careerPreferences?.workModes || [],
    preferredLocations: (profile.careerPreferences?.preferredLocations || []).join(', '),
  })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // Adds or removes a value from a checkbox list
  const toggle = (field, value) => {
    const list = form[field]
    setForm({ ...form, [field]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (form.salaryMin && form.salaryMax && Number(form.salaryMin) > Number(form.salaryMax)) {
      toast.error('Minimum salary cannot be higher than maximum salary')
      return
    }

    setSaving(true)
    try {
      const res = await api.put('/profile', {
        name: form.name,
        phone: form.phone,
        headline: form.headline,
        summary: form.summary,
        currentLocation: form.currentLocation,
        totalExperienceYears: Number(form.totalExperienceYears) || 0,
        isFresher: form.isFresher,
        expectedSalary: { min: form.salaryMin, max: form.salaryMax },
        careerPreferences: {
          jobTypes: form.jobTypes,
          workModes: form.workModes,
          preferredLocations: form.preferredLocations
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
      })
      setProfile(res.data.profile)
      toast.success('Profile saved')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const checkbox = (field, value) => (
    <label key={value} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
      <input
        type="checkbox"
        checked={form[field].includes(value)}
        onChange={() => toggle(field, value)}
        className="h-4 w-4 rounded border-slate-300 text-primary"
      />
      {value}
    </label>
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Personal Info</h1>

      <SectionCard title="Basic details">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput label="Full name" name="name" value={form.name} onChange={handleChange} required />
          <FormInput label="Phone number" name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" />
          <FormInput
            label="Profile headline"
            name="headline"
            value={form.headline}
            onChange={handleChange}
            placeholder="e.g. React Developer | Fresher"
            maxLength={120}
          />
          <FormInput label="Current location" name="currentLocation" value={form.currentLocation} onChange={handleChange} placeholder="e.g. Bhopal" />
        </div>

        <label className="mt-4 block">
          <span className="mb-1 block text-sm font-medium text-ink">Summary</span>
          <textarea
            name="summary"
            value={form.summary}
            onChange={handleChange}
            rows={4}
            maxLength={2000}
            placeholder="Tell recruiters about yourself, your strengths and goals"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <div className="mt-4 grid items-end gap-4 sm:grid-cols-2">
          <FormInput
            label="Total experience (years)"
            type="number"
            name="totalExperienceYears"
            min="0"
            max="60"
            step="0.5"
            value={form.totalExperienceYears}
            onChange={handleChange}
          />
          <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isFresher}
              onChange={(e) => setForm({ ...form, isFresher: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-primary"
            />
            I am a fresher (no work experience yet)
          </label>
        </div>
      </SectionCard>

      <SectionCard title="Expected salary" subtitle="Per year, in rupees. For example, 600000 means 6 LPA.">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput label="Minimum (₹ per year)" type="number" name="salaryMin" min="0" value={form.salaryMin} onChange={handleChange} />
          <FormInput label="Maximum (₹ per year)" type="number" name="salaryMax" min="0" value={form.salaryMax} onChange={handleChange} />
        </div>
      </SectionCard>

      <SectionCard title="Career preferences">
        <p className="mb-2 text-sm font-medium text-ink">Job types</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">{JOB_TYPES.map((t) => checkbox('jobTypes', t))}</div>

        <p className="mb-2 mt-5 text-sm font-medium text-ink">Work modes</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">{WORK_MODES.map((m) => checkbox('workModes', m))}</div>

        <div className="mt-5">
          <FormInput
            label="Preferred locations (separate with commas)"
            name="preferredLocations"
            value={form.preferredLocations}
            onChange={handleChange}
            placeholder="Bhopal, Indore, Pune"
          />
        </div>
      </SectionCard>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-primary px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-navy disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  )
}