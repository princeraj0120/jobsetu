import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Briefcase, Users, Flag } from 'lucide-react'

const menu = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Jobs', to: '/admin/jobs', icon: Briefcase },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Reports', to: '/admin/reports', icon: Flag },
]

export default function AdminLayout() {
  const linkClass = ({ isActive }) =>
    `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
    }`

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-64 lg:shrink-0">
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="mb-3 hidden border-b border-slate-100 p-2 pb-4 font-semibold text-navy lg:block">Admin Panel</p>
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
          <Outlet />
        </div>
      </div>
    </div>
  )
}