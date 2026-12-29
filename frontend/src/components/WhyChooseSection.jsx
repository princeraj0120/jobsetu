import { ShieldCheck, Target, FileText, Zap } from 'lucide-react'

const reasons = [
  {
    icon: ShieldCheck,
    title: 'Verified Employers',
    text: 'Every job posting is reviewed so you can apply with confidence.',
  },
  {
    icon: Target,
    title: 'Smart Job Matching',
    text: 'Get recommendations based on your skills, experience and preferences.',
  },
  {
    icon: FileText,
    title: 'One Profile, Many Jobs',
    text: 'Upload your resume once and apply to jobs in a single click.',
  },
  {
    icon: Zap,
    title: 'Track Every Application',
    text: 'See whether you are shortlisted or called for an interview, in real time.',
  },
]

export default function WhyChooseSection() {
  return (
    <section className="bg-surface py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">Why Choose JobSetu?</h2>
          <p className="mt-1 text-slate-500">Everything you need to move your career forward</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <item.icon size={24} />
              </span>
              <h3 className="mt-4 font-semibold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}