import React, { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  IconLayoutDashboard,
  IconFileSearch,
  IconFileText,
  IconBulb,
  IconBriefcase,
  IconMicrophone,
  IconMessageCircle,
  IconUser,
  IconSun,
  IconMoon,
  IconMenu2,
  IconX,
  IconLogout,
  IconChevronRight,
} from '@tabler/icons-react'
import useStore from '../store/useStore'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: IconLayoutDashboard },
  { path: '/analyze', label: 'Analyze Resume', icon: IconFileSearch },
  { path: '/builder', label: 'Resume Builder', icon: IconFileText },
  { path: '/recommendations', label: 'AI Recommendations', icon: IconBulb },
  { path: '/roles', label: 'Role Predictor', icon: IconBriefcase },
  { path: '/intro', label: 'Self-Intro Generator', icon: IconMicrophone },
  { path: '/interview', label: 'Interview Prep', icon: IconMessageCircle },
  { path: '/profile', label: 'Profile', icon: IconUser },
]

function SidebarContent({ onClose }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#185FA5] flex items-center justify-center">
            <span className="text-white font-bold text-sm">H</span>
          </div>
          <span className="font-semibold text-[#2C2C2A] dark:text-white text-sm tracking-tight">
            HireMatrix AI
          </span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="md:hidden text-gray-400 hover:text-gray-600">
            <IconX size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-0.5">
          {navItems.map(({ path, label, icon: Icon }) => {
            const active = location.pathname === path
            return (
              <li key={path}>
                <Link
                  to={path}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-[#185FA5] text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                  {active && <IconChevronRight size={14} className="ml-auto opacity-70" />}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all w-full"
        >
          <IconLogout size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}

export default function DashboardLayout() {
  const location = useLocation()
  const { user, darkMode, toggleDarkMode } = useStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const currentPage = navItems.find((item) => item.path === location.pathname)
  const pageTitle = currentPage?.label || 'Dashboard'

  return (
    <div className="flex h-screen bg-[#F8F9FC] dark:bg-[#14181F] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-white dark:bg-[#1E2330] border-r border-gray-100 dark:border-gray-800 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex flex-col w-64 bg-white dark:bg-[#1E2330] h-full shadow-xl z-10">
            <SidebarContent onClose={() => setSidebarOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-[#1E2330] border-b border-gray-100 dark:border-gray-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            >
              <IconMenu2 size={20} />
            </button>
            <h1 className="text-base font-semibold text-[#2C2C2A] dark:text-white">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleDarkMode}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            >
              {darkMode ? <IconSun size={18} /> : <IconMoon size={18} />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#185FA5] flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-semibold">
                  {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
              <span className="hidden sm:block text-sm font-medium text-[#2C2C2A] dark:text-white">
                {user?.full_name || 'User'}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
