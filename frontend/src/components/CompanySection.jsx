import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'

export default function CompanySection({ companies }) {
  if (!companies || companies.length === 0) return null

  return (
    <section className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">Top Hiring Companies</h2>
          <p className="mt-1 text-slate-500">Companies with the most open jobs right now</p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {companies.map((company) => (
            <Link
              key={company._id}
              to={`/jobs?keyword=${encodeURIComponent(company.name)}`}
              className="flex flex-col items-center rounded-xl border border-slate-200 bg-surface p-5 text-center transition duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-md"
            >
              {company.logo ? (
                <img src={company.logo} alt="" className="h-14 w-14 rounded-xl border border-slate-200 object-cover" />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-navy text-xl font-bold text-white">
                  {company.name.charAt(0)}
                </div>
              )}
              <h3 className="mt-3 text-sm font-semibold text-navy">{company.name}</h3>
              {company.industry && <p className="mt-1 text-xs text-slate-500">{company.industry}</p>}
              {company.location && (
                <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                  <MapPin size={12} /> {company.location}
                </p>
              )}
              <p className="mt-2 text-xs font-medium text-primary">
                {company.openJobs} open {company.openJobs === 1 ? 'job' : 'jobs'}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}