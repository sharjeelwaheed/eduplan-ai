const messages = [
  'Analyzing curriculum structure…',
  'Applying Bloom\'s Taxonomy…',
  'Crafting learning objectives…',
  'Building activities and examples…',
  'Finalizing your lesson plan…',
]

export default function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      {/* Status */}
      <div className="flex items-center gap-3">
        <div className="relative w-8 h-8 flex-shrink-0">
          <div className="absolute inset-0 rounded-full border border-neon-400/20 animate-ping" />
          <div className="w-8 h-8 rounded-full border-2 border-t-neon-400 border-neon-400/10 animate-spin" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Generating your lesson plan</p>
          <p className="text-xs mt-0.5 animate-pulse" style={{ color: '#00ff8866' }}>
            EduPlan AI is crafting a personalized plan…
          </p>
        </div>
      </div>

      {/* Skeleton blocks */}
      <div className="space-y-4">
        <div className="shimmer h-7 w-3/4 rounded-xl" />
        <div className="shimmer h-4 w-full rounded-lg" />
        <div className="shimmer h-4 w-5/6 rounded-lg" />
        <div className="shimmer h-4 w-4/5 rounded-lg" />
      </div>

      <div className="shimmer h-28 rounded-xl" />

      {[1, 2, 3, 4].map(i => (
        <div key={i} className="space-y-2.5">
          <div className="shimmer h-5 rounded-lg" style={{ width: `${30 + i * 8}%` }} />
          <div className="shimmer h-3.5 w-full rounded" />
          <div className="shimmer h-3.5 rounded" style={{ width: `${70 + i * 4}%` }} />
          <div className="shimmer h-3.5 rounded" style={{ width: `${55 + i * 6}%` }} />
        </div>
      ))}

      {/* Steps */}
      <div className="space-y-2 pt-2">
        {messages.map((msg, i) => (
          <div key={msg} className="flex items-center gap-2.5 text-xs"
            style={{ color: i === 2 ? '#00ff88' : i < 2 ? '#00ff8844' : '#1a3028', animationDelay: `${i * 0.4}s` }}>
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: i === 2 ? '#00ff88' : i < 2 ? '#00ff8844' : '#0f1f20',
                       boxShadow: i === 2 ? '0 0 8px #00ff88' : 'none' }} />
            {msg}
          </div>
        ))}
      </div>
    </div>
  )
}
