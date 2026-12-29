import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { MapPin, Calendar } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'
import { formatDate } from '../../utils/jobFormat'

const TABS = [
  { label: 'Pending', value: 'pending' },
  { label: 'Active', value: 'active' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Closed', value: 'closed' },
  { label: 'All', value: '' },
]

const BADGE = {
  active: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  closed: 'bg-slate-200 text-slate-600',
  rejected: 'bg-red-100 text-red-700',
}

export default function AdminJobs() {
  const [status, setStatus] = useState('pending')
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    api
      .get('/admin/jobs', { params: status ? { status } : {} })
      .then((res) => setJobs(res.data.jobs))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [status])

  useEffect(() => {
    load()
  }, [load])

  const run = async (request, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return
    try {
      const res = await request()
      toast.success(res.data.message)
      load()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const setJobStatus = (job, value) => run(() => api.put(`/admin/jobs/${job._id}/status`, { status: value }))
  const toggleFeatured = (job) => run(() => api.put(`/admin/jobs/${job._id}/feature`))
  const remove = (job) =>
    run(() => api.delete(`/admin/jobs/${job._id}`), `Delete "${job.title}"? Its applications will also be deleted.`)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Manage Jobs</h1>

      <div className="flex gap-2 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            onClick={() => setStatus(tab.value)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              status === tab.value ? 'bg-navy text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && <div className="h-40 animate-pulse rounded-xl bg-slate-200" />}

      {!loading && jobs.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No jobs here.
        </div>
      )}

      <div className="space-y-4">
        {jobs.map((job) => (
          <div key={job._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-navy">{job.title}</h2>
                <p className="text-sm text-slate-500">
                  {job.company?.name} · posted by {job.postedBy?.name} ({job.postedBy?.email})
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${BADGE[job.status]}`}>{job.status}</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              <span className="flex items-center gap-2"><MapPin size={16} className="text-slate-400" /> {job.location}</span>
              <span className="flex items-center gap-2"><Calendar size={16} className="text-slate-400" /> Deadline: {formatDate(job.deadline)}</span>
              <span>{job.jobType} · {job.workMode}</span>
              {job.isFeatured && <span className="font-medium text-primary">Featured</span>}
            </div>

            <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm text-slate-600">{job.description}</p>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              {(job.status === 'pending' || job.status === 'rejected') && (
                <button onClick={() => setJobStatus(job, 'active')} className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700">
                  Approve
                </button>
              )}
              {(job.status === 'pending' || job.status === 'active') && (
                <button onClick={() => setJobStatus(job, 'rejected')} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                  Reject
                </button>
              )}
              {job.status === 'active' && (
                <>
                  <button onClick={() => toggleFeatured(job)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                    {job.isFeatured ? 'Remove from featured' : 'Make featured'}
                  </button>
                  <Link to={`/jobs/${job._id}`} className="rounded-lg px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10">
                    View public page
                  </Link>
                </>
              )}
              <button onClick={() => remove(job)} className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 sm:ml-auto">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}