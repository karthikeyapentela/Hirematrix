import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { IconMail, IconArrowLeft, IconCircleCheck } from '@tabler/icons-react'
import { authAPI } from '../services/api'
import ErrorMessage from '../components/ErrorMessage'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) { setError('Please enter your email address.'); return }
    setLoading(true)
    setError('')
    try {
      await authAPI.forgotPassword({ email })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send reset link. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] dark:bg-[#14181F] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Link to="/" className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-full bg-[#185FA5] flex items-center justify-center">
              <span className="text-white font-bold">H</span>
            </div>
            <span className="font-semibold text-[#2C2C2A] dark:text-white text-lg tracking-tight">
              HireMatrix AI
            </span>
          </Link>
          <h1 className="text-2xl font-semibold text-[#2C2C2A] dark:text-white">Reset password</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 text-center">
            Enter your email and we'll send you a reset link
          </p>
        </div>

        <div className="card p-8">
          {success ? (
            <div className="text-center py-4">
              <IconCircleCheck size={48} className="text-[#1D9E75] mx-auto mb-4" />
              <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-2">Check your email</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                We've sent a password reset link to <strong>{email}</strong>. Check your inbox and
                follow the instructions.
              </p>
              <Link to="/login" className="btn-outline text-sm">
                Back to Login
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-5">
                  <ErrorMessage message={error} onDismiss={() => setError('')} />
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Email address
                  </label>
                  <div className="relative">
                    <IconMail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setError('') }}
                      placeholder="you@example.com"
                      className="input-field pl-9"
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </button>
              </form>
              <div className="mt-5 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-[#185FA5] transition-colors"
                >
                  <IconArrowLeft size={14} />
                  Back to Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
