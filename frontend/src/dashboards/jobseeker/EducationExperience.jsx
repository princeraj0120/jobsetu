import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Trash2, GraduationCap, Briefcase } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'
import SectionCard from '../../components/SectionCard'
import FormInput from '../../components/FormInput'

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : ''

const emptyEdu = { degree: '', institution: '', fieldOfStudy: '', startYear: '', endYear: '' }
const emptyExp = { title: '', company: '', startDate: '', endDate: '', current: false, description: '' }

export default function EducationExperience() {
  const { profile, setProfile } = useOutletContext()
  const [edu, setEdu] = useState(emptyEdu)
  const [exp, setExp] = useState(emptyExp)
  const [saving, setSaving] = useState('')

  const submit = async (kind, payload, reset) => {
    setSaving(kind)
    try {
      const res = await api.post(`/profile/${kind}`, payload)
      setProfile(res.data.profile)
      reset()
      toast.success(res.data.message)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving('')
    }
  }

  const remove = async (kind, id) => {
    if (!window.confirm('Remove this entry?')) return
    try {
      const res = await api.delete(`/profile/${kind}/${id}`)
      setProfile(res.data.profile)
      toast.success(res.data.message)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const addEducation = (e) => {
    e.preventDefault()
    submit('education', edu, () => setEdu(emptyEdu))
  }

  const addExperience = (e) => {
    e.preventDefault()
    submit('experience', exp, () => setExp(emptyExp))
  }

  const deleteButton = (kind, id) => (
    <button
      type="button"
      aria-label="Delete"
      onClick={() => remove(kind, id)}
      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
    >
      <Trash2 size={18} />
    </button>
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Education & Experience</h1>

      {/* EDUCATION */}
      <SectionCard title="Education">
        <ul className="mb-6 space-y-3">
          {profile.education.length === 0 && <p className="text-sm text-slate-400">No education added yet.</p>}
          {profile.education.map((item) => (
            <li key={item._id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-4">
              <div className="flex gap-3">
                <GraduationCap size={22} className="mt-0.5 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-navy">
                    {item.degree}
                    {item.fieldOfStudy && `, ${item.fieldOfStudy}`}
                  </p>
                  <p className="text-sm text-slate-600">{item.institution}</p>
                  {(item.startYear || item.endYear) && (
                    <p className="text-xs text-slate-500">
                      {item.startYear || ''} - {item.endYear || 'Present'}
                    </p>
                  )}
                </div>
              </div>
              {deleteButton('education', item._id)}
            </li>
          ))}
        </ul>

        <form onSubmit={addEducation} className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <FormInput label="Degree" value={edu.degree} onChange={(e) => setEdu({ ...edu, degree: e.target.value })} placeholder="e.g. B.Tech" required />
          <FormInput label="Institution" value={edu.institution} onChange={(e) => setEdu({ ...edu, institution: e.target.value })} placeholder="e.g. RGPV Bhopal" required />
          <FormInput label="Field of study" value={edu.fieldOfStudy} onChange={(e) => setEdu({ ...edu, fieldOfStudy: e.target.value })} placeholder="e.g. Computer Science" />
          <div className="grid grid-cols-2 gap-4">
            <FormInput label="Start year" type="number" min="1950" max="2100" value={edu.startYear} onChange={(e) => setEdu({ ...edu, startYear: e.target.value })} />
            <FormInput label="End year" type="number" min="1950" max="2100" value={edu.endYear} onChange={(e) => setEdu({ ...edu, endYear: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving === 'education'}
              className="rounded-lg bg-navy px-6 py-2.5 text-sm font-medium text-white transition hover:bg-primary disabled:opacity-60"
            >
              {saving === 'education' ? 'Adding...' : 'Add Education'}
            </button>
          </div>
        </form>
      </SectionCard>

      {/* EXPERIENCE */}
      <SectionCard title="Work experience" subtitle="Freshers can skip this and tick the fresher box in Personal Info.">
        <ul className="mb-6 space-y-3">
          {profile.experience.length === 0 && <p className="text-sm text-slate-400">No experience added yet.</p>}
          {profile.experience.map((item) => (
            <li key={item._id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-4">
              <div className="flex gap-3">
                <Briefcase size={22} className="mt-0.5 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-navy">{item.title}</p>
                  <p className="text-sm text-slate-600">{item.company}</p>
                  <p className="text-xs text-slate-500">
                    {formatDate(item.startDate)} - {item.current ? 'Present' : formatDate(item.endDate)}
                  </p>
                  {item.description && <p className="mt-2 text-sm text-slate-600">{item.description}</p>}
                </div>
              </div>
              {deleteButton('experience', item._id)}
            </li>
          ))}
        </ul>

        <form onSubmit={addExperience} className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <FormInput label="Job title" value={exp.title} onChange={(e) => setExp({ ...exp, title: e.target.value })} required />
          <FormInput label="Company" value={exp.company} onChange={(e) => setExp({ ...exp, company: e.target.value })} required />
          <FormInput label="Start date" type="date" value={exp.startDate} onChange={(e) => setExp({ ...exp, startDate: e.target.value })} required />
          <FormInput
            label="End date"
            type="date"
            value={exp.endDate}
            disabled={exp.current}
            onChange={(e) => setExp({ ...exp, endDate: e.target.value })}
          />
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 sm:col-span-2">
            <input
              type="checkbox"
              checked={exp.current}
              onChange={(e) => setExp({ ...exp, current: e.target.checked, endDate: '' })}
              className="h-4 w-4 rounded border-slate-300 text-primary"
            />
            I currently work here
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-sm font-medium text-ink">Description (optional)</span>
            <textarea
              value={exp.description}
              onChange={(e) => setExp({ ...exp, description: e.target.value })}
              rows={3}
              maxLength={1500}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving === 'experience'}
              className="rounded-lg bg-navy px-6 py-2.5 text-sm font-medium text-white transition hover:bg-primary disabled:opacity-60"
            >
              {saving === 'experience' ? 'Adding...' : 'Add Experience'}
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  )
}