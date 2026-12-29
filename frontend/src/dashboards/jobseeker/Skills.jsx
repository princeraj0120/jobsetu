import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import { X } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'
import SectionCard from '../../components/SectionCard'

export default function Skills() {
  const { profile, setProfile } = useOutletContext()
  const [skills, setSkills] = useState(profile.skills || [])
  const [input, setInput] = useState('')
  const [saving, setSaving] = useState(false)

  const addSkill = () => {
    const skill = input.trim()
    if (!skill) return
    if (skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      toast.error('You already added this skill')
      return
    }
    if (skills.length >= 30) {
      toast.error('You can add up to 30 skills')
      return
    }
    setSkills([...skills, skill])
    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault() // stops the Enter key from doing anything else
      addSkill()
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      const res = await api.put('/profile/skills', { skills })
      setProfile(res.data.profile)
      setSkills(res.data.profile.skills)
      toast.success('Skills saved')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Skills</h1>

      <SectionCard title="Your skills" subtitle="Add at least 3. Type a skill and press Enter.">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={40}
            placeholder="e.g. React, Python, Excel, Communication"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="button"
            onClick={addSkill}
            className="rounded-lg bg-navy px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary"
          >
            Add
          </button>
        </div>

        <div className="mt-5 flex min-h-10 flex-wrap gap-2">
          {skills.length === 0 && <p className="text-sm text-slate-400">No skills added yet.</p>}
          {skills.map((skill) => (
            <span key={skill} className="flex items-center gap-1 rounded-full bg-primary/10 py-1 pl-3 pr-2 text-sm font-medium text-primary">
              {skill}
              <button
                type="button"
                aria-label={`Remove ${skill}`}
                onClick={() => setSkills(skills.filter((s) => s !== skill))}
                className="rounded-full p-0.5 hover:bg-primary/20"
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      </SectionCard>

      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="rounded-lg bg-primary px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-navy disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save Skills'}
      </button>
    </div>
  )
}