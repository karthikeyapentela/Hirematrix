import React, { useState } from 'react'
import {
  IconMicrophone,
  IconCopy,
  IconCheck,
  IconSparkles,
} from '@tabler/icons-react'
import { aiAPI } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const VARIANTS = ['Formal', 'Conversational', 'Concise']
const VARIANT_COLORS = {
  Formal: '#185FA5',
  Conversational: '#1D9E75',
  Concise: '#8B5CF6',
}

const TIPS = [
  'Keep your introduction under 90 seconds when spoken aloud.',
  'Always tailor your intro to the specific role and company.',
  'End with a clear statement of why you are excited about this opportunity.',
  'Practice out loud at least 3 times before your interview.',
]

function IntroCard({ variant, content }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-xs font-semibold px-3 py-1 rounded-full text-white"
          style={{ background: VARIANT_COLORS[variant] }}
        >
          {variant}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-[#185FA5] transition-colors"
        >
          {copied ? <IconCheck size={14} className="text-[#1D9E75]" /> : <IconCopy size={14} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{content}</p>
    </div>
  )
}

export default function IntroPage() {
  const [form, setForm] = useState({
    background: '',
    target_role: '',
    experience_level: 'fresher',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.background.trim()) { setError('Please tell us about yourself.'); return }
    if (!form.target_role.trim()) { setError('Please enter a target role.'); return }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await aiAPI.selfIntro({
        raw_input: form.background,
        target_role: form.target_role,
        experience_level: form.experience_level,
      })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate introduction. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
            <IconMicrophone size={20} className="text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h2 className="font-semibold text-[#2C2C2A] dark:text-white">AI Self-Introduction Generator</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Generate 3 tailored introduction variants for your next interview.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Tell us about yourself <span className="text-red-400">*</span>
            </label>
            <textarea
              name="background"
              value={form.background}
              onChange={handleChange}
              rows={5}
              placeholder="I am a software engineer with 3 years of experience in React and Node.js. I have worked at startups and have led a team of 4 developers. I am passionate about building user-friendly applications..."
              className="input-field resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Target Role <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="target_role"
                value={form.target_role}
                onChange={handleChange}
                placeholder="e.g. Senior Software Engineer"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Experience Level
              </label>
              <select
                name="experience_level"
                value={form.experience_level}
                onChange={handleChange}
                className="input-field"
              >
                <option value="fresher">Fresher (0-1 Year)</option>
                <option value="junior">1-2 Years</option>
                <option value="mid">3-5 Years</option>
                <option value="senior">5+ Years</option>
              </select>
            </div>
          </div>

          {error && <ErrorMessage message={error} onDismiss={() => setError('')} />}

          <button
            type="submit"
            disabled={loading}
            className="btn-accent w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Crafting your introductions...
              </>
            ) : (
              <>
                <IconSparkles size={16} />
                Generate Introduction
              </>
            )}
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner message="Generating 3 personalized introductions..." />}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Your Introductions
          </h3>
          {VARIANTS.map((variant, i) => {
            const key = variant.toLowerCase()
            const content =
              result[key] ||
              result.introductions?.[i] ||
              result.variants?.[i] ||
              ''
            if (!content) return null
            return <IntroCard key={variant} variant={variant} content={content} />
          })}
        </div>
      )}

      {/* Tips */}
      <div className="card p-5">
        <h4 className="font-semibold text-[#2C2C2A] dark:text-white mb-3">💡 Tips for a Great Introduction</h4>
        <ul className="space-y-2">
          {TIPS.map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span className="text-[#1D9E75] mt-0.5 flex-shrink-0">✓</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
