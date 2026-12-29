import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { Briefcase, CheckCircle2, Clock, Lock, Users, AlertTriangle } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'
import SectionCard from '../../components/SectionCard'

export default function RecruiterOverview() {
  const { data } = useOutletContext()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/recruiter/stats')
      .then((res) => setStats(res.data.stats))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  const cards = stats
    ? [
        { label: 'Total jobs', value: stats.totalJobs, icon: Briefcase, to: '/recruiter/jobs' },
        { label: 'Active', value: stats.active, icon: CheckCircle2, to: '/recruiter/jobs' },
        { label: 'Pending approval', value: stats.pending, icon: Clock, to: '/recruiter/jobs' },
        { label: 'Closed', value: stats.closed, icon: Lock, to: '/recruiter/jobs' },
        { label: 'Total applications', value: stats.totalApplications, icon: Users, to: '/recruiter/jobs' },
      ]
    : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Recruiter Dashboard</h1>
        <p className="mt-1 text-slate-500">Manage your company and job postings.</p>
      </div>

      {!data.company && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <AlertTriangle className="mt-0.5 shrink-0 text-amber-600" size={20} />
            <p className="text-sm text-amber-800">
              Create your company profile first. You cannot post jobs until it exists.
            </p>
          </div>
          <Link
            to="/recruiter/company"
            className="shrink-0 rounded-lg bg-amber-600 px-5 py-2 text-center text-sm font-semibold text-white hover:bg-amber-700"
          >
            Create Company Profile
          </Link>
        </div>
      )}

      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {!stats && !error && Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200" />)}
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <card.icon size={20} />
            </span>
            <p className="mt-3 text-3xl font-bold text-navy">{card.value}</p>
            <p className="text-sm text-slate-500">{card.label}</p>
          </Link>
        ))}
      </div>

      <SectionCard title="How posting works">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-600">
          <li>Create your company profile and upload a logo.</li>
          <li>Post a job. It starts as <strong>Pending</strong>.</li>
          <li>After an admin approves it, it becomes <strong>Active</strong> and job seekers can see it.</li>
          <li>Close the job when the vacancy is filled.</li>
        </ol>
      </SectionCard>
    </div>
  )
}