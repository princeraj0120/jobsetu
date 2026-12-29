import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, Briefcase } from 'lucide-react'

const experienceOptions = [
  { label: 'Experience', value: '' },
  { label: 'Fresher (0 years)', value: '0' },
  { label: '1-2 years', value: '1-2' },
  { label: '3-5 years', value: '3-5' },
  { label: '6-10 years', value: '6-10' },
  { label: '10+ years', value: '10+' },
]

export default function SearchBar() {
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')
  const [experience, setExperience] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    // Build the URL like: /jobs?keyword=react&location=Indore&experience=1-2
    const params = new URLSearchParams()
    if (keyword.trim()) params.set('keyword', keyword.trim())
    if (location.trim()) params.set('location', location.trim())
    if (experience) params.set('experience', experience)

    navigate(`/jobs?${params.toString()}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-4xl rounded-2xl bg-white p-3 shadow-xl md:flex md:items-center md:gap-2 md:rounded-full md:p-2"
    >
      {/* Job title / skills */}
      <div className="flex flex-1 items-center gap-3 rounded-xl px-4 py-3 md:py-2">
        <Search size={20} className="shrink-0 text-slate-400" />
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Job title, skills or company"
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
        />
      </div>

      <div className="hidden h-8 w-px bg-slate-200 md:block" />

      {/* Location */}
      <div className="flex flex-1 items-center gap-3 rounded-xl px-4 py-3 md:py-2">
        <MapPin size={20} className="shrink-0 text-slate-400" />
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City or location"
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
        />
      </div>

      <div className="hidden h-8 w-px bg-slate-200 md:block" />

      {/* Experience */}
      <div className="flex flex-1 items-center gap-3 rounded-xl px-4 py-3 md:py-2">
        <Briefcase size={20} className="shrink-0 text-slate-400" />
        <select
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          className="w-full bg-transparent text-sm text-ink outline-none"
        >
          {experienceOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Button */}
      <button
        type="submit"
        className="mt-2 w-full rounded-xl bg-primary px-8 py-3 text-sm font-semibold text-white transition hover:bg-navy md:mt-0 md:w-auto md:rounded-full"
      >
        Search Jobs
      </button>
    </form>
  )
}