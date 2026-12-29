import { Link } from 'react-router-dom'
import { MapPin, Briefcase, IndianRupee, Clock } from 'lucide-react'
import { formatSalary, formatExperience, timeAgo } from '../utils/jobFormat'

export default function JobCard({ job }) {
  const company = job.company || {}

  return (
    <div className="group relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-center gap-3">
        {company.logo?.url ? (
          <img src={company.logo.url} alt="" className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover" />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-lg font-bold text-primary">
            {company.name?.charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          {/* after:absolute after:inset-0 makes the whole card clickable */}
          <Link
            to={`/jobs/${job._id}`}
            className="block truncate font-semibold text-navy transition after:absolute after:inset-0 group-hover:text-primary"
          >
            {job.title}
          </Link>
          <p className="truncate text-sm text-slate-500">{company.name}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-600">
        <span className="flex items-center gap-2">
          <MapPin size={16} className="shrink-0 text-slate-400" />
          <span className="truncate">{job.location}</span>
        </span>
        <span className="flex items-center gap-2">
          <Briefcase size={16} className="shrink-0 text-slate-400" />
          {formatExperience(job.experienceMin, job.experienceMax)}
        </span>
        <span className="flex items-center gap-2">
          <IndianRupee size={16} className="shrink-0 text-slate-400" />
          {formatSalary(job.salaryMin, job.salaryMax)}
        </span>
        <span className="flex items-center gap-2">
          <Clock size={16} className="shrink-0 text-slate-400" />
          {timeAgo(job.createdAt)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-navy/5 px-3 py-1 text-xs font-medium text-navy">{job.jobType}</span>
        <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-cyan-700">{job.workMode}</span>
        {(job.skills || []).slice(0, 3).map((skill) => (
          <span key={skill} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
            {skill}
          </span>
        ))}
      </div>
    </div>
  )
}