import { useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Building2, Upload } from 'lucide-react'
import api, { getErrorMessage } from '../../services/api'
import SectionCard from '../../components/SectionCard'
import FormInput from '../../components/FormInput'

const SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']
const LOGO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function CompanyProfile() {
  const { data, setData } = useOutletContext()
  const { company, recruiter } = data
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const logoInput = useRef(null)

  const [form, setForm] = useState({
    name: company?.name || '',
    industry: company?.industry || '',
    size: company?.size || '',
    website: company?.website || '',
    location: company?.location || '',
    description: company?.description || '',
    designation: recruiter?.designation || '',
    phone: recruiter?.phone || '',
  })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await api.put('/recruiter/company', form)
      setData({ company: res.data.company, recruiter: res.data.recruiter })
      toast.success(res.data.message)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const handleLogo = async (file) => {
    if (!file) return
    if (!LOGO_TYPES.includes(file.type)) return toast.error('Logo must be a JPG, PNG or WEBP image')
    if (file.size > 2 * 1024 * 1024) return toast.error('Logo must be smaller than 2 MB')

    const body = new FormData()
    body.append('logo', file) // the field name must be exactly "logo"

    setUploading(true)
    try {
      const res = await api.post('/recruiter/company/logo', body)
      setData({ company: res.data.company, recruiter: res.data.recruiter })
      toast.success(res.data.message)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setUploading(false)
      if (logoInput.current) logoInput.current.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Company Profile</h1>

      <SectionCard title="Company logo" subtitle="JPG, PNG or WEBP, up to 2 MB">
        {!company ? (
          <p className="text-sm text-slate-500">Save your company details below first. Then you can upload a logo.</p>
        ) : (
          <div className="flex items-center gap-5">
            {company.logo?.url ? (
              <img src={company.logo.url} alt="Company logo" className="h-24 w-24 rounded-xl border border-slate-200 object-cover" />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                <Building2 size={32} />
              </div>
            )}
            <div>
              <input
                ref={logoInput}
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) => handleLogo(e.target.files[0])}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => logoInput.current.click()}
                className="flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary transition hover:bg-primary hover:text-white disabled:opacity-60"
              >
                <Upload size={16} />
                {uploading ? 'Uploading...' : company.logo?.url ? 'Change logo' : 'Upload logo'}
              </button>
            </div>
          </div>
        )}
      </SectionCard>

      <form onSubmit={handleSubmit} className="space-y-6">
        <SectionCard title="Company details">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput label="Company name" name="name" value={form.name} onChange={handleChange} required />
            <FormInput label="Industry" name="industry" value={form.industry} onChange={handleChange} placeholder="e.g. IT Services" />

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink">Company size</span>
              <select
                name="size"
                value={form.size}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Select size</option>
                {SIZES.map((s) => (
                  <option key={s} value={s}>{s} employees</option>
                ))}
              </select>
            </label>

            <FormInput label="Location" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Indore" />
            <div className="sm:col-span-2">
              <FormInput label="Website" name="website" value={form.website} onChange={handleChange} placeholder="https://yourcompany.com" />
            </div>
          </div>

          <label className="mt-4 block">
            <span className="mb-1 block text-sm font-medium text-ink">Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={5}
              maxLength={3000}
              placeholder="What does your company do? What is it like to work there?"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </SectionCard>

        <SectionCard title="Your details">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput label="Your designation" name="designation" value={form.designation} onChange={handleChange} placeholder="e.g. HR Manager" />
            <FormInput label="Phone number" name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" />
          </div>
        </SectionCard>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-navy disabled:opacity-60"
        >
          {saving ? 'Saving...' : company ? 'Save Changes' : 'Create Company'}
        </button>
      </form>
    </div>
  )
}