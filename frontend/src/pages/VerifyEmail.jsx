import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import api, { getErrorMessage } from '../services/api'
import AuthCard from '../components/AuthCard'

export default function VerifyEmail() {
  const { token } = useParams()
  const [state, setState] = useState({ status: 'loading', message: '' })
  const called = useRef(false)

  useEffect(() => {
    // In development, React runs effects twice. The link works only once,
    // so this guard makes sure we call the backend a single time.
    if (called.current) return
    called.current = true

    api
      .post(`/auth/verify-email/${token}`)
      .then((res) => setState({ status: 'success', message: res.data.message }))
      .catch((error) => setState({ status: 'error', message: getErrorMessage(error) }))
  }, [token])

  return (
    <AuthCard title="Email verification">
      <div className="text-center">
        {state.status === 'loading' && <Loader2 size={48} className="mx-auto animate-spin text-primary" />}
        {state.status === 'success' && <CheckCircle2 size={48} className="mx-auto text-green-600" />}
        {state.status === 'error' && <XCircle size={48} className="mx-auto text-red-500" />}

        <p className="mt-4 text-sm text-slate-600">
          {state.status === 'loading' ? 'Verifying your email...' : state.message}
        </p>

        {state.status !== 'loading' && (
          <Link
            to="/login"
            className="mt-6 inline-block rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy"
          >
            Go to Login
          </Link>
        )}
      </div>
    </AuthCard>
  )
}