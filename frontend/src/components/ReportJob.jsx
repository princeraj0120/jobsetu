import { useState } from 'react'
import toast from 'react-hot-toast'
import { Flag } from 'lucide-react'
import api, { getErrorMessage } from '../services/api'
import { useAuth } from '../context/AuthContext'

const REASONS = ['Fake job', 'Misleading information', 'Asking for money', 'Spam', 'Other']

export default function ReportJob({ jobId }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState(REASONS[0])
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)

  // Only logged-in job seekers can report
  if (user?.role !== 'jobseeker') return null

  const submit = async () => {
    setBusy(true)
    try {
      const res = await api.post(`/seeker/jobs/${jobId}/report`, { reason, description })
      toast.success(res.data.message)
      setOpen(false)
      setDescription('')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-600"
      >
        <Flag size={16} /> Report this job
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-navy">Report this job</h2>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink">Reason</span>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
              >
                {REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink">Details (optional)</span>
              <textarea
                rows={3}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </label>

            <div className="flex justify-end gap-3">
              <button onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                Cancel
              </button>
              <button onClick={submit} disabled={busy} className="rounded-lg bg-red-600 px-6 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                {busy ? 'Sending...' : 'Submit report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}