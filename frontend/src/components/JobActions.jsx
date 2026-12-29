import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Bookmark, Share2 } from 'lucide-react'
import api, { getErrorMessage } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function JobActions({ job, onShare }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [status, setStatus] = useState({ applied: false, applicationStatus: null, saved: false })
  const [showApply, setShowApply] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [busy, setBusy] = useState(false)

  const isSeeker = user?.role === 'jobseeker'
  const canAct = !user || isSeeker // recruiters and admins cannot apply

  // If a job seeker is logged in, ask the backend whether they applied or saved this job
  useEffect(() => {
    if (!isSeeker) return
    api
      .get(`/seeker/jobs/${job._id}/status`)
      .then((res) => setStatus(res.data))
      .catch(() => {})
  }, [job._id, isSeeker])

  // Not logged in: go to login, then come back to this job
  const requireLogin = () => {
    toast('Please log in to continue')
    navigate('/login', { state: { from: location } })
  }

  const submitApplication = async () => {
    setBusy(true)
    try {
      const res = await api.post(`/seeker/jobs/${job._id}/apply`, { coverLetter })
      toast.success(res.data.message)
      setStatus({ ...status, applied: true, applicationStatus: 'Applied' })
      setShowApply(false)
      setCoverLetter('')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  const toggleSave = async () => {
    if (!user) return requireLogin()
    try {
      if (status.saved) {
        await api.delete(`/seeker/jobs/${job._id}/save`)
        toast.success('Removed from saved jobs')
      } else {
        await api.post(`/seeker/jobs/${job._id}/save`)
        toast.success('Job saved')
      }
      setStatus({ ...status, saved: !status.saved })
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {canAct && status.applied && (
          <Link
            to="/dashboard/applications"
            className="rounded-lg bg-green-100 px-6 py-2.5 text-sm font-semibold text-green-700"
          >
            Applied · {status.applicationStatus}
          </Link>
        )}

        {canAct && !status.applied && (
          <button
            disabled={job.isExpired}
            onClick={() => (user ? setShowApply(true) : requireLogin())}
            className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy disabled:opacity-50"
          >
            {job.isExpired ? 'Deadline passed' : 'Apply Now'}
          </button>
        )}

        {canAct && (
          <button
            onClick={toggleSave}
            className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            <Bookmark size={16} className={status.saved ? 'fill-primary text-primary' : ''} />
            {status.saved ? 'Saved' : 'Save Job'}
          </button>
        )}

        <button
          onClick={onShare}
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
        >
          <Share2 size={16} /> Share
        </button>
      </div>

      {/* Apply pop-up */}
      {showApply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-navy">Apply for {job.title}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your saved resume will be sent with this application.
            </p>

            <label className="mt-4 block">
              <span className="mb-1 block text-sm font-medium text-ink">Cover letter (optional)</span>
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={5}
                maxLength={2000}
                placeholder="Tell the recruiter why you are a good fit"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setShowApply(false)}
                className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={submitApplication}
                disabled={busy}
                className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-navy disabled:opacity-60"
              >
                {busy ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}