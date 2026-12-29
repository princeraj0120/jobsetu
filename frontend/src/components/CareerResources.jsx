import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen } from 'lucide-react'

export default function CareerResources({ resources }) {
  return (
    <section className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">Career Resources</h2>
            <p className="mt-1 text-slate-500">Tips and guides to help you land the right job</p>
          </div>
          <Link
            to="/career-advice"
            className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline sm:flex"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {resources.map((item) => (
            <Link
              key={item.id}
              to="/career-advice"
              className="group rounded-xl border border-slate-200 bg-surface p-6 transition duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-cyan-700">
                <BookOpen size={20} />
              </span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-primary">
                {item.category}
              </p>
              <h3 className="mt-2 font-semibold text-navy transition group-hover:text-primary">
                {item.title}
              </h3>
              <p className="mt-3 text-sm text-slate-500">{item.readTime}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}