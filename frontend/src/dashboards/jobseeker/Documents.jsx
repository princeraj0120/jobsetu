import { useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Camera, FileText, Trash2, Upload, ExternalLink } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'
import SectionCard from '../../components/SectionCard'

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const RESUME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

export default function Documents() {
  const { profile, setProfile } = useOutletContext()
  const [busy, setBusy] = useState('') // 'photo' | 'resume' | ''
  const photoInput = useRef(null)
  const resumeInput = useRef(null)

  const upload = async (kind, file, allowedTypes, maxMB, typeMessage) => {
    if (!file) return
    // Quick checks here. The backend checks again, because it is the real security.
    if (!allowedTypes.includes(file.type)) return toast.error(typeMessage)
    if (file.size > maxMB * 1024 * 1024) return toast.error(`File must be smaller than ${maxMB} MB`)

    const data = new FormData()
    data.append(kind, file) // the field name must be exactly "photo" or "resume"

    setBusy(kind)
    try {
      const res = await api.post(`/profile/${kind}`, data)
      setProfile(res.data.profile)
      toast.success(res.data.message)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusy('')
      if (photoInput.current) photoInput.current.value = ''
      if (resumeInput.current) resumeInput.current.value = ''
    }
  }

  const removeResume = async () => {
    if (!window.confirm('Remove your resume?')) return
    try {
      const res = await api.delete('/profile/resume')
      setProfile(res.data.profile)
      toast.success('Resume removed')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Resume & Photo</h1>

      <SectionCard title="Profile photo" subtitle="JPG, PNG or WEBP, up to 2 MB">
        <div className="flex items-center gap-5">
          {profile.profilePhoto?.url ? (
            <img src={profile.profilePhoto.url} alt="Profile" className="h-24 w-24 rounded-full object-cover" />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Camera size={32} />
            </div>
          )}
          <div>
            <input
              ref={photoInput}
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              className="hidden"
              onChange={(e) => upload('photo', e.target.files[0], PHOTO_TYPES, 2, 'Photo must be a JPG, PNG or WEBP image')}
            />
            <button
              type="button"
              disabled={busy === 'photo'}
              onClick={() => photoInput.current.click()}
              className="flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary transition hover:bg-primary hover:text-white disabled:opacity-60"
            >
              <Upload size={16} />
              {busy === 'photo' ? 'Uploading...' : profile.profilePhoto?.url ? 'Change photo' : 'Upload photo'}
            </button>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Resume" subtitle="PDF, DOC or DOCX, up to 5 MB">
        {profile.resume?.url ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-surface p-4">
            <div className="flex min-w-0 items-center gap-3">
              <FileText size={28} className="shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-navy">{profile.resume.originalName}</p>
                <p className="text-xs text-slate-500">
                  Uploaded {new Date(profile.resume.uploadedAt).toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href={profile.resume.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-primary/10"
              >
                <ExternalLink size={16} /> View
              </a>
              <button
                type="button"
                onClick={removeResume}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 size={16} /> Remove
              </button>
            </div>
          </div>
        ) : (
          <p className="mb-4 text-sm text-slate-500">You have not uploaded a resume yet. It is worth 20% of your profile.</p>
        )}

        <input
          ref={resumeInput}
          type="file"
          accept=".pdf,.doc,.docx"
          className="hidden"
          onChange={(e) => upload('resume', e.target.files[0], RESUME_TYPES, 5, 'Resume must be a PDF, DOC or DOCX file')}
        />
        <button
          type="button"
          disabled={busy === 'resume'}
          onClick={() => resumeInput.current.click()}
          className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy disabled:opacity-60"
        >
          <Upload size={16} />
          {busy === 'resume' ? 'Uploading...' : profile.resume?.url ? 'Replace resume' : 'Upload resume'}
        </button>
      </SectionCard>
    </div>
  )
}