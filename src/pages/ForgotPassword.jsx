import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ForgotPassword() {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await forgotPassword(email)
    } catch (err) {
      if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.')
        setSubmitting(false)
        return
      }
      // Don't reveal whether the email exists — fall through to the
      // same success message as a real send.
    } finally {
      setSubmitting(false)
    }
    setSent(true)
  }

  return (
    <div className="max-w-sm mx-auto bg-white border border-slate-200 rounded-lg p-6">
      <h1 className="text-xl font-semibold text-slate-800 mb-4">Reset Password</h1>

      {sent ? (
        <p className="text-sm text-slate-600">
          If an account exists for <strong>{email}</strong>, we've sent a
          password reset link to it. Check your inbox (and spam folder).
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <p className="text-sm text-slate-600 mb-1">
            Enter your account email and we'll send you a link to reset your
            password.
          </p>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            required
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-600 text-white font-medium py-2 rounded-md hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}

      <p className="text-sm text-slate-600 mt-4 text-center">
        <Link to="/login" className="text-emerald-700 hover:underline">
          Back to Sign In
        </Link>
      </p>
    </div>
  )
}
