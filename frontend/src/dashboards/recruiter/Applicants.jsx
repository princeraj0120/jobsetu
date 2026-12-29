import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Phone, Mail, FileText, Download } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'
import { formatDate } from '../../utils/jobFormat'

const FILTERS = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Rejected', 'Selected', 'Withdrawn']

const BADGE = {
  Applied: 'bg-blue-100 text-blue-700',
  'Under Review': 'bg-amber-100 text-amber-700',
  Shortlisted: 'bg-cyan-100 text-cyan-700',
  'Interview Scheduled': 'bg-purple-100 text-purple-700',
  Rejected: 'bg-red-100 text-red-700',
  Selected: 'bg-green-100 text-green-700',
  Withdrawn: 'bg-slate-200 text-slate-600',
}

const ACTIONS = [
  { status: 'Under Review', label: 'Under Review' },
  { status: 'Shortlisted', label: 'Shortlist' },
  { status: 'Rejected', label: 'Reject' },
  { status: 'Selected', label: 'Select' },
]

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20'

// Cloudinary: this makes the browser download the file instead of opening it
const downloadUrl = (url) => url.replace('/upload/', '/upload/fl_attachment/')

export default function Applicants() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')
  const [interviewFor, setInterviewFor] = useState(null)
  const [form, setForm] = useState({ date: '', mode: 'Online', link: '', notes: '' })

  useEffect(() => {
    api
      .get(`/recruiter/jobs/${id}/applicants`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
  }, [id])

  const changeStatus = async (app, status, interview) => {
    try {
      const res = await api.put(`/recruiter/applications/${app._id}/status`, { status, interview })
      const updated = res.data.application
      setData((d) => ({
        ...d,
        applications: d.applications.map((a) =>
          a._id === app._id
            ? { ...a, status: updated.status, statusHistory: updated.statusHistory, interview: updated.interview }
            : a
        ),
      }))
      toast.success(res.data.message)
      return true
    } catch (err) {
      toast.error(getErrorMessage(err))
      return false
    }
  }

  const submitInterview = async (e) => {
    e.preventDefault()
    const ok = await changeStatus(interviewFor, 'Interview Scheduled', form)
    if (ok) {
      setInterviewFor(null)
      setForm({ date: '', mode: 'Online', link: '', notes: '' })
    }
  }

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</p>
  if (!data) return <div className="h-64 animate-pulse rounded-xl bg-slate-200" />

  const list = filter === 'All' ? data.applications : data.applications.filter((a) => a.status === filter)

  return (
    <div className="space-y-6">
      <div>
        <Link to="/recruiter/jobs" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          <ArrowLeft size={16} /> Back to My Jobs
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy">Applicants</h1>
        <p className="text-slate-500">
          {data.job.title} · {data.applications.length} {data.applications.length === 1 ? 'application' : 'applications'}
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {FILTERS.map((name) => (
          <button
            key={name}
            onClick={() => setFilter(name)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              filter === name ? 'bg-navy text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {list.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No applicants here yet.
        </div>
      )}

      <div className="space-y-4">
        {list.map((app) => {
          const p = app.profile
          return (
            <div key={app._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-navy">{app.applicant.name}</h2>
                  {p?.headline && <p className="text-sm text-slate-500">{p.headline}</p>}
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE[app.status]}`}>{app.status}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                <span className="flex items-center gap-2"><Mail size={16} className="text-slate-400" /> {app.applicant.email}</span>
                {p?.phone && <span className="flex items-center gap-2"><Phone size={16} className="text-slate-400" /> {p.phone}</span>}
                <span>{p?.isFresher ? 'Fresher' : `${p?.totalExperienceYears ?? 0} years experience`}</span>
                <span>Applied on {formatDate(app.createdAt)}</span>
              </div>

              {p?.skills?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.skills.slice(0, 8).map((skill) => (
                    <span key={skill} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{skill}</span>
                  ))}
                </div>
              )}

              {app.coverLetter && (
                <p className="mt-3 whitespace-pre-line rounded-lg bg-surface p-3 text-sm text-slate-600">{app.coverLetter}</p>
              )}

              {app.interview?.date && app.status === 'Interview Scheduled' && (
                <p className="mt-3 rounded-lg bg-purple-50 p-3 text-sm text-purple-800">
                  Interview: {new Date(app.interview.date).toLocaleString('en-IN')} ({app.interview.mode})
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                {app.resume?.url && (
                  <>
                    <a href={app.resume.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-primary/10">
                      <FileText size={16} /> View resume
                    </a>
                    <a href={downloadUrl(app.resume.url)} className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-primary/10">
                      <Download size={16} /> Download
                    </a>
                  </>
                )}

                {app.status !== 'Withdrawn' && (
                  <div className="flex flex-wrap gap-2 sm:ml-auto">
                    {ACTIONS.filter((a) => a.status !== app.status).map((a) => (
                      <button
                        key={a.status}
                        onClick={() => changeStatus(app, a.status)}
                        className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                          a.status === 'Rejected'
                            ? 'border-red-200 text-red-600 hover:bg-red-50'
                            : 'border-slate-300 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {a.label}
                      </button>
                    ))}
                    <button
                      onClick={() => setInterviewFor(app)}
                      className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-navy"
                    >
                      Schedule interview
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {interviewFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <form onSubmit={submitInterview} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-navy">Schedule interview for {interviewFor.applicant.name}</h2>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink">Date and time</span>
              <input type="datetime-local" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink">Mode</span>
              <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className={inputClass}>
                <option>Online</option>
                <option>In-person</option>
                <option>Phone</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink">Meeting link or address (optional)</span>
              <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className={inputClass} />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink">Notes (optional)</span>
              <textarea rows={3} maxLength={500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputClass} />
            </label>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setInterviewFor(null)} className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-navy">
                Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}