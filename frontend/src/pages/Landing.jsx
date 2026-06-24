import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import {
  IconRobot,
  IconFileSearch,
  IconBriefcase,
  IconFileText,
  IconBulb,
  IconMicrophone,
  IconMessageCircle,
  IconCheck,
  IconQuote,
  IconArrowRight,
  IconStar,
  IconShieldCheck,
  IconBolt,
} from '@tabler/icons-react'

const features = [
  {
    icon: IconFileSearch,
    title: 'ATS Score Analysis',
    desc: 'Instantly know if your resume passes ATS screening with a precise score and actionable fixes.',
    color: '#185FA5',
  },
  {
    icon: IconBriefcase,
    title: 'JD Matching',
    desc: 'See exactly how well you match any job description with keyword-level gap analysis.',
    color: '#1D9E75',
  },
  {
    icon: IconBulb,
    title: 'AI Recommendations',
    desc: 'Get personalized skill, project, and certification suggestions tailored to your target role.',
    color: '#8B5CF6',
  },
  {
    icon: IconFileText,
    title: 'Resume Builder',
    desc: 'Create ATS-friendly resumes from scratch using our AI-guided multi-step builder.',
    color: '#F59E0B',
  },
  {
    icon: IconRobot,
    title: 'Role Predictor',
    desc: 'Discover which roles you are best suited for based on your current skills and experience.',
    color: '#EF4444',
  },
  {
    icon: IconMessageCircle,
    title: 'Interview Prep',
    desc: 'Prepare with company-specific FAQs, HR questions, and technical mock interviews.',
    color: '#06B6D4',
  },
]

const steps = [
  {
    number: '01',
    title: 'Upload Your Resume',
    desc: 'Upload your resume in PDF or DOCX format. Our AI parses it in seconds.',
  },
  {
    number: '02',
    title: 'Get Instant AI Analysis',
    desc: 'Receive your ATS score, keyword gaps, section feedback, and role compatibility.',
  },
  {
    number: '03',
    title: 'Apply With Confidence',
    desc: 'Use personalized suggestions to strengthen your resume and ace every interview.',
  },
]

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/mo',
    features: [
      '5 ATS analyses per month',
      '3 JD matches',
      'Role predictor access',
      'Basic recommendations',
    ],
    cta: 'Get Started Free',
    variant: 'outline',
    featured: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/mo',
    features: [
      'Unlimited ATS analyses',
      'Unlimited JD matches',
      'AI Resume Builder',
      'Full AI recommendations',
      'Interview prep suite',
      'Priority support',
    ],
    cta: 'Start Pro Trial',
    variant: 'primary',
    featured: true,
    badge: 'Most Popular',
  },
  {
    name: 'Enterprise',
    price: '$49',
    period: '/mo',
    features: [
      'Everything in Pro',
      'Team accounts (up to 20)',
      'API access',
      'Custom integrations',
      'Dedicated support',
      'Analytics dashboard',
    ],
    cta: 'Contact Sales',
    variant: 'outline',
    featured: false,
  },
]

const testimonials = [
  {
    quote:
      'The ATS score jumped from 42 to 87 after following the suggestions! Got shortlisted by 3 companies the same week.',
    name: 'Priya Sharma',
    role: 'Software Engineer at Infosys',
    initials: 'PS',
    color: '#185FA5',
  },
  {
    quote:
      'Landed 3 interview calls in a week after rebuilding my resume using the AI Builder. Absolutely game-changing.',
    name: 'Rahul Menon',
    role: 'Data Analyst at Wipro',
    initials: 'RM',
    color: '#1D9E75',
  },
  {
    quote:
      'The interview prep section is gold. Got every question it predicted in my actual TCS interview!',
    name: 'Anjali Patel',
    role: 'Product Manager at TCS',
    initials: 'AP',
    color: '#8B5CF6',
  },
]

function MockDashboard() {
  return (
    <div className="w-full max-w-2xl mx-auto bg-white dark:bg-[#1E2330] rounded-2xl border border-gray-100 dark:border-gray-700 shadow-xl overflow-hidden">
      {/* Header bar */}
      <div className="bg-[#185FA5] px-6 py-3 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-red-400" />
        <div className="w-3 h-3 rounded-full bg-yellow-400" />
        <div className="w-3 h-3 rounded-full bg-green-400" />
        <span className="text-white/70 text-xs ml-3 font-mono">HireMatrix AI — Dashboard</span>
      </div>
      <div className="p-6 grid grid-cols-3 gap-4">
        {/* Score circles */}
        {[
          { label: 'ATS Score', value: 87, color: '#1D9E75' },
          { label: 'JD Match', value: 74, color: '#185FA5' },
          { label: 'Role Fit', value: 91, color: '#8B5CF6' },
        ].map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg"
              style={{ background: item.color }}
            >
              {item.value}
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400 text-center">{item.label}</span>
          </div>
        ))}
      </div>
      <div className="px-6 pb-6 space-y-2">
        {[
          { label: 'Work Experience', pct: 90 },
          { label: 'Skills Section', pct: 75 },
          { label: 'Education', pct: 85 },
          { label: 'Keywords', pct: 62 },
        ].map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
              <span>{item.label}</span>
              <span>{item.pct}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${item.pct}%`, background: '#185FA5' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#F8F9FC] dark:bg-[#14181F]">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-[#185FA5]/10 dark:bg-[#185FA5]/20 text-[#185FA5] dark:text-[#5BB8F5] text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          <IconBolt size={13} />
          Powered by Claude AI
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold text-[#2C2C2A] dark:text-white leading-tight max-w-4xl mb-6">
          Get Hired Faster with{' '}
          <span className="text-[#185FA5] dark:text-[#5BB8F5]">AI-Powered</span>{' '}
          Resume Intelligence
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mb-8 leading-relaxed">
          Analyze your resume against any job description, get an ATS score, and receive personalized
          AI recommendations to land more interviews — all in seconds.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-3 mb-8">
          <Link to="/register" className="btn-accent flex items-center gap-2 text-base px-7 py-3">
            Analyze My Resume <IconArrowRight size={16} />
          </Link>
          <Link to="/register" className="btn-outline text-base px-7 py-3">
            Build ATS Resume
          </Link>
        </div>
        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          {['100% Free to Start', 'No Credit Card Required', 'AI-Powered Analysis'].map((badge) => (
            <div key={badge} className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <IconCheck size={14} className="text-[#1D9E75]" />
              {badge}
            </div>
          ))}
        </div>
        <MockDashboard />
      </section>

      {/* ── Stats Bar ───────────────────────────────────── */}
      <section className="border-y border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1E2330]">
        <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 dark:divide-gray-800 text-center gap-6 sm:gap-0">
          {[
            { value: '10,000+', label: 'Resumes Analyzed' },
            { value: '35%', label: 'Average ATS Score Improvement' },
            { value: '500+', label: "Companies' JDs Matched" },
          ].map((stat) => (
            <div key={stat.label} className="px-6 py-2">
              <div className="text-3xl font-bold text-[#185FA5] dark:text-[#5BB8F5]">{stat.value}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ────────────────────────────────────── */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#2C2C2A] dark:text-white mb-4">
              Everything You Need to Land the Job
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              A complete AI toolkit that transforms your job search from guesswork into a
              data-driven process.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="card p-6 hover:shadow-md transition-shadow"
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: `${feature.color}15` }}
                  >
                    <Icon size={22} style={{ color: feature.color }} />
                  </div>
                  <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-4 bg-white dark:bg-[#1E2330]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#2C2C2A] dark:text-white mb-4">
              How It Works
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Three simple steps to transform your resume and supercharge your job search.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {steps.map((step, idx) => (
              <div key={step.number} className="relative flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#185FA5] flex items-center justify-center mb-5">
                  <span className="text-white font-bold text-lg">{step.number}</span>
                </div>
                {idx < steps.length - 1 && (
                  <div className="hidden md:block absolute top-7 left-[calc(50%+36px)] right-[calc(-50%+36px)] h-px border-t border-dashed border-gray-300 dark:border-gray-600" />
                )}
                <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────── */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#2C2C2A] dark:text-white mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Start free, upgrade when you need more. No hidden fees, no surprises.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`card p-6 flex flex-col relative ${
                  plan.featured
                    ? 'border-[#185FA5] dark:border-[#185FA5] border-2 shadow-lg'
                    : ''
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#185FA5] text-white text-xs font-semibold px-3 py-1 rounded-full">
                    {plan.badge}
                  </div>
                )}
                <div className="mb-4">
                  <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    {plan.name}
                  </div>
                  <div className="flex items-end gap-1">
                    <span className="text-4xl font-bold text-[#2C2C2A] dark:text-white">
                      {plan.price}
                    </span>
                    <span className="text-gray-400 mb-1">{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <IconCheck size={15} className="text-[#1D9E75] flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`text-center text-sm font-medium py-2.5 rounded-lg transition-all ${
                    plan.featured
                      ? 'btn-primary block'
                      : 'btn-outline block'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────────────── */}
      <section id="testimonials" className="py-24 px-4 bg-white dark:bg-[#1E2330]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#2C2C2A] dark:text-white mb-4">
              Loved by Job Seekers
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Join thousands of professionals who've transformed their job search with HireMatrix AI.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="card p-6 flex flex-col gap-4">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <IconStar
                      key={i}
                      size={14}
                      className="text-amber-400 fill-amber-400"
                      fill="currentColor"
                    />
                  ))}
                </div>
                <IconQuote size={20} className="text-gray-300 dark:text-gray-600" />
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed flex-1">
                  {t.quote}
                </p>
                <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ background: t.color }}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#2C2C2A] dark:text-white">{t.name}</div>
                    <div className="text-xs text-gray-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────── */}
      <section className="py-20 px-4 bg-[#185FA5]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-semibold text-white mb-4">
            Ready to Land Your Dream Job?
          </h2>
          <p className="text-blue-100 mb-8 text-lg">
            Join 10,000+ professionals using HireMatrix AI to get hired faster.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-[#1D9E75] text-white text-base font-semibold px-8 py-3.5 rounded-lg hover:opacity-90 transition-all"
          >
            Start for Free — No Credit Card <IconArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer className="bg-[#2C2C2A] dark:bg-[#0D1017] text-gray-400 py-16 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-full bg-[#185FA5] flex items-center justify-center">
                <span className="text-white font-bold text-xs">H</span>
              </div>
              <span className="text-white font-semibold text-sm">HireMatrix AI</span>
            </div>
            <p className="text-xs leading-relaxed">
              AI-powered resume intelligence to help you get hired faster.
            </p>
          </div>
          {[
            {
              title: 'Product',
              links: ['ATS Analyzer', 'Resume Builder', 'JD Matcher', 'Interview Prep'],
            },
            {
              title: 'Company',
              links: ['About', 'Blog', 'Careers', 'Contact'],
            },
            {
              title: 'Legal',
              links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy'],
            },
          ].map((col) => (
            <div key={col.title}>
              <h4 className="text-white text-sm font-semibold mb-3">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-xs hover:text-white transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-700 pt-6 text-center text-xs">
          © {new Date().getFullYear()} HireMatrix AI. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
