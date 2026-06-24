import React, { useEffect, useState } from 'react'
import { IconBulb, IconCode, IconAward, IconBook, IconListCheck, IconExternalLink } from '@tabler/icons-react'
import { resumeAPI, aiAPI } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const TABS = [
  { key: 'skills', label: 'Skills', icon: IconCode },
  { key: 'projects', label: 'Projects', icon: IconListCheck },
  { key: 'certifications', label: 'Certifications', icon: IconAward },
  { key: 'courses', label: 'Courses', icon: IconBook },
  { key: 'improvements', label: 'Improvements', icon: IconBulb },
]

export default function RecommendationsPage() {
  const [resumes, setResumes] = useState([])
  const [selectedResumeId, setSelectedResumeId] = useState('')
  const [targetRole, setTargetRole] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [activeTab, setActiveTab] = useState('skills')

  useEffect(() => {
    resumeAPI.list().then((res) => {
      const list = res.data.resumes || []
      setResumes(list)
      if (list.length > 0) setSelectedResumeId(list[0].id)
    }).catch(() => {})
  }, [])

  const handleSubmit = async () => {
    if (!selectedResumeId) { setError('Please select a resume.'); return }
    if (!targetRole.trim()) { setError('Please enter a target role.'); return }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await aiAPI.recommendations({ resume_id: selectedResumeId, target_role: targetRole })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to get recommendations.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
            <IconBulb size={20} className="text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h2 className="font-semibold text-[#2C2C2A] dark:text-white">AI Career Recommendations</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Get personalized suggestions to bridge your skill gap and land your target role.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Select Resume</label>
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
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Target Role</label>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Full Stack Developer, Data Scientist, Product Manager..."
            className="input-field"
          />
        </div>

        {error && <ErrorMessage message={error} onDismiss={() => setError('')} />}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Generating AI recommendations...
            </>
          ) : (
            <>
              <IconBulb size={16} />
              Get AI Recommendations
            </>
          )}
        </button>
      </div>

      {loading && <LoadingSpinner message="Analyzing your profile and target role..." />}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.key
                      ? 'bg-white dark:bg-[#1E2330] text-[#185FA5] shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Skills Tab */}
          {activeTab === 'skills' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(result.skills || []).map((skill, i) => {
                const isObj = skill && typeof skill === 'object';
                const name = isObj ? skill.name : skill;
                const reason = isObj ? skill.reason : 'Highly in-demand skill recommended for your target role.';
                const resources = isObj ? skill.resources : null;
                return (
                  <div key={i} className="card p-4">
                    <div className="font-semibold text-[#2C2C2A] dark:text-white mb-1">{name}</div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{reason}</p>
                    {resources?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {resources.map((r, j) => (
                          <a key={j} href={r.url || '#'} target="_blank" rel="noreferrer" className="text-xs text-[#185FA5] hover:underline flex items-center gap-1">
                            <IconExternalLink size={11} /> {r.name || r}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              {(!result.skills || result.skills.length === 0) && (
                <div className="col-span-2 text-center py-8 text-gray-400 text-sm">No skill recommendations found.</div>
              )}
            </div>
          )}

          {/* Projects Tab */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              {(result.projects || []).map((proj, i) => {
                const isObj = proj && typeof proj === 'object';
                const name = isObj ? proj.name : `Project Idea #${i + 1}`;
                const description = isObj ? proj.description : proj;
                const techStack = isObj ? proj.tech_stack : null;
                return (
                  <div key={i} className="card p-5">
                    <div className="font-semibold text-[#2C2C2A] dark:text-white mb-1">{name}</div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{description}</p>
                    {techStack && (
                      <div className="flex flex-wrap gap-1.5">
                        {techStack.split(',').map((t, j) => (
                          <span key={j} className="text-xs bg-blue-50 dark:bg-blue-900/20 text-[#185FA5] px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                            {t.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              {(!result.projects || result.projects.length === 0) && (
                <div className="text-center py-8 text-gray-400 text-sm">No project suggestions found.</div>
              )}
            </div>
          )}

          {/* Certifications Tab */}
          {activeTab === 'certifications' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(result.certifications || []).map((cert, i) => {
                let name = cert;
                let provider = 'Industry Standard';
                let duration = null;
                let url = null;
                if (cert && typeof cert === 'object') {
                  name = cert.name;
                  provider = cert.provider || 'Industry Standard';
                  duration = cert.duration;
                  url = cert.url;
                } else if (cert && typeof cert === 'string') {
                  const idx = cert.indexOf(':');
                  if (idx > 0 && idx < 30) {
                    provider = cert.substring(0, idx).trim();
                    name = cert.substring(idx + 1).trim();
                  }
                }
                return (
                  <div key={i} className="card p-4">
                    <div className="font-semibold text-[#2C2C2A] dark:text-white mb-1">{name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{provider}</div>
                    {duration && <div className="text-xs text-[#1D9E75] font-medium">⏱ {duration}</div>}
                    {url && (
                      <a href={url} target="_blank" rel="noreferrer" className="text-xs text-[#185FA5] hover:underline flex items-center gap-1 mt-2">
                        <IconExternalLink size={11} /> View Certificate
                      </a>
                    )}
                  </div>
                );
              })}
              {(!result.certifications || result.certifications.length === 0) && (
                <div className="col-span-2 text-center py-8 text-gray-400 text-sm">No certifications found.</div>
              )}
            </div>
          )}

          {/* Courses Tab */}
          {activeTab === 'courses' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(result.courses || []).map((course, i) => {
                let name = course;
                let platform = 'Online Platform';
                let duration = null;
                if (course && typeof course === 'object') {
                  name = course.name;
                  platform = course.platform || 'Online Platform';
                  duration = course.duration;
                } else if (course && typeof course === 'string') {
                  const idx = course.indexOf(':');
                  if (idx > 0 && idx < 30) {
                    platform = course.substring(0, idx).trim();
                    name = course.substring(idx + 1).trim();
                  }
                }
                return (
                  <div key={i} className="card p-4">
                    <div className="font-semibold text-[#2C2C2A] dark:text-white mb-1">{name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{platform}</div>
                    {duration && <div className="text-xs text-[#1D9E75] font-medium">⏱ {duration}</div>}
                  </div>
                );
              })}
              {(!result.courses || result.courses.length === 0) && (
                <div className="col-span-2 text-center py-8 text-gray-400 text-sm">No course recommendations found.</div>
              )}
            </div>
          )}

          {/* Improvements Tab */}
          {activeTab === 'improvements' && (
            <div className="card p-5 space-y-3">
              {(result.improvements || []).map((imp, i) => (
                <div key={i} className="flex gap-3 p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-lg">
                  <div className="w-6 h-6 rounded-full bg-[#185FA5] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{imp}</p>
                </div>
              ))}
              {(!result.improvements || result.improvements.length === 0) && (
                <div className="text-center py-8 text-gray-400 text-sm">No improvement suggestions found.</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
