import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Building2, PlusCircle, Briefcase } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'

const menu = [
  { label: 'Overview', to: '/recruiter', icon: LayoutDashboard, end: true },
  { label: 'Company Profile', to: '/recruiter/company', icon: Building2 },
  { label: 'Post a Job', to: '/recruiter/jobs/new', icon: PlusCircle },
  { label: 'My Jobs', to: '/recruiter/jobs', icon: Briefcase, end: true },
]

export default function RecruiterLayout() {
  // data holds { company, recruiter }. It is shared with every page below.
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/recruiter/company')
      .then((res) => setData({ company: res.data.company, recruiter: res.data.recruiter }))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  const linkClass = ({ isActive }) =>
    `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
    }`

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-64 lg:shrink-0">
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            {data?.company && (
              <div className="mb-3 hidden items-center gap-3 border-b border-slate-100 p-2 pb-4 lg:flex">
                {data.company.logo?.url ? (
                  <img src={data.company.logo.url} alt="Logo" className="h-12 w-12 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-navy text-lg font-bold text-white">
                    {data.company.name.charAt(0)}
                  </div>
                )}
                <p className="min-w-0 truncate font-semibold text-navy">{data.company.name}</p>
              </div>
            )}
            <nav className="flex gap-2 overflow-x-auto lg:flex-col">
              {menu.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                  <item.icon size={18} /> {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</p>}
          {!error && !data && (
            <div className="space-y-4">
              <div className="h-32 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
            </div>
          )}
          {data && <Outlet context={{ data, setData }} />}
        </div>
      </div>
    </div>
  )
}