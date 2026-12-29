import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { MapPin, Calendar } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'
import { formatDate } from '../../utils/jobFormat'

const BADGE = {
  Applied: 'bg-blue-100 text-blue-700',
  'Under Review': 'bg-amber-100 text-amber-700',
  Shortlisted: 'bg-cyan-100 text-cyan-700',
  'Interview Scheduled': 'bg-purple-100 text-purple-700',
  Rejected: 'bg-red-100 text-red-700',
  Selected: 'bg-green-100 text-green-700',
  Withdrawn: 'bg-slate-200 text-slate-600',
}

const CAN_WITHDRAW = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled']

export default function MyApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/seeker/applications')
      .then((res) => setApplications(res.data.applications))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  const withdraw = async (app) => {
    if (!window.confirm(`Withdraw your application for "${app.job.title}"?`)) return
    try {
      const res = await api.put(`/seeker/applications/${app._id}/withdraw`)
      const updated = res.data.application
      setApplications((list) =>
        list.map((a) =>
          a._id === app._id ? { ...a, status: updated.status, statusHistory: updated.statusHistory } : a
        )
      )
      toast.success(res.data.message)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">My Applications</h1>

      {loading && (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      )}

      {!loading && applications.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-500">You have not applied to any job yet.</p>
          <Link to="/jobs" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-navy">
            Find Jobs
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {applications.map((app) => (
          <div key={app._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                {app.job.status === 'active' ? (
                  <Link to={`/jobs/${app.job._id}`} className="font-semibold text-navy hover:text-primary">
                    {app.job.title}
                  </Link>
                ) : (
                  <p className="font-semibold text-navy">{app.job.title}</p>
                )}
                <p className="text-sm text-slate-500">{app.job.company?.name}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE[app.status]}`}>{app.status}</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              <span className="flex items-center gap-2"><MapPin size={16} className="text-slate-400" /> {app.job.location}</span>
              <span className="flex items-center gap-2"><Calendar size={16} className="text-slate-400" /> Applied on {formatDate(app.createdAt)}</span>
            </div>

            {/* Interview details appear here once the recruiter schedules one (Part 3) */}
            {app.status === 'Interview Scheduled' && app.interview?.date && (
              <div className="mt-3 rounded-lg bg-purple-50 p-3 text-sm text-purple-800">
                Interview on {formatDate(app.interview.date)} ({app.interview.mode})
                {app.interview.link && <> · <a href={app.interview.link} target="_blank" rel="noopener noreferrer" className="underline">Link</a></>}
                {app.interview.notes && <p className="mt-1">{app.interview.notes}</p>}
              </div>
            )}

            <p className="mt-3 text-xs text-slate-500">
              {app.statusHistory.map((h) => `${h.status} (${formatDate(h.changedAt)})`).join('  →  ')}
            </p>

            {CAN_WITHDRAW.includes(app.status) && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <button
                  onClick={() => withdraw(app)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Withdraw application
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}