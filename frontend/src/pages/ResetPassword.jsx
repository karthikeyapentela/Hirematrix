import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { authAPI } from '../services/api'
import { IconLock, IconCheck, IconAlertCircle, IconArrowLeft } from '@tabler/icons-react'
import ErrorMessage from '../components/ErrorMessage'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const navigate = useNavigate()
  const [form, setForm] = useState({ new_password: '', confirm_password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!token) { setError('Invalid or missing reset token.'); return }
    if (form.new_password.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (form.new_password !== form.confirm_password) { setError('Passwords do not match.'); return }
    setLoading(true)
    try {
      await authAPI.resetPassword({ token, new_password: form.new_password })
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2500)
    } catch (err) {
      setError(err.response?.data?.detail || 'Reset failed. The link may have expired.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] dark:bg-[#14181F] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2">
            <div className="w-9 h-9 bg-[#185FA5] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">H</span>
            </div>
            <span className="text-xl font-semibold text-[#2C2C2A] dark:text-[#F0F2F5]">HireMatrix AI</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E2330] rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm p-8">
          {success ? (
            <div className="text-center">
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <IconCheck size={28} className="text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-[#2C2C2A] dark:text-[#F0F2F5] mb-2">Password Reset!</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Redirecting you to login...</p>
            </div>
          ) : (
            <>
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <IconLock size={24} className="text-[#185FA5]" />
                </div>
                <h1 className="text-2xl font-semibold text-[#2C2C2A] dark:text-[#F0F2F5]">Set New Password</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Enter and confirm your new password.</p>
              </div>

              {!token && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-4 flex gap-2">
                  <IconAlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-600 dark:text-red-400">Invalid reset link. Please request a new one.</p>
                </div>
              )}

              {error && (
                <div className="mb-4">
                  <ErrorMessage message={error} onDismiss={() => setError('')} />
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#2C2C2A] dark:text-[#F0F2F5] mb-1.5">New Password</label>
                  <input
                    type="password"
                    value={form.new_password}
                    onChange={e => setForm(f => ({ ...f, new_password: e.target.value }))}
                    placeholder="Min 8 characters"
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#1E2330] text-[#2C2C2A] dark:text-[#F0F2F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#185FA5] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2C2C2A] dark:text-[#F0F2F5] mb-1.5">Confirm New Password</label>
                  <input
                    type="password"
                    value={form.confirm_password}
                    onChange={e => setForm(f => ({ ...f, confirm_password: e.target.value }))}
                    placeholder="Repeat password"
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#1E2330] text-[#2C2C2A] dark:text-[#F0F2F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#185FA5] transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !token}
                  className="w-full bg-[#185FA5] text-white py-2.5 rounded-lg font-medium text-sm transition-all hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            </>
          )}

          <div className="mt-6 text-center">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-[#185FA5] hover:underline">
              <IconArrowLeft size={14} /> Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
