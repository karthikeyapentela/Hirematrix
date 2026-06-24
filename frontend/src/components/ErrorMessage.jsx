import React, { useState } from 'react'
import { IconAlertCircle, IconX } from '@tabler/icons-react'

export default function ErrorMessage({ message, onDismiss }) {
  const [visible, setVisible] = useState(true)

  if (!visible || !message) return null

  const handleDismiss = () => {
    setVisible(false)
    if (onDismiss) onDismiss()
  }

  // Format the error message if it's an object or array (e.g., Pydantic validation error list)
  let displayMessage = message
  if (typeof message === 'object') {
    if (Array.isArray(message)) {
      displayMessage = message
        .map((err) => {
          if (err && typeof err === 'object') {
            const field = err.loc ? err.loc.filter(l => l !== 'body').join(' ➔ ') : ''
            return `${field ? field + ': ' : ''}${err.msg || JSON.stringify(err)}`
          }
          return String(err)
        })
        .join(', ')
    } else {
      displayMessage = message.detail || message.message || JSON.stringify(message)
    }
  }

  return (
    <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg px-4 py-3">
      <IconAlertCircle size={18} className="mt-0.5 flex-shrink-0" />
      <span className="text-sm flex-1">{displayMessage}</span>
      <button
        onClick={handleDismiss}
        className="flex-shrink-0 text-red-400 hover:text-red-600 transition-colors"
      >
        <IconX size={16} />
      </button>
    </div>
  )
}
