import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, MapPin, SlidersHorizontal } from 'lucide-react'
import api, { getErrorMessage } from '../services/api'
import JobCard from '../components/JobCard'
import JobCardSkeleton from '../components/JobCardSkeleton'
import {
  INDUSTRIES,
  JOB_TYPES,
  WORK_MODES,
  EXPERIENCE_OPTIONS,
  DATE_OPTIONS,
  SALARY_OPTIONS,
  SORT_OPTIONS,
} from '../utils/constants'

// Every filter lives in the address bar, so results can be shared and the Back button works
const FILTER_KEYS = ['keyword', 'location', 'experience', 'jobType', 'workMode', 'industry', 'datePosted', 'featured', 'sort', 'page']

const selectClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'

function FilterSelect({ label, value, onChange, options, allLabel }) {
  const items = options.map((o) => (typeof o === 'string' ? { label: o, value: o } : o))
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        <option value="">{allLabel}</option>
        {items.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function FindJobs() {
  const [searchParams, setSearchParams] = useSearchParams()
  const get = (name) => searchParams.get(name) || ''

  const [keywordInput, setKeywordInput] = useState(get('keyword'))
  const [locationInput, setLocationInput] = useState(get('location'))
  const [showFilters, setShowFilters] = useState(false)
  const [result, setResult] = useState({ jobs: [], total: 0, page: 1, pages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Keep the two text boxes in step with the address (e.g. after clicking a link on the homepage)
  useEffect(() => {
    setKeywordInput(searchParams.get('keyword') || '')
    setLocationInput(searchParams.get('location') || '')
  }, [searchParams])

  // Load jobs every time the address (filters) changes
  useEffect(() => {
    let ignore = false
    const params = { limit: 10 }
    FILTER_KEYS.forEach((key) => {
      const value = searchParams.get(key)
      if (value) params[key] = value
    })
    const salary = SALARY_OPTIONS.find((o) => o.value === searchParams.get('salary'))
    if (salary) {
      if (salary.min !== '') params.salaryMin = salary.min
      if (salary.max !== '') params.salaryMax = salary.max
    }

    setLoading(true)
    setError('')
    api
      .get('/jobs', { params })
      .then((res) => !ignore && setResult(res.data))
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false))

    return () => {
      ignore = true // ignore old answers if the filters changed again
    }
  }, [searchParams])

  // Changes one filter. Any filter change goes back to page 1.
  const setFilter = (name, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    if (name !== 'page') next.delete('page')
    setSearchParams(next)
    if (name === 'page') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const next = new URLSearchParams(searchParams)
    if (keywordInput.trim()) next.set('keyword', keywordInput.trim())
    else next.delete('keyword')
    if (locationInput.trim()) next.set('location', locationInput.trim())
    else next.delete('location')
    next.delete('page')
    setSearchParams(next)
  }

  const activeFilters = [...FILTER_KEYS.filter((k) => !['sort', 'page'].includes(k)), 'salary'].filter((k) => get(k)).length
  const page = result.page
  const firstPage = Math.max(1, Math.min(page - 2, result.pages - 4))
  const pageNumbers = Array.from({ length: Math.min(5, result.pages) }, (_, i) => firstPage + i)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Search box */}
      <form onSubmit={handleSearch} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:flex-row">
        <div className="flex flex-1 items-center gap-3 px-3">
          <Search size={20} className="shrink-0 text-slate-400" />
          <input
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="Job title, skills or company"
            className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-slate-400"
          />
        </div>
        <div className="flex flex-1 items-center gap-3 border-slate-200 px-3 md:border-l">
          <MapPin size={20} className="shrink-0 text-slate-400" />
          <input
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            placeholder="City or location"
            className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-slate-400"
          />
        </div>
        <button type="submit" className="rounded-lg bg-primary px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-navy">
          Search
        </button>
      </form>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        {/* Filters */}
        <aside className="lg:w-72 lg:shrink-0">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-navy lg:hidden"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal size={16} /> Filters {activeFilters > 0 && `(${activeFilters})`}
            </span>
            <span>{showFilters ? 'Hide' : 'Show'}</span>
          </button>

          <div className={`${showFilters ? 'block' : 'hidden'} mt-3 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:mt-0 lg:block`}>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-navy">Filters</h2>
              {activeFilters > 0 && (
                <button onClick={() => setSearchParams({})} className="text-sm font-medium text-primary hover:underline">
                  Clear all
                </button>
              )}
            </div>

            <FilterSelect label="Experience" value={get('experience')} onChange={(v) => setFilter('experience', v)} options={EXPERIENCE_OPTIONS} allLabel="Any experience" />
            <FilterSelect label="Salary" value={get('salary')} onChange={(v) => setFilter('salary', v)} options={SALARY_OPTIONS} allLabel="Any salary" />
            <FilterSelect label="Job type" value={get('jobType')} onChange={(v) => setFilter('jobType', v)} options={JOB_TYPES} allLabel="All types" />
            <FilterSelect label="Work mode" value={get('workMode')} onChange={(v) => setFilter('workMode', v)} options={WORK_MODES} allLabel="All modes" />
            <FilterSelect label="Industry" value={get('industry')} onChange={(v) => setFilter('industry', v)} options={INDUSTRIES} allLabel="All industries" />
            <FilterSelect label="Date posted" value={get('datePosted')} onChange={(v) => setFilter('datePosted', v)} options={DATE_OPTIONS} allLabel="Any time" />
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {loading ? 'Searching...' : <><strong className="text-navy">{result.total}</strong> {result.total === 1 ? 'job' : 'jobs'} found</>}
            </p>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              Sort by
              <select value={get('sort') || 'newest'} onChange={(e) => setFilter('sort', e.target.value === 'newest' ? '' : e.target.value)} className={`${selectClass} w-auto`}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>

          {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</p>}

          {loading && (
            <div className="grid gap-4">
              {[1, 2, 3, 4].map((i) => <JobCardSkeleton key={i} />)}
            </div>
          )}

          {!loading && !error && result.jobs.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="font-medium text-navy">No jobs match your search</p>
              <p className="mt-1 text-sm text-slate-500">Try fewer filters or a different keyword.</p>
              <button onClick={() => setSearchParams({})} className="mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-navy">
                Clear all filters
              </button>
            </div>
          )}

          {!loading && result.jobs.length > 0 && (
            <div className="grid gap-4">
              {result.jobs.map((job) => <JobCard key={job._id} job={job} />)}
            </div>
          )}

          {/* Pagination */}
          {!loading && result.pages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setFilter('page', String(page - 1))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                Previous
              </button>
              {pageNumbers.map((n) => (
                <button
                  key={n}
                  onClick={() => setFilter('page', String(n))}
                  className={`h-9 w-9 rounded-lg text-sm font-medium ${n === page ? 'bg-primary text-white' : 'border border-slate-300 text-slate-600 hover:bg-slate-100'}`}
                >
                  {n}
                </button>
              ))}
              <button
                disabled={page >= result.pages}
                onClick={() => setFilter('page', String(page + 1))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}