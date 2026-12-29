import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { MapPin, Calendar, Users, Pencil, Lock, Trash2, PlusCircle } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'

const TABS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Pending', value: 'pending' },
  { label: 'Closed', value: 'closed' },
  { label: 'Rejected', value: 'rejected' },
]

const BADGE = {
  active: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  closed: 'bg-slate-200 text-slate-600',
  rejected: 'bg-red-100 text-red-700',
}

const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export default function MyJobs() {
  const [jobs, setJobs] = useState([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadJobs = useCallback(() => {
    setLoading(true)
    api
      .get('/recruiter/jobs', { params: status ? { status } : {} })
      .then((res) => setJobs(res.data.jobs))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [status])

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  const closeJob = async (job) => {
    if (!window.confirm(`Close "${job.title}"? It will stop accepting applications.`)) return
    try {
      const res = await api.put(`/recruiter/jobs/${job._id}/close`)
      toast.success(res.data.message)
      loadJobs()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const deleteJob = async (job) => {
    if (!window.confirm(`Delete "${job.title}"? Its applications will also be deleted. This cannot be undone.`)) return
    try {
      const res = await api.delete(`/recruiter/jobs/${job._id}`)
      toast.success(res.data.message)
      loadJobs()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy">My Jobs</h1>
        <Link
          to="/recruiter/jobs/new"
          className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy"
        >
          <PlusCircle size={16} /> Post a Job
        </Link>
      </div>

      {/* Status filter */}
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

      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</p>}

      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      )}

      {!loading && !error && jobs.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-500">No jobs here yet.</p>
        </div>
      )}

      {!loading && (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-navy">{job.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">{job.jobType} · {job.workMode}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${BADGE[job.status]}`}>
                  {job.status}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                <span className="flex items-center gap-2"><MapPin size={16} className="text-slate-400" /> {job.location}</span>
                <span className="flex items-center gap-2"><Calendar size={16} className="text-slate-400" /> Deadline: {formatDate(job.deadline)}</span>
                <span className="flex items-center gap-2"><Users size={16} className="text-slate-400" /> {job.applicationCount} applications</span>
              </div>

              {job.status === 'pending' && (
                <p className="mt-3 text-xs text-amber-700">Waiting for admin approval. It is not visible to job seekers yet.</p>
              )}
              {job.status === 'rejected' && (
                <p className="mt-3 text-xs text-red-600">This job was rejected. Edit it and it will be sent for review again.</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                                <Link
                  to={`/recruiter/jobs/${job._id}/applicants`}
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-primary/10"
                >
                  <Users size={16} /> Applicants ({job.applicationCount})
                </Link>
                {job.status !== 'closed' && (
                  <Link
                    to={`/recruiter/jobs/${job._id}/edit`}
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-primary/10"
                  >
                    <Pencil size={16} /> Edit
                  </Link>
                )}
                {job.status !== 'closed' && (
                  <button
                    onClick={() => closeJob(job)}
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                  >
                    <Lock size={16} /> Close
                  </button>
                )}
                <button
                  onClick={() => deleteJob(job)}
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}