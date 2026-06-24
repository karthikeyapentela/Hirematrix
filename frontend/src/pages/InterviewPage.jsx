import React, { useState } from 'react'
import {
  IconMessageCircle,
  IconChevronDown,
  IconChevronUp,
  IconDownload,
  IconBulb,
  IconSearch,
} from '@tabler/icons-react'
import { interviewAPI } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const DIFFICULTY_COLOR = {
  Easy: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
  Medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
  Hard: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400',
}

const TIPS = [
  'Use the STAR method (Situation, Task, Action, Result) for behavioral questions.',
  'Research the company\'s recent news, products, and culture before the interview.',
  'Prepare 2-3 thoughtful questions to ask the interviewer.',
  'Practice answering out loud, not just in your head.',
]

function QuestionAccordion({ question, answer, difficulty, category }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex-1 pr-3">
          <p className="text-sm font-medium text-[#2C2C2A] dark:text-white">{question}</p>
          <div className="flex items-center gap-2 mt-1.5">
            {difficulty && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${DIFFICULTY_COLOR[difficulty] || DIFFICULTY_COLOR.Medium}`}>
                {difficulty}
              </span>
            )}
            {category && (
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {category}
              </span>
            )}
          </div>
        </div>
        {open ? (
          <IconChevronUp size={16} className="text-gray-400 flex-shrink-0" />
        ) : (
          <IconChevronDown size={16} className="text-gray-400 flex-shrink-0" />
        )}
      </button>
      {open && answer && (
        <div className="px-5 pb-5 pt-0">
          <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
            <div className="text-xs font-semibold text-[#185FA5] dark:text-[#5BB8F5] mb-2">Model Answer</div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{answer}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
        <IconMessageCircle size={28} className="text-gray-300 dark:text-gray-600" />
      </div>
      <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-2">
        No questions yet
      </h3>
      <p className="text-sm text-gray-400 max-w-xs">
        Fill in the form on the left and click "Generate Questions" to get started.
      </p>
    </div>
  )
}

export default function InterviewPage() {
  const [form, setForm] = useState({
    company: '',
    role: '',
    prep_type: 'hr',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [questions, setQuestions] = useState(null)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleGenerate = async () => {
    if (!form.company.trim()) { setError('Please enter a company name.'); return }
    if (!form.role.trim()) { setError('Please enter a target role.'); return }
    setLoading(true)
    setError('')
    setQuestions(null)
    try {
      let res
      const payload = { company: form.company, role: form.role }
      if (form.prep_type === 'company_faqs') {
        res = await interviewAPI.companyFaqs(payload)
      } else if (form.prep_type === 'technical') {
        res = await interviewAPI.technicalQuestions(payload)
      } else if (form.prep_type === 'full') {
        res = await interviewAPI.prepare(payload)
      } else {
        res = await interviewAPI.hrQuestions(payload)
      }
      setQuestions(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate questions. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const allQuestions = questions?.questions || questions?.hr_questions || questions?.technical_questions || questions?.faqs || []

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-6 h-full">
        {/* Left - Form */}
        <div className="lg:w-[40%] space-y-4">
          <div className="card p-6 space-y-4">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-cyan-100 dark:bg-cyan-900/20 flex items-center justify-center">
                <IconMessageCircle size={20} className="text-cyan-600 dark:text-cyan-400" />
              </div>
              <div>
                <h2 className="font-semibold text-[#2C2C2A] dark:text-white">Interview Prep</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Company-specific questions</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Company Name
              </label>
              <input
                type="text"
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="e.g. Google, Amazon, TCS..."
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Target Role
              </label>
              <input
                type="text"
                name="role"
                value={form.role}
                onChange={handleChange}
                placeholder="e.g. Software Engineer, Data Analyst..."
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Preparation Type
              </label>
              <select
                name="prep_type"
                value={form.prep_type}
                onChange={handleChange}
                className="input-field"
              >
                <option value="hr">HR Questions</option>
                <option value="technical">Technical Questions</option>
                <option value="company_faqs">Company FAQs</option>
                <option value="full">Full Prep Kit</option>
              </select>
            </div>

            {error && <ErrorMessage message={error} onDismiss={() => setError('')} />}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Generating questions...
                </>
              ) : (
                <>
                  <IconSearch size={16} />
                  Generate Questions
                </>
              )}
            </button>
          </div>

          {/* Tips */}
          <div className="card p-5">
            <h4 className="font-semibold text-[#2C2C2A] dark:text-white mb-3 flex items-center gap-2">
              <IconBulb size={16} className="text-amber-500" />
              Interview Tips
            </h4>
            <ul className="space-y-2">
              {TIPS.map((tip, i) => (
                <li key={i} className="text-xs text-gray-500 dark:text-gray-400 flex items-start gap-1.5">
                  <span className="text-[#1D9E75] flex-shrink-0 mt-0.5">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right - Results */}
        <div className="lg:w-[60%]">
          <div className="card min-h-[500px] flex flex-col">
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <LoadingSpinner message="Generating interview questions for you..." />
              </div>
            ) : allQuestions.length > 0 ? (
              <div className="flex flex-col h-full">
                <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-[#2C2C2A] dark:text-white">
                      {allQuestions.length} Questions Generated
                    </h3>
                    <p className="text-xs text-gray-400">
                      {form.company} · {form.role}
                    </p>
                  </div>
                  <button className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-[#185FA5] transition-colors">
                    <IconDownload size={14} />
                    Download PDF
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-5 space-y-2">
                  {allQuestions.map((q, i) => (
                    <QuestionAccordion
                      key={i}
                      question={typeof q === 'string' ? q : q.question}
                      answer={typeof q === 'object' ? q.answer : null}
                      difficulty={typeof q === 'object' ? q.difficulty : null}
                      category={typeof q === 'object' ? q.category : null}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1">
                <EmptyState />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
