import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api, { getErrorMessage } from '../../services/api'
import { formatDate } from '../../utils/jobFormat'

const TABS = ['Open', 'Reviewed', 'Dismissed']

export default function AdminReports() {
  const [status, setStatus] = useState('Open')
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    api
      .get('/admin/reports', { params: { status } })
      .then((res) => setReports(res.data.reports))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [status])

  useEffect(() => {
    load()
  }, [load])

  const setReportStatus = async (report, value) => {
    try {
      const res = await api.put(`/admin/reports/${report._id}`, { status: value })
      toast.success(res.data.message)
      load()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  // Rejects the job, then marks the report as reviewed
  const rejectJob = async (report) => {
    if (!window.confirm(`Reject "${report.job.title}"? It will disappear from the website.`)) return
    try {
      await api.put(`/admin/jobs/${report.job._id}/status`, { status: 'rejected' })
      await api.put(`/admin/reports/${report._id}`, { status: 'Reviewed' })
      toast.success('Job rejected and report reviewed')
      load()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Reported Jobs</h1>

      <div className="flex gap-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setStatus(tab)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              status === tab ? 'bg-navy text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading && <div className="h-40 animate-pulse rounded-xl bg-slate-200" />}

      {!loading && reports.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No {status.toLowerCase()} reports.
        </div>
      )}

      <div className="space-y-4">
        {reports.map((r) => (
          <div key={r._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-navy">{r.job.title}</h2>
                <p className="text-sm text-slate-500">{r.job.company?.name} · job status: {r.job.status}</p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">{r.reason}</span>
            </div>

            {r.description && <p className="mt-3 rounded-lg bg-surface p-3 text-sm text-slate-600">{r.description}</p>}

            <p className="mt-3 text-xs text-slate-500">
              Reported by {r.reportedBy.name} ({r.reportedBy.email}) on {formatDate(r.createdAt)}
            </p>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              {r.job.status === 'active' && (
                <Link to={`/jobs/${r.job._id}`} className="rounded-lg px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10">
                  View job
                </Link>
              )}
              {status === 'Open' && (
                <>
                  {r.job.status !== 'rejected' && r.job.status !== 'closed' && (
                    <button onClick={() => rejectJob(r)} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
                      Reject job
                    </button>
                  )}
                  <button onClick={() => setReportStatus(r, 'Reviewed')} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                    Mark reviewed
                  </button>
                  <button onClick={() => setReportStatus(r, 'Dismissed')} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                    Dismiss
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}