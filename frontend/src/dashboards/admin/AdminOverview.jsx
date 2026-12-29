import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts'
import api, { getErrorMessage } from '../../services/api'
import SectionCard from '../../components/SectionCard'

const STATUS_ORDER = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Rejected', 'Selected', 'Withdrawn']

export default function AdminOverview() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</p>
  if (!data) return <div className="h-64 animate-pulse rounded-xl bg-slate-200" />

  const s = data.stats
  const cards = [
    { label: 'Total users', value: s.totalUsers, to: '/admin/users' },
    { label: 'Job seekers', value: s.jobSeekers, to: '/admin/users' },
    { label: 'Recruiters', value: s.recruiters, to: '/admin/users' },
    { label: 'Companies', value: s.companies },
    { label: 'Total jobs', value: s.totalJobs, to: '/admin/jobs' },
    { label: 'Active jobs', value: s.activeJobs, to: '/admin/jobs' },
    { label: 'Pending approval', value: s.pendingJobs, to: '/admin/jobs' },
    { label: 'Applications', value: s.applications },
    { label: 'Open reports', value: s.openReports, to: '/admin/reports' },
  ]

  const chartData = STATUS_ORDER.map((name) => ({ name, count: data.applicationsByStatus[name] || 0 }))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Admin Overview</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map((card) => {
          const box = (
            <>
              <p className="text-3xl font-bold text-navy">{card.value}</p>
              <p className="text-sm text-slate-500">{card.label}</p>
            </>
          )
          const cls = 'rounded-xl border border-slate-200 bg-white p-5 shadow-sm'
          return card.to ? (
            <Link key={card.label} to={card.to} className={`${cls} transition hover:-translate-y-1 hover:shadow-md`}>
              {box}
            </Link>
          ) : (
            <div key={card.label} className={cls}>{box}</div>
          )
        })}
      </div>

      <SectionCard title="Applications by status" subtitle="Real data from the applications collection">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>
    </div>
  )
}