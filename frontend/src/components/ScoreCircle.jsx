import React, { useEffect, useState } from 'react'

export default function ScoreCircle({ score = 0, size = 120, strokeWidth = 8, label = '' }) {
  const [animated, setAnimated] = useState(0)
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clampedScore = Math.max(0, Math.min(100, score))
  const offset = circumference - (animated / 100) * circumference

  const color =
    clampedScore >= 70
      ? '#1D9E75'
      : clampedScore >= 40
      ? '#F59E0B'
      : '#EF4444'

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(clampedScore), 100)
    return () => clearTimeout(timer)
  }, [clampedScore])

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: 'rotate(-90deg)' }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          className="dark:stroke-gray-700"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
        />
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          style={{
            transform: `rotate(90deg)`,
            transformOrigin: `${size / 2}px ${size / 2}px`,
            fontSize: size * 0.22,
            fontWeight: 700,
            fill: color,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {Math.round(animated)}
        </text>
      </svg>
      {label && (
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium text-center">
          {label}
        </span>
      )}
    </div>
  )
}
