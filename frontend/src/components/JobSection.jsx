import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import JobCard from './JobCard'
import JobCardSkeleton from './JobCardSkeleton'

export default function JobSection({ title, subtitle, jobs, loading, viewAllLink, bg = 'bg-surface' }) {
  if (!loading && jobs.length === 0) return null

  return (
    <section className={`${bg} py-14`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">{title}</h2>
            <p className="mt-1 text-slate-500">{subtitle}</p>
          </div>
          <Link
            to={viewAllLink}
            className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline sm:flex"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <JobCardSkeleton key={i} />)
            : jobs.map((job) => <JobCard key={job._id} job={job} />)}
        </div>

        <Link
          to={viewAllLink}
          className="mt-6 flex items-center justify-center gap-1 text-sm font-medium text-primary sm:hidden"
        >
          View all jobs <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}