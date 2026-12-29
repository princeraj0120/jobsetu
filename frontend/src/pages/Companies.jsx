import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Search } from 'lucide-react'
import api, { getErrorMessage } from '../services/api'

export default function Companies() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    setLoading(true)
    api
      .get('/jobs/companies', { params: search ? { search } : {} })
      .then((res) => setCompanies(res.data.companies))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [search])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-navy">Companies Hiring Now</h1>
      <p className="mt-2 text-slate-500">Browse companies with active job openings on JobSetu.</p>

      <div className="mt-6 flex max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <Search size={20} className="text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search companies"
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>

      {loading && <div className="mt-8 h-40 animate-pulse rounded-xl bg-slate-200" />}
      {error && <p className="mt-8 rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</p>}

      {!loading && !error && companies.length === 0 && (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          No companies with active jobs right now. Post and approve a job to see it here.
        </div>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((c) => (
          <Link
            key={c._id}
            to={`/jobs?keyword=${encodeURIComponent(c.name)}`}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              {c.logo ? (
                <img src={c.logo} alt="" className="h-12 w-12 rounded-lg border border-slate-200 object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-navy text-lg font-bold text-white">
                  {c.name.charAt(0)}
                </div>
              )}
              <div>
                <h2 className="font-semibold text-navy">{c.name}</h2>
                {c.industry && <p className="text-xs text-slate-500">{c.industry}</p>}
              </div>
            </div>
            {c.description && <p className="mt-3 line-clamp-2 text-sm text-slate-600">{c.description}</p>}
            <div className="mt-3 flex items-center justify-between text-sm">
              {c.location && (
                <span className="flex items-center gap-1 text-slate-500">
                  <MapPin size={14} /> {c.location}
                </span>
              )}
              <span className="font-medium text-primary">
                {c.openJobs} open {c.openJobs === 1 ? 'job' : 'jobs'}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
