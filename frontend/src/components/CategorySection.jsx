import { Link } from 'react-router-dom'
import { Code, Megaphone, Palette, Landmark, HeartPulse, GraduationCap, Headset, Users } from 'lucide-react'
import { INDUSTRIES } from '../utils/constants'

const icons = {
  'IT & Software': Code,
  Marketing: Megaphone,
  Design: Palette,
  'Finance & Banking': Landmark,
  Healthcare: HeartPulse,
  Education: GraduationCap,
  'Customer Support': Headset,
  'Human Resources': Users,
}

export default function CategorySection({ counts = {} }) {
  return (
    <section className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">Popular Job Categories</h2>
          <p className="mt-1 text-slate-500">Browse opportunities by the field you work in</p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {INDUSTRIES.filter((name) => icons[name]).map((name) => {
            const Icon = icons[name]
            const count = counts[name] || 0
            return (
              <Link
                key={name}
                to={`/jobs?industry=${encodeURIComponent(name)}`}
                className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-surface p-6 text-center transition duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon size={24} />
                </span>
                <span className="text-sm font-medium text-navy">{name}</span>
                <span className="text-xs text-slate-500">
                  {count} open {count === 1 ? 'job' : 'jobs'}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}