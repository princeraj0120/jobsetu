import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Briefcase, Menu, X, LayoutDashboard, LogOut } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { roleHome } from '../utils/roleHome'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Find Jobs', to: '/jobs' },
  { label: 'Companies', to: '/companies' },
  { label: 'Career Advice', to: '/career-advice' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-ink'}`

  const handleLogout = () => {
    logout()
    setOpen(false)
    toast.success('Logged out')
    navigate('/')
  }

  // Recruiters go to their dashboard; everyone else is asked to register
    const postJobLink = user?.role === 'recruiter' ? '/recruiter/jobs/new' : '/register'
  const showPostJob = !user || user.role === 'recruiter'

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white">
            <Briefcase size={20} />
          </span>
          <span className="text-xl font-bold text-navy">
            Job<span className="text-primary">Setu</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop buttons */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to={roleHome(user.role)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-navy transition hover:bg-slate-100"
              >
                <LayoutDashboard size={16} /> {user.name.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              >
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-navy transition hover:bg-slate-100">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary transition hover:bg-primary hover:text-white"
              >
                Register
              </Link>
            </>
          )}
          {showPostJob && (
            <Link to={postJobLink} className="rounded-lg bg-navy px-4 py-2 text-sm font-medium text-white transition hover:bg-primary">
              Post a Job
            </Link>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-navy hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass} onClick={() => setOpen(false)}>
                {item.label}
              </NavLink>
            ))}
            <hr className="border-slate-200" />
            {user ? (
              <>
                <Link to={roleHome(user.role)} onClick={() => setOpen(false)} className="text-sm font-medium text-navy">
                  My Dashboard
                </Link>
                <button onClick={handleLogout} className="text-left text-sm font-medium text-red-600">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-medium text-navy">
                  Login
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="text-sm font-medium text-primary">
                  Register
                </Link>
              </>
            )}
            {showPostJob && (
              <Link
                to={postJobLink}
                onClick={() => setOpen(false)}
                className="rounded-lg bg-navy px-4 py-2 text-center text-sm font-medium text-white"
              >
                Post a Job
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}