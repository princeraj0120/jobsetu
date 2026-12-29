import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api, { getErrorMessage } from '../services/api'
import AuthCard from '../components/AuthCard'
import FormInput from '../components/FormInput'

export default function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) {
      toast.error('Passwords do not match')
      return
    }
    setSubmitting(true)
    try {
      const res = await api.post(`/auth/reset-password/${token}`, { password })
      toast.success(res.data.message)
      navigate('/login')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthCard title="Set a new password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          label="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters, with a letter and a number"
          required
        />
        <FormInput label="Confirm password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition hover:bg-navy disabled:opacity-60"
        >
          {submitting ? 'Saving...' : 'Update Password'}
        </button>
      </form>
    </AuthCard>
  )
}