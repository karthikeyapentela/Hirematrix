import React from 'react'

export default function LoadingSpinner({ message = '' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-gray-700" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#185FA5] animate-spin" />
      </div>
      {message && (
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium animate-pulse">
          {message}
        </p>
      )}
    </div>
  )
}
