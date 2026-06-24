import React, { useState } from 'react'
import {
  IconChevronLeft,
  IconChevronRight,
  IconPlus,
  IconTrash,
  IconCheck,
  IconDownload,
  IconRobot,
} from '@tabler/icons-react'
import { builderAPI } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const STEPS = [
  'Personal Info',
  'Summary',
  'Work Experience',
  'Education',
  'Skills',
  'Projects',
  'Certifications',
  'Generate',
]

const LOADING_MESSAGES = [
  'Analyzing your data...',
  'Building ATS-optimized sections...',
  'Crafting compelling bullet points...',
  'Finalizing your resume...',
]

function StepIndicator({ current, total, labels }) {
  return (
    <div className="flex items-center gap-0 overflow-x-auto pb-1">
      {labels.map((label, idx) => (
        <React.Fragment key={label}>
          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                idx < current
                  ? 'bg-[#1D9E75] text-white'
                  : idx === current
                  ? 'bg-[#185FA5] text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
              }`}
            >
              {idx < current ? <IconCheck size={14} /> : idx + 1}
            </div>
            <span className={`text-[10px] font-medium hidden sm:block ${
              idx === current ? 'text-[#185FA5]' : 'text-gray-400'
            }`}>
              {label}
            </span>
          </div>
          {idx < total - 1 && (
            <div className={`h-px flex-1 mx-1 min-w-[12px] ${
              idx < current ? 'bg-[#1D9E75]' : 'bg-gray-200 dark:bg-gray-700'
            }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

function InputField({ label, name, value, onChange, placeholder, type = 'text', required }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="input-field"
      />
    </div>
  )
}

export default function BuilderPage() {
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [msgIdx, setMsgIdx] = useState(0)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const [personal, setPersonal] = useState({
    full_name: '', email: '', phone: '', location: '',
    linkedin: '', github: '', portfolio: '',
  })
  const [summary, setSummary] = useState('')
  const [experiences, setExperiences] = useState([{
    company: '', role: '', start_date: '', end_date: '', present: false, responsibilities: '',
  }])
  const [education, setEducation] = useState([{
    institution: '', degree: '', field: '', year: '',
  }])
  const [skills, setSkills] = useState('')
  const [skillTags, setSkillTags] = useState([])
  const [projects, setProjects] = useState([{
    name: '', description: '', tech_stack: '', github: '',
  }])
  const [certifications, setCertifications] = useState([{
    name: '', issuer: '', date: '', url: '',
  }])

  const addExp = () => setExperiences([...experiences, { company: '', role: '', start_date: '', end_date: '', present: false, responsibilities: '' }])
  const removeExp = (i) => setExperiences(experiences.filter((_, idx) => idx !== i))
  const updateExp = (i, field, val) => setExperiences(experiences.map((e, idx) => idx === i ? { ...e, [field]: val } : e))

  const addEdu = () => setEducation([...education, { institution: '', degree: '', field: '', year: '' }])
  const removeEdu = (i) => setEducation(education.filter((_, idx) => idx !== i))
  const updateEdu = (i, field, val) => setEducation(education.map((e, idx) => idx === i ? { ...e, [field]: val } : e))

  const addProj = () => setProjects([...projects, { name: '', description: '', tech_stack: '', github: '' }])
  const removeProj = (i) => setProjects(projects.filter((_, idx) => idx !== i))
  const updateProj = (i, field, val) => setProjects(projects.map((p, idx) => idx === i ? { ...p, [field]: val } : p))

  const addCert = () => setCertifications([...certifications, { name: '', issuer: '', date: '', url: '' }])
  const removeCert = (i) => setCertifications(certifications.filter((_, idx) => idx !== i))
  const updateCert = (i, field, val) => setCertifications(certifications.map((c, idx) => idx === i ? { ...c, [field]: val } : c))

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const val = skills.trim().replace(/,$/, '')
      if (val && !skillTags.includes(val)) {
        setSkillTags([...skillTags, val])
      }
      setSkills('')
    }
  }

  const removeSkill = (s) => setSkillTags(skillTags.filter((t) => t !== s))

  const validate = () => {
    if (step === 0 && !personal.full_name) return 'Full name is required.'
    if (step === 0 && !personal.email) return 'Email is required.'
    return null
  }

  const nextStep = () => {
    const err = validate()
    if (err) { setError(err); return }
    setError('')
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  const prevStep = () => {
    setError('')
    setStep((s) => Math.max(s - 1, 0))
  }

  const generateResume = async () => {
    setLoading(true)
    setError('')
    setResult(null)
    let interval = setInterval(() => setMsgIdx((i) => (i + 1) % LOADING_MESSAGES.length), 1800)
    try {
      const payload = {
        personal_info: personal,
        summary,
        experience: experiences,
        education,
        skills: skillTags,
        projects,
        certifications,
      }
      const res = await builderAPI.generate(payload)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Resume generation failed. Please try again.')
    } finally {
      clearInterval(interval)
      setLoading(false)
      setMsgIdx(0)
    }
  }

  const downloadResume = () => {
    if (!result?.content) return
    const blob = new Blob([result.content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${personal.full_name || 'resume'}_HireMatrix.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Step Indicator */}
      <div className="card p-4">
        <StepIndicator current={step} total={STEPS.length} labels={STEPS} />
      </div>

      {error && <ErrorMessage message={error} onDismiss={() => setError('')} />}

      {/* Step Content */}
      <div className="card p-6">
        {/* Step 0: Personal Info */}
        {step === 0 && (
          <div>
            <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-5">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="Full Name" name="full_name" value={personal.full_name} onChange={(e) => setPersonal({ ...personal, full_name: e.target.value })} placeholder="John Doe" required />
              <InputField label="Email" name="email" type="email" value={personal.email} onChange={(e) => setPersonal({ ...personal, email: e.target.value })} placeholder="john@example.com" required />
              <InputField label="Phone" name="phone" value={personal.phone} onChange={(e) => setPersonal({ ...personal, phone: e.target.value })} placeholder="+1 (555) 000-0000" />
              <InputField label="Location" name="location" value={personal.location} onChange={(e) => setPersonal({ ...personal, location: e.target.value })} placeholder="City, Country" />
              <InputField label="LinkedIn URL" name="linkedin" value={personal.linkedin} onChange={(e) => setPersonal({ ...personal, linkedin: e.target.value })} placeholder="linkedin.com/in/johndoe" />
              <InputField label="GitHub URL" name="github" value={personal.github} onChange={(e) => setPersonal({ ...personal, github: e.target.value })} placeholder="github.com/johndoe" />
              <div className="sm:col-span-2">
                <InputField label="Portfolio URL" name="portfolio" value={personal.portfolio} onChange={(e) => setPersonal({ ...personal, portfolio: e.target.value })} placeholder="johndoe.dev" />
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Summary */}
        {step === 1 && (
          <div>
            <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-2">Professional Summary</h3>
            <p className="text-xs text-gray-400 mb-4">
              💡 <strong>AI Tip:</strong> Write 2-3 sentences highlighting your experience, key skills, and career goal.
            </p>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Results-driven software engineer with 3+ years of experience building scalable web applications..."
              rows={8}
              className="input-field resize-none"
            />
          </div>
        )}

        {/* Step 2: Work Experience */}
        {step === 2 && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-[#2C2C2A] dark:text-white">Work Experience</h3>
              <button onClick={addExp} className="btn-outline text-xs flex items-center gap-1">
                <IconPlus size={13} /> Add
              </button>
            </div>
            <div className="space-y-5">
              {experiences.map((exp, i) => (
                <div key={i} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 space-y-3 relative">
                  {experiences.length > 1 && (
                    <button onClick={() => removeExp(i)} className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors">
                      <IconTrash size={15} />
                    </button>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Company</label>
                      <input className="input-field text-sm" value={exp.company} onChange={(e) => updateExp(i, 'company', e.target.value)} placeholder="Google" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Role</label>
                      <input className="input-field text-sm" value={exp.role} onChange={(e) => updateExp(i, 'role', e.target.value)} placeholder="Software Engineer" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Start Date</label>
                      <input className="input-field text-sm" type="month" value={exp.start_date} onChange={(e) => updateExp(i, 'start_date', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">End Date</label>
                      <input className="input-field text-sm" type="month" value={exp.end_date} onChange={(e) => updateExp(i, 'end_date', e.target.value)} disabled={exp.present} />
                      <label className="flex items-center gap-1.5 mt-1.5 cursor-pointer">
                        <input type="checkbox" checked={exp.present} onChange={(e) => updateExp(i, 'present', e.target.checked)} className="accent-[#185FA5]" />
                        <span className="text-xs text-gray-500">Present</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Key Responsibilities</label>
                    <textarea
                      className="input-field text-sm resize-none"
                      rows={3}
                      value={exp.responsibilities}
                      onChange={(e) => updateExp(i, 'responsibilities', e.target.value)}
                      placeholder="• Led development of...\n• Reduced load time by 40%..."
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Education */}
        {step === 3 && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-[#2C2C2A] dark:text-white">Education</h3>
              <button onClick={addEdu} className="btn-outline text-xs flex items-center gap-1">
                <IconPlus size={13} /> Add
              </button>
            </div>
            <div className="space-y-4">
              {education.map((edu, i) => (
                <div key={i} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 space-y-3 relative">
                  {education.length > 1 && (
                    <button onClick={() => removeEdu(i)} className="absolute top-3 right-3 text-gray-400 hover:text-red-500">
                      <IconTrash size={15} />
                    </button>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Institution</label>
                      <input className="input-field text-sm" value={edu.institution} onChange={(e) => updateEdu(i, 'institution', e.target.value)} placeholder="MIT" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Degree</label>
                      <input className="input-field text-sm" value={edu.degree} onChange={(e) => updateEdu(i, 'degree', e.target.value)} placeholder="B.Tech / B.Sc" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Field of Study</label>
                      <input className="input-field text-sm" value={edu.field} onChange={(e) => updateEdu(i, 'field', e.target.value)} placeholder="Computer Science" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Graduation Year</label>
                      <input className="input-field text-sm" value={edu.year} onChange={(e) => updateEdu(i, 'year', e.target.value)} placeholder="2024" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Skills */}
        {step === 4 && (
          <div>
            <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-2">Skills</h3>
            <p className="text-xs text-gray-400 mb-4">Type a skill and press Enter or comma to add it as a tag.</p>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              placeholder="e.g. Python, React, Docker..."
              className="input-field mb-3"
            />
            {skillTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skillTags.map((tag) => (
                  <span key={tag} className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/20 text-[#185FA5] dark:text-[#5BB8F5] border border-blue-200 dark:border-blue-800 text-xs px-3 py-1.5 rounded-full">
                    {tag}
                    <button onClick={() => removeSkill(tag)} className="text-blue-300 hover:text-red-400">
                      <IconTrash size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {skillTags.length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                No skills added yet. Start typing above.
              </div>
            )}
          </div>
        )}

        {/* Step 5: Projects */}
        {step === 5 && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-[#2C2C2A] dark:text-white">Projects</h3>
              <button onClick={addProj} className="btn-outline text-xs flex items-center gap-1">
                <IconPlus size={13} /> Add
              </button>
            </div>
            <div className="space-y-4">
              {projects.map((proj, i) => (
                <div key={i} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 space-y-3 relative">
                  {projects.length > 1 && (
                    <button onClick={() => removeProj(i)} className="absolute top-3 right-3 text-gray-400 hover:text-red-500">
                      <IconTrash size={15} />
                    </button>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Project Name</label>
                      <input className="input-field text-sm" value={proj.name} onChange={(e) => updateProj(i, 'name', e.target.value)} placeholder="E-commerce Platform" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tech Stack</label>
                      <input className="input-field text-sm" value={proj.tech_stack} onChange={(e) => updateProj(i, 'tech_stack', e.target.value)} placeholder="React, Node.js, MongoDB" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Description</label>
                      <textarea className="input-field text-sm resize-none" rows={2} value={proj.description} onChange={(e) => updateProj(i, 'description', e.target.value)} placeholder="Built a full-stack e-commerce platform with..." />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">GitHub Link</label>
                      <input className="input-field text-sm" value={proj.github} onChange={(e) => updateProj(i, 'github', e.target.value)} placeholder="github.com/johndoe/project" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 6: Certifications */}
        {step === 6 && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-[#2C2C2A] dark:text-white">Certifications</h3>
              <button onClick={addCert} className="btn-outline text-xs flex items-center gap-1">
                <IconPlus size={13} /> Add
              </button>
            </div>
            <div className="space-y-4">
              {certifications.map((cert, i) => (
                <div key={i} className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 space-y-3 relative">
                  {certifications.length > 1 && (
                    <button onClick={() => removeCert(i)} className="absolute top-3 right-3 text-gray-400 hover:text-red-500">
                      <IconTrash size={15} />
                    </button>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Certificate Name</label>
                      <input className="input-field text-sm" value={cert.name} onChange={(e) => updateCert(i, 'name', e.target.value)} placeholder="AWS Certified Developer" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Issuer</label>
                      <input className="input-field text-sm" value={cert.issuer} onChange={(e) => updateCert(i, 'issuer', e.target.value)} placeholder="Amazon Web Services" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Date</label>
                      <input className="input-field text-sm" type="month" value={cert.date} onChange={(e) => updateCert(i, 'date', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Certificate URL</label>
                      <input className="input-field text-sm" value={cert.url} onChange={(e) => updateCert(i, 'url', e.target.value)} placeholder="https://..." />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 7: Generate */}
        {step === 7 && (
          <div>
            <h3 className="font-semibold text-[#2C2C2A] dark:text-white mb-4">Review & Generate</h3>
            <div className="space-y-3 mb-6">
              {[
                { label: 'Name', value: personal.full_name },
                { label: 'Email', value: personal.email },
                { label: 'Skills', value: skillTags.join(', ') || '—' },
                { label: 'Experience', value: `${experiences.filter(e => e.company).length} position(s)` },
                { label: 'Education', value: `${education.filter(e => e.institution).length} entry(ies)` },
                { label: 'Projects', value: `${projects.filter(p => p.name).length} project(s)` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm py-2 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-gray-500 dark:text-gray-400">{label}</span>
                  <span className="font-medium text-[#2C2C2A] dark:text-white">{value || '—'}</span>
                </div>
              ))}
            </div>

            {loading ? (
              <LoadingSpinner message={LOADING_MESSAGES[msgIdx]} />
            ) : result ? (
              <div className="space-y-4">
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-4 py-3 flex items-center gap-2 text-green-700 dark:text-green-400 text-sm">
                  <IconCheck size={16} />
                  Resume generated successfully!
                </div>
                <div className="bg-gray-50 dark:bg-[#14181F] border border-gray-200 dark:border-gray-700 rounded-xl p-5 max-h-80 overflow-y-auto">
                  <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono leading-relaxed">
                    {result.content || JSON.stringify(result, null, 2)}
                  </pre>
                </div>
                <button onClick={downloadResume} className="btn-primary flex items-center gap-2 w-full justify-center">
                  <IconDownload size={16} />
                  Download Resume
                </button>
              </div>
            ) : (
              <button
                onClick={generateResume}
                className="btn-accent w-full flex items-center justify-center gap-2 py-3 text-base"
              >
                <IconRobot size={18} />
                Generate ATS Resume
              </button>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={prevStep}
          disabled={step === 0}
          className="btn-outline flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <IconChevronLeft size={16} />
          Previous
        </button>
        {step < STEPS.length - 1 && (
          <button onClick={nextStep} className="btn-primary flex items-center gap-2">
            Next
            <IconChevronRight size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
