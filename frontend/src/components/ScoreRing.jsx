// Reusable score ring SVG component
export default function ScoreRing({ score, size = 120, strokeWidth = 10, label = 'Score' }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clampedScore = Math.min(100, Math.max(0, score || 0))
  const offset = circumference - (clampedScore / 100) * circumference

  const getColor = (s) => {
    if (s >= 75) return '#1D9E75'
    if (s >= 50) return '#F59E0B'
    return '#EF4444'
  }

  const color = getColor(clampedScore)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-gray-100 dark:text-gray-800"
          />
          {/* Progress arc */}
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
            style={{ transition: 'stroke-dashoffset 1.2s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-[#2C2C2A] dark:text-white" style={{ color }}>
            {clampedScore}
          </span>
          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">/100</span>
        </div>
      </div>
      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</span>
    </div>
  )
}
