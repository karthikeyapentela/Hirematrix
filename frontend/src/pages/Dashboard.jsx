import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  IconFileText,
  IconChartBar,
  IconRobot,
  IconBriefcase,
  IconFileSearch,
  IconMicrophone,
  IconMessageCircle,
  IconUser,
  IconTrendingUp,
  IconClock,
} from '@tabler/icons-react'
import useStore from '../store/useStore'
import { userAPI } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const quickActions = [
  { label: 'Analyze Resume', desc: 'Get ATS score instantly', icon: IconFileSearch, path: '/analyze', color: '#185FA5' },
  { label: 'Resume Builder', desc: 'Build ATS-ready resume', icon: IconFileText, path: '/builder', color: '#1D9E75' },
  { label: 'AI Recommendations', desc: 'Skills & project ideas', icon: IconRobot, path: '/recommendations', color: '#8B5CF6' },
  { label: 'Role Predictor', desc: 'Find best-fit roles', icon: IconBriefcase, path: '/roles', color: '#F59E0B' },
  { label: 'Self-Intro Generator', desc: 'Craft your pitch', icon: IconMicrophone, path: '/intro', color: '#EF4444' },
  { label: 'Interview Prep', desc: 'Company-specific FAQs', icon: IconMessageCircle, path: '/interview', color: '#06B6D4' },
]

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}18` }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <div className="text-xl font-bold text-[#2C2C2A] dark:text-white">{value}</div>
        <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
        {sub && <div className="text-xs text-[#1D9E75] font-medium mt-0.5">{sub}</div>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useStore()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    userAPI.dashboard()
      .then((res) => setData(res.data))
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false))
  }, [])

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  if (loading) return <LoadingSpinner message="Loading dashboard..." />

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-2xl font-semibold text-[#2C2C2A] dark:text-white">
          {getGreeting()}, {user?.full_name?.split(' ')[0] || 'there'}! 👋
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{today}</p>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={IconFileText} label="Total Resumes" value={data?.total_resumes ?? 0} color="#185FA5" />
        <StatCard icon={IconChartBar} label="Latest ATS Score" value={data?.latest_ats_score ? `${data.latest_ats_score}%` : '—'} color="#1D9E75" sub={data?.latest_ats_score >= 70 ? 'Good score' : data?.latest_ats_score ? 'Needs work' : ''} />
        <StatCard icon={IconTrendingUp} label="Analyses Run" value={data?.total_analyses ?? 0} color="#8B5CF6" />
        <StatCard icon={IconBriefcase} label="Top Role Match" value={data?.top_role || '—'} color="#F59E0B" />
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.label}
                to={action.path}
                className="card p-4 flex items-center gap-3 hover:shadow-md transition-shadow group"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                  style={{ background: `${action.color}18` }}
                >
                  <Icon size={20} style={{ color: action.color }} />
                </div>
                <div>
                  <div className="text-sm font-medium text-[#2C2C2A] dark:text-white">{action.label}</div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">{action.desc}</div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Recent Activity
        </h3>
        <div className="card divide-y divide-gray-100 dark:divide-gray-800">
          {data?.recent_activity?.length > 0 ? (
            data.recent_activity.slice(0, 5).map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 px-5 py-3.5">
                <div className="w-8 h-8 rounded-lg bg-[#185FA5]/10 flex items-center justify-center flex-shrink-0">
                  <IconFileSearch size={15} className="text-[#185FA5]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[#2C2C2A] dark:text-white truncate">
                    {item.description || 'Resume analyzed'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
                  </div>
                </div>
                {item.score != null && (
                  <div className="text-sm font-semibold" style={{ color: item.score >= 70 ? '#1D9E75' : item.score >= 40 ? '#F59E0B' : '#EF4444' }}>
                    {item.score}%
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="px-5 py-10 text-center">
              <IconClock size={32} className="text-gray-300 dark:text-gray-600 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No recent activity yet. Start by analyzing your resume!</p>
              <Link to="/analyze" className="btn-primary text-xs mt-3 inline-flex">
                Analyze Resume
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
