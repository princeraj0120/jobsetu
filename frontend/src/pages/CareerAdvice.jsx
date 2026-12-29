import { BookOpen } from 'lucide-react'
import { careerResources } from '../utils/sampleData'

export default function CareerAdvice() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-navy">Career Advice</h1>
      <p className="mt-2 text-slate-500">Tips and guides to help you land the right job.</p>

      <div className="mt-8 space-y-5">
        {careerResources.map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-cyan-700">
              <BookOpen size={20} />
            </span>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-primary">{item.category}</p>
            <h2 className="mt-1 text-xl font-semibold text-navy">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-500">{item.readTime}</p>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-slate-400">More articles coming soon.</p>
    </div>
  )
}
