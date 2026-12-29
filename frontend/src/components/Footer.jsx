import { Link } from 'react-router-dom'
import { Briefcase, Mail, MapPin } from 'lucide-react'

const columns = [
  {
    title: 'For Job Seekers',
    links: [
      { label: 'Find Jobs', to: '/jobs' },
      { label: 'Jobs for Freshers', to: '/jobs?experience=0' },
      { label: 'Work From Home Jobs', to: '/jobs?mode=Remote' },
      { label: 'Create Profile', to: '/register' },
    ],
  },
  {
    title: 'For Employers',
    links: [
      { label: 'Post a Job', to: '/register' },
      { label: 'Browse Companies', to: '/companies' },
      { label: 'Recruiter Login', to: '/login' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Career Advice', to: '/career-advice' },
      { label: 'About JobSetu', to: '/about' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Privacy Policy', to: '/privacy' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-navy text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white">
                <Briefcase size={20} />
              </span>
              <span className="text-xl font-bold text-white">
                Job<span className="text-accent">Setu</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              JobSetu connects job seekers with recruiters and companies across India. Search
              jobs, build your profile and track every application in one place.
            </p>
            <div className="mt-4 space-y-2 text-sm">
              <p className="flex items-center gap-2">
                <Mail size={16} className="text-accent" /> support@jobsetu.example
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={16} className="text-accent" /> Indore, Madhya Pradesh, India
              </p>
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="font-semibold text-white">{col.title}</h3>
              <ul className="mt-4 space-y-3 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="transition hover:text-accent">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} JobSetu. All rights reserved.
        </div>
      </div>
    </footer>
  )
}