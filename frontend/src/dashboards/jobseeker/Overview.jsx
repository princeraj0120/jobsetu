import { Link, useOutletContext } from 'react-router-dom'
import { CheckCircle2, Circle } from 'lucide-react'
import SectionCard from '../../components/SectionCard'
import ActivitySection from './ActivitySection'

export default function Overview() {
  const { profile } = useOutletContext()
  const prefs = profile.careerPreferences || {}

  // Same points as the backend calculation
  const items = [
    { label: 'Add phone number', points: 10, done: !!profile.phone, to: '/dashboard/profile' },
    { label: 'Add a profile headline', points: 10, done: !!profile.headline, to: '/dashboard/profile' },
    { label: 'Write a summary (30+ characters)', points: 10, done: (profile.summary || '').length >= 30, to: '/dashboard/profile' },
    { label: 'Add current location', points: 5, done: !!profile.currentLocation, to: '/dashboard/profile' },
    { label: 'Upload a profile photo', points: 10, done: !!profile.profilePhoto?.url, to: '/dashboard/documents' },
    { label: 'Upload your resume', points: 20, done: !!profile.resume?.url, to: '/dashboard/documents' },
    { label: 'Add at least 3 skills', points: 10, done: (profile.skills || []).length >= 3, to: '/dashboard/skills' },
    { label: 'Add your education', points: 10, done: (profile.education || []).length > 0, to: '/dashboard/career' },
    {
      label: 'Add experience (or mark yourself a fresher)',
      points: 5,
      done: (profile.experience || []).length > 0 || profile.isFresher,
      to: '/dashboard/career',
    },
    {
      label: 'Set career preferences',
      points: 5,
      done: !!(prefs.jobTypes?.length || prefs.workModes?.length || prefs.preferredLocations?.length),
      to: '/dashboard/profile',
    },
    { label: 'Add expected salary', points: 5, done: !!(profile.expectedSalary?.min || profile.expectedSalary?.max), to: '/dashboard/profile' },
  ]

  const percent = profile.profileCompletion
  const barColor = percent >= 80 ? 'bg-green-500' : percent >= 50 ? 'bg-primary' : 'bg-amber-500'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Welcome, {profile.user?.name?.split(' ')[0]}</h1>
        <p className="mt-1 text-slate-500">A complete profile gets noticed by more recruiters.</p>
      </div>

      <SectionCard title="Profile completion">
        <div className="flex items-center gap-4">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
            <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${percent}%` }} />
          </div>
          <span className="text-lg font-bold text-navy">{percent}%</span>
        </div>

        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                className={`flex items-center gap-3 rounded-lg border p-3 text-sm transition ${
                  item.done
                    ? 'border-green-200 bg-green-50 text-green-800'
                    : 'border-slate-200 text-slate-700 hover:border-primary hover:bg-slate-50'
                }`}
              >
                {item.done ? <CheckCircle2 size={18} className="shrink-0" /> : <Circle size={18} className="shrink-0 text-slate-400" />}
                <span className="flex-1">{item.label}</span>
                <span className="text-xs text-slate-500">+{item.points}%</span>
              </Link>
            </li>
          ))}
        </ul>
      </SectionCard>

      <ActivitySection />
    </div>
  )
}