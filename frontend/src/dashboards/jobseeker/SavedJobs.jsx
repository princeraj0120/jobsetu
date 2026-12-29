import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api, { getErrorMessage } from '../../services/api'
import JobCard from '../../components/JobCard'

export default function SavedJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/seeker/saved')
      .then((res) => setJobs(res.data.jobs))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  const remove = async (id) => {
    try {
      await api.delete(`/seeker/jobs/${id}/save`)
      setJobs((list) => list.filter((j) => j._id !== id))
      toast.success('Removed from saved jobs')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Saved Jobs</h1>

      {loading && <div className="h-40 animate-pulse rounded-xl bg-slate-200" />}

      {!loading && jobs.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-500">You have not saved any job yet.</p>
          <Link to="/jobs" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-navy">
            Find Jobs
          </Link>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {jobs.map((job) => (
          <div key={job._id}>
            <JobCard job={job} />
            <button
              onClick={() => remove(job._id)}
              className="mt-2 text-sm font-medium text-red-600 hover:underline"
            >
              Remove from saved
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}