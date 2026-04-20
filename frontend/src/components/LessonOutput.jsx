import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useState } from 'react'
import { Copy, Check, Download, RefreshCw, ChevronDown, Zap, RotateCcw } from 'lucide-react'
import { exportToPDF } from '../lib/export'

const REGEN_SUGGESTIONS = [
  'Make it more interactive with group activities',
  'Simplify language for struggling students',
  'Add more real-world examples and analogies',
  'Focus more on critical thinking and analysis',
  'Make it suitable for a substitute teacher',
  'Add more visual and demonstration ideas',
  'Extend for a 20-minute longer session',
]

function RegeneratePanel({ onRegenerate, loading }) {
  const [open, setOpen]   = useState(false)
  const [custom, setCustom] = useState('')

  const submit = (instruction) => {
    onRegenerate(instruction)
    setOpen(false)
    setCustom('')
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        disabled={loading}
        className="btn-secondary text-sm gap-2"
      >
        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        Regenerate
        <ChevronDown size={12} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>

      {open && (
        <div className="absolute top-full mt-2 left-0 z-20 card p-4 space-y-3 animate-fade-in"
          style={{ width: '340px', boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 30px rgba(0,255,136,0.05)' }}>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#00ff8877' }}>
            Choose a variation
          </p>
          <div className="flex flex-wrap gap-1.5">
            {REGEN_SUGGESTIONS.map(s => (
              <button
                key={s} onClick={() => submit(s)}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                style={{
                  background: 'rgba(0,255,136,0.05)',
                  color: '#4a7060',
                  border: '1px solid rgba(0,255,136,0.1)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(0,255,136,0.12)'
                  e.currentTarget.style.color = '#00ff88'
                  e.currentTarget.style.borderColor = 'rgba(0,255,136,0.3)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(0,255,136,0.05)'
                  e.currentTarget.style.color = '#4a7060'
                  e.currentTarget.style.borderColor = 'rgba(0,255,136,0.1)'
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text" value={custom}
              onChange={e => setCustom(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && custom.trim() && submit(custom)}
              placeholder="Custom instruction…"
              className="input-field text-sm py-2"
            />
            <button
              onClick={() => custom.trim() && submit(custom)}
              disabled={!custom.trim()}
              className="btn-primary px-4 py-2 text-sm"
            >
              <Zap size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function LessonOutput({ result, onRegenerate, loading, onReset }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.lesson_plan)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4"
        style={{ borderBottom: '1px solid rgba(0,255,136,0.08)' }}>
        <RegeneratePanel onRegenerate={onRegenerate} loading={loading} />
        <div className="flex items-center gap-2">
          <button onClick={handleCopy} className="btn-secondary text-sm gap-2">
            {copied
              ? <Check size={14} style={{ color: '#00ff88' }} />
              : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button onClick={() => exportToPDF(result.lesson_plan)} className="btn-secondary text-sm gap-2">
            <Download size={14} />
            PDF
          </button>
        </div>
      </div>

      {/* Content */}
      <div id="lesson-plan-content" className="lesson-markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {result.lesson_plan}
        </ReactMarkdown>
      </div>

      {/* Bottom toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4"
        style={{ borderTop: '1px solid rgba(0,255,136,0.08)' }}>
        <RegeneratePanel onRegenerate={onRegenerate} loading={loading} />
        <div className="flex gap-2">
          <button onClick={handleCopy} className="btn-secondary text-sm gap-2">
            {copied ? <Check size={14} style={{ color: '#00ff88' }} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button onClick={() => exportToPDF(result.lesson_plan)} className="btn-secondary text-sm gap-2">
            <Download size={14} />
            Export PDF
          </button>
          <button onClick={onReset} className="btn-secondary text-sm gap-2">
            <RotateCcw size={14} />
            New Lesson
          </button>
        </div>
      </div>
    </div>
  )
}
