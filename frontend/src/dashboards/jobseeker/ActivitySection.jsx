import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import SectionCard from '../../components/SectionCard'
import JobCard from '../../components/JobCard'

export default function ActivitySection() {
  const [summary, setSummary] = useState(null)
  const [recommended, setRecommended] = useState(null)

  useEffect(() => {
    api.get('/seeker/summary').then((res) => setSummary(res.data.summary)).catch(() => {})
    api.get('/seeker/recommended').then((res) => setRecommended(res.data)).catch(() => {})
  }, [])

  const cards = summary
    ? [
        { label: 'Applied jobs', value: summary.applied, to: '/dashboard/applications' },
        { label: 'Shortlisted', value: summary.shortlisted, to: '/dashboard/applications' },
        { label: 'Interviews', value: summary.interviews, to: '/dashboard/applications' },
        { label: 'Saved jobs', value: summary.saved, to: '/dashboard/saved' },
      ]
    : []

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <p className="text-3xl font-bold text-navy">{card.value}</p>
            <p className="text-sm text-slate-500">{card.label}</p>
          </Link>
        ))}
      </div>

      <SectionCard title="Recommended for you" subtitle="Jobs that match the skills in your profile">
        {!recommended && <div className="h-24 animate-pulse rounded-lg bg-slate-200" />}

        {recommended && !recommended.hasSkills && (
          <p className="text-sm text-slate-500">
            Add your skills to get recommendations.{' '}
            <Link to="/dashboard/skills" className="font-medium text-primary hover:underline">Add skills</Link>
          </p>
        )}

        {recommended?.hasSkills && recommended.jobs.length === 0 && (
          <p className="text-sm text-slate-500">No matching jobs right now. Check again later.</p>
        )}

        {recommended?.jobs.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {recommended.jobs.map((job) => <JobCard key={job._id} job={job} />)}
          </div>
        )}
      </SectionCard>
    </>
  )
}