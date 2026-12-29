import { useAuth } from '../context/AuthContext'

export default function DashboardPlaceholder({ title }) {
  const { user } = useAuth()
  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <h1 className="text-3xl font-bold text-navy">{title}</h1>
      <p className="mt-2 text-slate-600">
        Logged in as <strong>{user.name}</strong> ({user.email}), role: <strong>{user.role}</strong>
      </p>
      <p className="mt-4 text-slate-500">The real dashboard is built in a later phase.</p>
    </div>
  )
}