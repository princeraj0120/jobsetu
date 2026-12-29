import { Link } from 'react-router-dom'
import SearchBar from './SearchBar'

const popularSearches = [
  { label: 'React Developer', to: '/jobs?keyword=React%20Developer' },
  { label: 'Data Analyst', to: '/jobs?keyword=Data%20Analyst' },
  { label: 'Digital Marketing', to: '/jobs?keyword=Digital%20Marketing' },
  { label: 'Work From Home', to: '/jobs?workMode=Remote' },
]

export default function Hero({ stats = [] }) {
  return (
    <section className="bg-navy">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
        <p className="mb-4 inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-medium tracking-wide text-accent">
          INDIA'S GROWING JOB PLATFORM
        </p>

        <h1 className="mx-auto max-w-3xl text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
          Find Your Dream Job. <span className="text-accent">Build Your Future.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base text-slate-300 sm:text-lg">
          Connect with top companies and discover opportunities that match your
          skills, experience, and career goals.
        </p>

        <div className="mt-10">
          <SearchBar />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-slate-400">Popular:</span>
          {popularSearches.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="rounded-full border border-white/20 px-3 py-1 text-slate-200 transition hover:border-accent hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {stats.length > 0 && (
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-3 gap-4 border-t border-white/10 pt-8">
            {stats.map((item) => (
              <div key={item.label}>
                <p className="text-xl font-bold text-white sm:text-3xl">{item.value}</p>
                <p className="mt-1 text-xs text-slate-400 sm:text-sm">{item.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}