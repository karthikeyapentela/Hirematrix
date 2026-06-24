import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { IconSun, IconMoon, IconMenu2, IconX } from '@tabler/icons-react'
import useStore from '../store/useStore'

export default function Navbar() {
  const { darkMode, toggleDarkMode } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Testimonials', href: '#testimonials' },
  ]

  const scrollTo = (href) => {
    setMobileOpen(false)
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/90 dark:bg-[#14181F]/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#185FA5] flex items-center justify-center">
              <span className="text-white font-bold text-sm">H</span>
            </div>
            <span className="font-semibold text-[#2C2C2A] dark:text-white text-base tracking-tight">
              HireMatrix AI
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="text-sm text-gray-500 dark:text-gray-400 hover:text-[#185FA5] dark:hover:text-[#5BB8F5] transition-colors font-medium bg-transparent border-0 cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <IconSun size={18} /> : <IconMoon size={18} />}
            </button>
            <Link
              to="/login"
              className="hidden md:inline-flex text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-[#185FA5] transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="hidden md:inline-flex btn-accent"
            >
              Get Started
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            >
              {mobileOpen ? <IconX size={20} /> : <IconMenu2 size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-[#14181F] px-4 py-4 flex flex-col gap-3">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => scrollTo(link.href)}
              className="text-sm text-gray-600 dark:text-gray-300 hover:text-[#185FA5] font-medium text-left bg-transparent border-0 cursor-pointer py-1"
            >
              {link.label}
            </button>
          ))}
          <div className="flex gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <Link
              to="/login"
              className="btn-outline text-sm flex-1 text-center"
              onClick={() => setMobileOpen(false)}
            >
              Login
            </Link>
            <Link
              to="/register"
              className="btn-accent text-sm flex-1 text-center"
              onClick={() => setMobileOpen(false)}
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
