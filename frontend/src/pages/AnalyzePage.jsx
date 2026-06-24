import React, { useState, useRef, useEffect } from 'react'
import {
  IconUpload,
  IconFileText,
  IconX,
  IconChevronDown,
  IconCheck,
  IconAlertTriangle,
  IconSearch,
} from '@tabler/icons-react'
import { resumeAPI, analysisAPI } from '../services/api'
import ScoreCircle from '../components/ScoreCircle'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const LOADING_MESSAGES_ATS = [
  'Parsing resume...',
  'Running AI analysis...',
  'Scoring sections...',
  'Generating report...',
]

const LOADING_MESSAGES_JD = [
  'Parsing job description...',
  'Matching keywords...',
  'Identifying skill gaps...',
  'Generating suggestions...',
]

function useLoadingMessage(messages, active) {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!active) { setIndex(0); return }
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % messages.length)
    }, 1500)
    return () => clearInterval(interval)
  }, [active, messages.length])
  return messages[index]
}

function ResumeSelector({ resumes, selected, onSelect, onUpload, uploading }) {
  const fileRef = useRef()

  const handleFile = async (file) => {
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    await onUpload(fd)
  }

  return (
    <div className="space-y-3">
      {resumes.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Select existing resume
          </label>
          <select
            value={selected?.id || ''}
            onChange={(e) => {
              const r = resumes.find((r) => r.id === e.target.value)
              onSelect(r || null)
            }}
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
      )}

      <div className="text-center text-xs text-gray-400 dark:text-gray-500 py-1">
        {resumes.length > 0 ? '— or upload a new one —' : 'Upload your resume'}
      </div>

      <div
        className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:border-[#185FA5] dark:hover:border-[#185FA5] transition-colors"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          handleFile(e.dataTransfer.files[0])
        }}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-[#185FA5]/30 border-t-[#185FA5] animate-spin" />
            <span className="text-sm text-gray-500">Uploading...</span>
          </div>
        ) : (
          <>
            <IconUpload size={28} className="text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Drop your resume here, or <span className="text-[#185FA5]">browse</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">PDF or DOCX, up to 10MB</p>
          </>
        )}
      </div>
    </div>
  )
}

function ProgressBar({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600 dark:text-gray-400">{label}</span>
        <span className="font-medium text-[#2C2C2A] dark:text-white">{value}%</span>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${value}%`, backgroundColor: color || '#185FA5' }}
        />
      </div>
    </div>
  )
}

export default function AnalyzePage() {
  const [activeTab, setActiveTab] = useState('ats')
  const [resumes, setResumes] = useState([])
  const [selectedResume, setSelectedResume] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [loadingAts, setLoadingAts] = useState(false)
  const [loadingJd, setLoadingJd] = useState(false)
  const [atsResult, setAtsResult] = useState(null)
  const [jdResult, setJdResult] = useState(null)
  const [jdText, setJdText] = useState('')
  const [error, setError] = useState('')

  const atsMsg = useLoadingMessage(LOADING_MESSAGES_ATS, loadingAts)
  const jdMsg = useLoadingMessage(LOADING_MESSAGES_JD, loadingJd)

  useEffect(() => {
    resumeAPI.list()
      .then((res) => setResumes(res.data.resumes || []))
      .catch(() => {})
  }, [])

  const handleUpload = async (formData) => {
    setUploading(true)
    setError('')
    try {
      const res = await resumeAPI.upload(formData)
      const newResume = res.data
      setResumes((prev) => [newResume, ...prev])
      setSelectedResume(newResume)
    } catch (err) {
      setError('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const runAtsAnalysis = async () => {
    if (!selectedResume) { setError('Please select or upload a resume first.'); return }
    setLoadingAts(true)
    setError('')
    setAtsResult(null)
    try {
      const res = await analysisAPI.atsScore(selectedResume.id)
      setAtsResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'ATS analysis failed. Please try again.')
    } finally {
      setLoadingAts(false)
    }
  }

  const runJdMatch = async () => {
    if (!selectedResume) { setError('Please select or upload a resume first.'); return }
    if (!jdText.trim()) { setError('Please paste a job description.'); return }
    setLoadingJd(true)
    setError('')
    setJdResult(null)
    try {
      const res = await analysisAPI.jdMatch({ resume_id: selectedResume.id, jd_text: jdText })
      setJdResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'JD match failed. Please try again.')
    } finally {
      setLoadingJd(false)
    }
  }

  const scoreColor = (s) => s >= 70 ? '#1D9E75' : s >= 40 ? '#F59E0B' : '#EF4444'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
        {[
          { key: 'ats', label: 'ATS Analysis' },
          { key: 'jd', label: 'JD Match' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setError('') }}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-white dark:bg-[#1E2330] text-[#185FA5] shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <ErrorMessage message={error} onDismiss={() => setError('')} />}

      {/* ── ATS Tab ── */}
      {activeTab === 'ats' && (
        <div className="space-y-5">
          <div className="card p-6">
            <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-4">Select Your Resume</h3>
            <ResumeSelector
              resumes={resumes}
              selected={selectedResume}
              onSelect={setSelectedResume}
              onUpload={handleUpload}
              uploading={uploading}
            />
            {selectedResume && (
              <div className="mt-4 flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg px-4 py-3">
                <IconFileText size={16} className="text-[#185FA5]" />
                <span className="text-sm text-[#185FA5] font-medium">
                  {selectedResume.filename || selectedResume.name || 'Resume selected'}
                </span>
                <button
                  onClick={() => setSelectedResume(null)}
                  className="ml-auto text-gray-400 hover:text-gray-600"
                >
                  <IconX size={14} />
                </button>
              </div>
            )}
          </div>

          <button
            onClick={runAtsAnalysis}
            disabled={loadingAts || !selectedResume}
            className="btn-accent w-full flex items-center justify-center gap-2 py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingAts ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                {atsMsg}
              </>
            ) : (
              <>
                <IconSearch size={18} />
                Run ATS Analysis
              </>
            )}
          </button>

          {atsResult && (
            <div className="space-y-5">
              {/* Score */}
              <div className="card p-6 flex flex-col sm:flex-row items-center gap-8">
                <ScoreCircle score={atsResult.ats_score} size={140} strokeWidth={10} label="ATS Score" />
                <div className="flex-1 space-y-4">
                  <h3 className="font-semibold text-[#2C2C2A] dark:text-white">
                    {atsResult.ats_score >= 70
                      ? '🎉 Strong resume! A few tweaks could make it perfect.'
                      : atsResult.ats_score >= 40
                      ? '⚠️ Good start, but there are important areas to improve.'
                      : '🔴 Significant improvements needed to pass ATS filters.'}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                    {atsResult.full_analysis?.overall_feedback || 'Your resume has been analyzed. Review the section scores and suggestions below.'}
                  </p>
                </div>
              </div>

              {/* Section Scores */}
              {atsResult.full_analysis?.section_scores && (
                <div className="card p-6">
                  <h4 className="font-semibold text-[#2C2C2A] dark:text-white mb-4">Section Scores</h4>
                  <div className="space-y-3">
                    {Object.entries(atsResult.full_analysis.section_scores).map(([section, score]) => (
                      <ProgressBar
                        key={section}
                        label={section}
                        value={score}
                        color={scoreColor(score)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Strengths & Issues */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {atsResult.full_analysis?.strengths?.length > 0 && (
                  <div className="card p-5">
                    <h4 className="font-semibold text-[#2C2C2A] dark:text-white mb-3 flex items-center gap-2">
                      <IconCheck size={16} className="text-[#1D9E75]" /> Strengths
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {atsResult.full_analysis.strengths.map((s, i) => (
                        <span key={i} className="text-xs bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 px-2.5 py-1 rounded-full">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {atsResult.full_analysis?.formatting_issues?.length > 0 && (
                  <div className="card p-5">
                    <h4 className="font-semibold text-[#2C2C2A] dark:text-white mb-3 flex items-center gap-2">
                      <IconAlertTriangle size={16} className="text-red-500" /> Issues Found
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {atsResult.full_analysis.formatting_issues.map((issue, i) => (
                        <span key={i} className="text-xs bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 px-2.5 py-1 rounded-full">
                          {issue}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── JD Match Tab ── */}
      {activeTab === 'jd' && (
        <div className="space-y-5">
          <div className="card p-6">
            <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-4">Select Your Resume</h3>
            <ResumeSelector
              resumes={resumes}
              selected={selectedResume}
              onSelect={setSelectedResume}
              onUpload={handleUpload}
              uploading={uploading}
            />
          </div>

          <div className="card p-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Paste Job Description
            </label>
            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={10}
              className="input-field resize-none min-h-[200px]"
            />
          </div>

          <button
            onClick={runJdMatch}
            disabled={loadingJd || !selectedResume || !jdText.trim()}
            className="btn-accent w-full flex items-center justify-center gap-2 py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingJd ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                {jdMsg}
              </>
            ) : (
              <>
                <IconSearch size={18} />
                Match My Resume
              </>
            )}
          </button>

          {jdResult && (
            <div className="space-y-5">
              {/* Match Score */}
              <div className="card p-6 flex flex-col sm:flex-row items-center gap-8">
                <ScoreCircle score={jdResult.match_percentage} size={140} strokeWidth={10} label="Match Score" />
                <div className="flex-1 space-y-2">
                  <h3 className="font-semibold text-[#2C2C2A] dark:text-white">
                    {jdResult.match_percentage >= 70 ? '✅ Great match!' : jdResult.match_percentage >= 40 ? '⚠️ Moderate match' : '🔴 Low match'}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Your resume matches <strong>{jdResult.match_percentage}%</strong> of the job requirements. Review the keyword gaps below.
                  </p>
                </div>
              </div>

              {/* Keywords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {jdResult.keywords_found?.length > 0 && (
                  <div className="card p-5">
                    <h4 className="font-semibold text-[#2C2C2A] dark:text-white mb-3">
                      ✅ Keywords Found ({jdResult.keywords_found.length})
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {jdResult.keywords_found.map((kw, i) => (
                        <span key={i} className="text-xs bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 px-2.5 py-1 rounded-full">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {jdResult.keywords_missing?.length > 0 && (
                  <div className="card p-5">
                    <h4 className="font-semibold text-[#2C2C2A] dark:text-white mb-3">
                      ❌ Missing Keywords ({jdResult.keywords_missing.length})
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {jdResult.keywords_missing.map((kw, i) => (
                        <span key={i} className="text-xs bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 px-2.5 py-1 rounded-full">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Skill Gaps */}
              {jdResult.full_analysis?.skill_gaps?.length > 0 && (
                <div className="card p-5">
                  <h4 className="font-semibold text-[#2C2C2A] dark:text-white mb-3">Skill Gaps</h4>
                  <div className="flex flex-wrap gap-2">
                    {jdResult.full_analysis.skill_gaps.map((gap, i) => (
                      <span key={i} className="text-xs bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800 px-2.5 py-1 rounded-full">
                        {gap}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {jdResult.suggestions?.length > 0 && (
                <div className="card p-5">
                  <h4 className="font-semibold text-[#2C2C2A] dark:text-white mb-4">Improvement Suggestions</h4>
                  <div className="space-y-3">
                    {jdResult.suggestions.slice(0, 3).map((sug, i) => (
                      <div key={i} className="flex gap-3 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-900/30">
                        <div className="w-6 h-6 rounded-full bg-[#185FA5] text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {i + 1}
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{sug}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
