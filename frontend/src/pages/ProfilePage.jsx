import React, { useState, useEffect } from 'react'
import {
  IconUser,
  IconMail,
  IconLock,
  IconEye,
  IconEyeOff,
  IconCheck,
  IconAlertTriangle,
  IconTrash,
  IconX,
} from '@tabler/icons-react'
import { userAPI } from '../services/api'
import useStore from '../store/useStore'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

function SuccessMessage({ message }) {
  if (!message) return null
  return (
    <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-lg px-4 py-3 text-sm">
      <IconCheck size={16} />
      {message}
    </div>
  )
}

function DeleteModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="fixed inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative card p-6 w-full max-w-sm z-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[#2C2C2A] dark:text-white">Delete Account</h3>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
            <IconX size={18} />
          </button>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          This action is <strong>permanent</strong>. All your resumes, analyses, and data will be
          deleted. This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-outline flex-1 text-sm">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-500 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-red-600 transition-colors"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const { user, setUser, logout } = useStore()
  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
  })
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  })
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [profileError, setProfileError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const handleProfileChange = (e) => {
    setProfileForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setProfileError('')
    setProfileSuccess('')
  }

  const handlePasswordChange = (e) => {
    setPasswordForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setPasswordError('')
    setPasswordSuccess('')
  }

  const handleProfileSave = async (e) => {
    e.preventDefault()
    if (!profileForm.full_name.trim()) { setProfileError('Full name is required.'); return }
    setProfileLoading(true)
    setProfileError('')
    try {
      const res = await userAPI.updateProfile(profileForm)
      setUser(res.data.user || { ...user, ...profileForm })
      setProfileSuccess('Profile updated successfully!')
    } catch (err) {
      setProfileError(err.response?.data?.detail || 'Failed to update profile.')
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordSave = async (e) => {
    e.preventDefault()
    if (!passwordForm.old_password) { setPasswordError('Please enter your current password.'); return }
    if (passwordForm.new_password.length < 6) { setPasswordError('New password must be at least 6 characters.'); return }
    if (passwordForm.new_password !== passwordForm.confirm_password) { setPasswordError('New passwords do not match.'); return }
    setPasswordLoading(true)
    setPasswordError('')
    try {
      await userAPI.changePassword({
        old_password: passwordForm.old_password,
        new_password: passwordForm.new_password,
      })
      setPasswordSuccess('Password changed successfully!')
      setPasswordForm({ old_password: '', new_password: '', confirm_password: '' })
    } catch (err) {
      setPasswordError(err.response?.data?.detail || 'Failed to change password.')
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleDeleteAccount = () => {
    // In production, call a delete API. For now, just logout.
    logout()
    window.location.href = '/'
  }

  const initials = user?.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U'

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'Recently'

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Avatar & Name */}
      <div className="card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-[#185FA5] flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-xl">{initials}</span>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#2C2C2A] dark:text-white">{user?.full_name || 'User'}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email || ''}</p>
          <p className="text-xs text-gray-400 mt-0.5">Member since {memberSince}</p>
        </div>
      </div>

      {/* Profile Info */}
      <div className="card p-6">
        <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-5">Profile Information</h3>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <IconUser size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="full_name"
                value={profileForm.full_name}
                onChange={handleProfileChange}
                className="input-field pl-9"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <IconMail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                name="email"
                value={profileForm.email}
                onChange={handleProfileChange}
                className="input-field pl-9"
                placeholder="you@example.com"
              />
            </div>
          </div>

          {profileError && <ErrorMessage message={profileError} onDismiss={() => setProfileError('')} />}
          {profileSuccess && <SuccessMessage message={profileSuccess} />}

          <button
            type="submit"
            disabled={profileLoading}
            className="btn-primary flex items-center gap-2 disabled:opacity-60"
          >
            {profileLoading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Saving...
              </>
            ) : (
              'Update Profile'
            )}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card p-6">
        <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-5">Change Password</h3>
        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Current Password
            </label>
            <div className="relative">
              <IconLock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showOld ? 'text' : 'password'}
                name="old_password"
                value={passwordForm.old_password}
                onChange={handlePasswordChange}
                className="input-field pl-9 pr-10"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showOld ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              New Password
            </label>
            <div className="relative">
              <IconLock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showNew ? 'text' : 'password'}
                name="new_password"
                value={passwordForm.new_password}
                onChange={handlePasswordChange}
                className="input-field pl-9 pr-10"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showNew ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <IconLock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                name="confirm_password"
                value={passwordForm.confirm_password}
                onChange={handlePasswordChange}
                className="input-field pl-9"
                placeholder="••••••••"
              />
            </div>
          </div>

          {passwordError && <ErrorMessage message={passwordError} onDismiss={() => setPasswordError('')} />}
          {passwordSuccess && <SuccessMessage message={passwordSuccess} />}

          <button
            type="submit"
            disabled={passwordLoading}
            className="btn-outline flex items-center gap-2 disabled:opacity-60"
          >
            {passwordLoading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-gray-400/30 border-t-[#185FA5] animate-spin" />
                Saving...
              </>
            ) : (
              'Save Password'
            )}
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="card p-6 border-red-200 dark:border-red-900/30">
        <h3 className="font-semibold text-red-600 dark:text-red-400 mb-2 flex items-center gap-2">
          <IconAlertTriangle size={16} />
          Danger Zone
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Permanently delete your account and all associated data. This action cannot be reversed.
        </p>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="flex items-center gap-2 text-sm font-medium text-red-500 border border-red-200 dark:border-red-800 px-4 py-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <IconTrash size={15} />
          Delete Account
        </button>
      </div>

      {showDeleteModal && (
        <DeleteModal
          onConfirm={handleDeleteAccount}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  )
}
