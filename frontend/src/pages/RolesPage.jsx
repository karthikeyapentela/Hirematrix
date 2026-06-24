import React, { useEffect, useState } from 'react'
import { IconBriefcase, IconExternalLink, IconTrendingUp } from '@tabler/icons-react'
import { resumeAPI, aiAPI } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

function RoleCard({ role }) {
  const pct = role.compatibility || 0
  const color = pct >= 70 ? '#1D9E75' : pct >= 40 ? '#F59E0B' : '#EF4444'
  const title = role.role || role.title
  const skills = role.skills_match || role.matched_skills || []

  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-[#2C2C2A] dark:text-white text-lg">{title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{role.description}</p>
        </div>
        <div
          className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center font-bold text-white text-sm"
          style={{ background: color }}
        >
          {pct}%
        </div>
      </div>

      {/* Compatibility Bar */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>Compatibility</span>
          <span className="font-medium" style={{ color }}>{pct}%</span>
        </div>
        <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${pct}%`, backgroundColor: color }}
          />
        </div>
      </div>

      {/* Skills Matched */}
      {skills.length > 0 && (
        <div>
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Skills Matched</div>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((skill, i) => (
              <span key={i} className="text-xs bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 px-2 py-0.5 rounded-full">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Salary & Link */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
        {role.salary_range && (
          <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
            <IconTrendingUp size={15} className="text-[#1D9E75]" />
            {role.salary_range}
          </div>
        )}
        <a
          href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(title)}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-[#185FA5] dark:text-[#5BB8F5] hover:underline flex items-center gap-1 ml-auto"
        >
          <IconExternalLink size={12} />
          Search Jobs
        </a>
      </div>
    </div>
  )
}

export default function RolesPage() {
  const [resumes, setResumes] = useState([])
  const [selectedResumeId, setSelectedResumeId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    resumeAPI.list().then((res) => {
      const list = res.data.resumes || []
      setResumes(list)
      if (list.length > 0) setSelectedResumeId(list[0].id)
    }).catch(() => {})
  }, [])

  const handlePredict = async () => {
    if (!selectedResumeId) { setError('Please select a resume.'); return }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await aiAPI.rolePrediction({ resume_id: selectedResumeId })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Role prediction failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center">
            <IconBriefcase size={20} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h2 className="font-semibold text-[#2C2C2A] dark:text-white">AI Role Predictor</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Discover which job roles match your skills and experience best.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Select Resume</label>
          {resumes.length === 0 ? (
            <div className="text-sm text-gray-400 dark:text-gray-500 py-3">
              No resumes found. <a href="/analyze" className="text-[#185FA5] hover:underline">Upload one first.</a>
            </div>
          ) : (
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="input-field"
            >
              <option value="">Choose a resume...</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.filename || r.name || `Resume ${r.id}`}
                </option>
              ))}
            </select>
          )}
        </div>

        {error && <ErrorMessage message={error} onDismiss={() => setError('')} />}

        <button
          onClick={handlePredict}
          disabled={loading || !selectedResumeId}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Analyzing your profile...
            </>
          ) : (
            <>
              <IconBriefcase size={16} />
              Predict My Roles
            </>
          )}
        </button>
      </div>

      {loading && <LoadingSpinner message="Matching your skills to job roles..." />}

      {result && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Top Role Matches
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {(result.roles || []).map((role, i) => (
              <RoleCard key={i} role={role} />
            ))}
            {(!result.roles || result.roles.length === 0) && (
              <div className="text-center py-8 text-gray-400 text-sm card p-6">
                No role matches found for this resume.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
