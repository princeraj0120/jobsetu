import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  User,
  FileText,
  Sparkles,
  GraduationCap,
  ClipboardList,
  Bookmark,
} from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'

const menu = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My Applications', to: '/dashboard/applications', icon: ClipboardList },
  { label: 'Saved Jobs', to: '/dashboard/saved', icon: Bookmark },
  { label: 'Personal Info', to: '/dashboard/profile', icon: User },
  { label: 'Resume & Photo', to: '/dashboard/documents', icon: FileText },
  { label: 'Skills', to: '/dashboard/skills', icon: Sparkles },
  { label: 'Education & Experience', to: '/dashboard/career', icon: GraduationCap },
]

export default function JobSeekerLayout() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/profile')
      .then((res) => setProfile(res.data.profile))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  const linkClass = ({ isActive }) =>
    `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
    }`

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar (a horizontal scrolling bar on phones) */}
        <aside className="lg:w-64 lg:shrink-0">
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            {profile && (
              <div className="mb-3 hidden items-center gap-3 border-b border-slate-100 p-2 pb-4 lg:flex">
                {profile.profilePhoto?.url ? (
                  <img src={profile.profilePhoto.url} alt="Profile" className="h-12 w-12 rounded-full object-cover" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                    {profile.user?.name?.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold text-navy">{profile.user?.name}</p>
                  <p className="truncate text-xs text-slate-500">{profile.headline || 'Add a headline'}</p>
                </div>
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

        {/* Page content */}
        <div className="min-w-0 flex-1">
          {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</p>}
          {!error && !profile && (
            <div className="space-y-4">
              <div className="h-32 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
            </div>
          )}
          {profile && <Outlet context={{ profile, setProfile }} />}
        </div>
      </div>
    </div>
  )
}