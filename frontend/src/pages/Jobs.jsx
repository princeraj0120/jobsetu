import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { MapPin, Briefcase, IndianRupee, Clock, Calendar, Users, Share2, Bookmark, Globe, Building2, Layers } from 'lucide-react'
import api, { getErrorMessage } from '../services/api'
import SectionCard from '../components/SectionCard'
import { formatSalary, formatExperience, formatDate, timeAgo } from '../utils/jobFormat'

export default function JobDetails() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError('')
    api
      .get(`/jobs/${id}`)
      .then((res) => !ignore && setJob(res.data.job))
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false))
    window.scrollTo(0, 0)
    return () => {
      ignore = true
    }
  }, [id])

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: job.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        toast.success('Job link copied')
      }
    } catch {
      // the person closed the share window, nothing to do
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <div className="h-40 animate-pulse rounded-xl bg-slate-200" />
        <div className="h-72 animate-pulse rounded-xl bg-slate-200" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-navy">Job not available</h1>
        <p className="mt-2 text-slate-600">{error}</p>
        <Link to="/jobs" className="mt-6 inline-block rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy">
          Browse all jobs
        </Link>
      </div>
    )
  }

  const company = job.company || {}
  const overview = [
    { icon: IndianRupee, label: 'Salary', value: formatSalary(job.salaryMin, job.salaryMax) },
    { icon: MapPin, label: 'Location', value: job.location },
    { icon: Briefcase, label: 'Experience', value: formatExperience(job.experienceMin, job.experienceMax) },
    { icon: Layers, label: 'Job type', value: job.jobType },
    { icon: Building2, label: 'Work mode', value: job.workMode },
    { icon: Users, label: 'Openings', value: job.openings },
    { icon: Calendar, label: 'Apply before', value: formatDate(job.deadline) },
    { icon: Clock, label: 'Posted', value: timeAgo(job.createdAt) },
  ]

  const list = (items) => (
    <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-4">
            {company.logo?.url ? (
              <img src={company.logo.url} alt="" className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 object-cover" />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-navy text-2xl font-bold text-white">
                {company.name?.charAt(0)}
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold text-navy sm:text-2xl">{job.title}</h1>
              <p className="text-slate-600">{company.name}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full bg-navy/5 px-3 py-1 text-xs font-medium text-navy">{job.jobType}</span>
                <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-cyan-700">{job.workMode}</span>
                {job.isExpired && <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">Deadline passed</span>}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              disabled
              title="Applying is added in the next part"
              className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white opacity-50"
            >
              Apply Now
            </button>
            <button
              disabled
              title="Saving jobs is added in the next part"
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 opacity-50"
            >
              <Bookmark size={16} /> Save Job
            </button>
            <button
              onClick={share}
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <Share2 size={16} /> Share
            </button>
          </div>
        </div>
        <p className="mt-4 text-xs text-slate-400">Apply Now and Save Job turn on in the next part of this phase.</p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-6 lg:col-span-2">
          <SectionCard title="Job description">
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{job.description}</p>
          </SectionCard>

          {job.responsibilities?.length > 0 && (
            <SectionCard title="Responsibilities">{list(job.responsibilities)}</SectionCard>
          )}

          {job.qualifications?.length > 0 && (
            <SectionCard title="Qualifications">{list(job.qualifications)}</SectionCard>
          )}

          {job.skills?.length > 0 && (
            <SectionCard title="Required skills">
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <Link
                    key={skill}
                    to={`/jobs?keyword=${encodeURIComponent(skill)}`}
                    className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary hover:bg-primary/20"
                  >
                    {skill}
                  </Link>
                ))}
              </div>
            </SectionCard>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <SectionCard title="Job overview">
            <ul className="space-y-4">
              {overview.map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <item.icon size={18} className="mt-0.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs text-slate-500">{item.label}</p>
                    <p className="text-sm font-medium text-navy">{item.value}</p>
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title={`About ${company.name || 'the company'}`}>
            {company.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{company.description}</p>
            ) : (
              <p className="text-sm text-slate-400">The company has not added a description yet.</p>
            )}
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              {company.industry && <p>Industry: {company.industry}</p>}
              {company.size && <p>Company size: {company.size} employees</p>}
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-medium text-primary hover:underline">
                  <Globe size={16} /> Visit website
                </a>
              )}
            </div>
          </SectionCard>
        </aside>
      </div>
    </div>
  )
}