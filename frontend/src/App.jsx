import { useState, useRef } from 'react'
import { GraduationCap, Sparkles, AlertCircle, Zap, BookOpen, Award, ArrowLeft, RotateCcw } from 'lucide-react'
import LessonForm from './components/LessonForm'
import LessonOutput from './components/LessonOutput'
import LoadingSkeleton from './components/LoadingSkeleton'
import NeuralCanvas from './components/NeuralCanvas'
import FloatingElements from './components/FloatingElements'
import { generateLesson, regenerateLesson } from './lib/api'

function Orb() {
  return (
    <div className="animate-float mx-auto" style={{ width: 240, height: 240, position: 'relative' }}>
      {/* Outer ambient glow */}
      <div style={{
        position: 'absolute', inset: -60,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,255,136,0.10) 0%, transparent 65%)',
        animation: 'glowPulse 3s ease-in-out infinite',
        pointerEvents: 'none',
      }} />

      {/* Globe SVG */}
      <svg viewBox="0 0 240 240" width="240" height="240" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          {/* Sphere gradient */}
          <radialGradient id="sphereGrad" cx="38%" cy="32%" r="65%">
            <stop offset="0%"   stopColor="#00ff88" stopOpacity="0.55" />
            <stop offset="40%"  stopColor="#00884422" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#00220e" stopOpacity="0.8" />
          </radialGradient>
          {/* Highlight */}
          <radialGradient id="highlight" cx="35%" cy="28%" r="35%">
            <stop offset="0%"  stopColor="#ccffe9" stopOpacity="0.45" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
          {/* Clip to circle */}
          <clipPath id="globe-clip">
            <circle cx="120" cy="120" r="88" />
          </clipPath>
        </defs>

        {/* Base sphere */}
        <circle cx="120" cy="120" r="88" fill="url(#sphereGrad)" />

        {/* Grid lines clipped inside sphere */}
        <g clipPath="url(#globe-clip)" stroke="#00ff88" strokeWidth="0.6" fill="none" opacity="0.18">
          {/* Latitude lines */}
          {[-60,-40,-20,0,20,40,60].map(lat => {
            const y = 120 + (lat / 90) * 88
            const r = Math.sqrt(Math.max(0, 88*88 - (y-120)*(y-120)))
            return r > 1 ? <ellipse key={lat} cx="120" cy={y} rx={r} ry={r * 0.32} /> : null
          })}
          {/* Longitude lines */}
          {[0,30,60,90,120,150].map(lon => (
            <ellipse
              key={lon}
              cx="120" cy="120"
              rx={88 * Math.abs(Math.cos(lon * Math.PI / 180))}
              ry="88"
              transform={`rotate(${lon} 120 120)`}
            />
          ))}
        </g>

        {/* Surface shimmer highlight */}
        <circle cx="120" cy="120" r="88" fill="url(#highlight)" />

        {/* Outer ring */}
        <circle cx="120" cy="120" r="88" fill="none" stroke="#00ff88" strokeWidth="1" opacity="0.35" />

        {/* Spinning orbital ring (perspective ellipse) */}
        <ellipse cx="120" cy="120" rx="110" ry="28" fill="none" stroke="#00ff88" strokeWidth="1" opacity="0.25"
          style={{ animation: 'orbSpin 8s linear infinite', transformOrigin: '120px 120px' }} />

        {/* Bright dot on orbit */}
        <circle r="4" fill="#00ff88" opacity="0.9"
          style={{ filter: 'drop-shadow(0 0 6px #00ff88)', animation: 'orbSpin 8s linear infinite', transformOrigin: '120px 120px' }}>
          <animateMotion dur="8s" repeatCount="indefinite">
            <mpath href="#orbitPath" />
          </animateMotion>
        </circle>
        <path id="orbitPath" d="M 10,120 a110,28 0 1,1 220,0 a110,28 0 1,1 -220,0" fill="none" />
      </svg>
    </div>
  )
}

function StepBadge({ number, label, active, done }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '6px 14px', borderRadius: 99,
      fontSize: 13, fontWeight: 500,
      transition: 'all 0.3s',
      background: done   ? 'rgba(0,255,136,0.12)'
                : active ? 'rgba(0,255,136,0.07)'
                         : 'rgba(255,255,255,0.04)',
      border: `1px solid ${done ? 'rgba(0,255,136,0.4)' : active ? 'rgba(0,255,136,0.25)' : 'rgba(255,255,255,0.1)'}`,
      color: done   ? '#00ff88'
           : active ? '#7dffc0'
                    : 'rgba(255,255,255,0.45)',
    }}>
      <span style={{
        width: 20, height: 20, borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 700,
        background: done   ? '#00ff88'
                  : active ? 'rgba(0,255,136,0.2)'
                           : 'rgba(255,255,255,0.08)',
        color: done ? '#020810' : active ? '#00ff88' : 'rgba(255,255,255,0.45)',
      }}>
        {done ? '✓' : number}
      </span>
      {label}
    </div>
  )
}

function ErrorBanner({ message, onClose }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl border border-red-500/20 bg-red-500/5 animate-fade-in">
      <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-red-400">Generation failed</p>
        <p className="text-xs text-red-400/70 mt-0.5">{message}</p>
      </div>
      <button onClick={onClose} className="text-red-400/60 hover:text-red-400 text-lg leading-none transition-colors">×</button>
    </div>
  )
}

const FEATURES = [
  { icon: BookOpen, label: "Bloom's Taxonomy",   desc: "Cognitively aligned content" },
  { icon: Zap,      label: 'Instant Results',    desc: 'Generated in seconds'        },
  { icon: Award,    label: '5 Teaching Styles',  desc: 'Tailored to your approach'   },
  { icon: Sparkles, label: 'PDF Export',          desc: 'Print-ready lesson plans'    },
]

export default function App() {
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState(null)
  const [result,      setResult]      = useState(null)
  const [lastPayload, setLastPayload] = useState(null)
  const outputRef = useRef(null)

  const step = result ? 3 : loading ? 2 : 1

  const handleReset = () => {
    setResult(null)
    setError(null)
    setLoading(false)
    setLastPayload(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToOutput = () => {
    setTimeout(() => outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
  }

  const handleGenerate = async (payload) => {
    setLoading(true)
    setError(null)
    setResult(null)
    setLastPayload(payload)
    try {
      const data = await generateLesson(payload)
      setResult(data)
      scrollToOutput()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerate = async (instruction) => {
    if (!lastPayload) return
    setLoading(true)
    setError(null)
    try {
      const data = await regenerateLesson(lastPayload, instruction)
      setResult(data)
      scrollToOutput()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#020810' }}>
      <NeuralCanvas />
      <FloatingElements />

      {/* ── Header ────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-white/5 relative"
        style={{ background: 'rgba(2,8,16,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#00ff88,#008844)', boxShadow: '0 0 18px #00ff8844' }}>
              <GraduationCap size={20} className="text-dark-900" style={{ color: '#020810' }} />
            </div>
            <div>
              <span className="font-bold text-white text-lg leading-none tracking-tight">
                EduPlan <span style={{ color: '#00ff88' }}>AI</span>
              </span>
              <div className="text-xs leading-none mt-0.5" style={{ color: '#4a9070' }}>
                Intelligent Lesson Generator
              </div>
            </div>
          </div>

          {/* Back button — only when result/loading */}
          {(result || loading) && (
            <button
              onClick={handleReset}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '7px 16px', borderRadius: 99,
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                background: 'rgba(0,255,136,0.07)',
                border: '1px solid rgba(0,255,136,0.25)',
                color: '#00ff88', transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,255,136,0.15)'; e.currentTarget.style.boxShadow = '0 0 16px rgba(0,255,136,0.15)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,255,136,0.07)'; e.currentTarget.style.boxShadow = 'none' }}
            >
              <ArrowLeft size={14} />
              New Lesson
            </button>
          )}

          {/* Step indicators */}
          <div className="hidden sm:flex items-center gap-2">
            <StepBadge number={1} label="Details" active={step === 1} done={step > 1} />
            <div className="w-4 h-px" style={{ background: step > 1 ? '#00ff8840' : '#ffffff10' }} />
            <StepBadge number={2} label="Generating" active={step === 2} done={step > 2} />
            <div className="w-4 h-px" style={{ background: step > 2 ? '#00ff8840' : '#ffffff10' }} />
            <StepBadge number={3} label="Ready" active={step === 3} done={false} />
          </div>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      {!result && !loading && (
        <section className="relative overflow-hidden py-20 px-4" style={{ zIndex: 2 }}>
          {/* Background radial */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(0,255,136,0.06) 0%, transparent 70%)' }} />

          <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
            <Orb />

            <div>
              <h1 className="text-5xl sm:text-6xl font-black tracking-tighter text-white leading-none mb-4">
                Build Perfect
                <span className="block neon-text">Lesson Plans</span>
              </h1>
              <p className="text-lg max-w-lg mx-auto" style={{ color: '#4a7060' }}>
                Describe your class. Get a fully structured, classroom-ready lesson plan
                aligned to your teaching style in seconds.
              </p>
            </div>

            {/* Feature chips */}
            <div className="flex flex-wrap justify-center gap-3">
              {FEATURES.map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl card">
                  <Icon size={15} style={{ color: '#00ff88' }} />
                  <div className="text-left">
                    <div className="text-sm font-semibold text-white leading-none">{label}</div>
                    <div className="text-xs leading-none mt-0.5" style={{ color: '#3a5848' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Main ──────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 relative" style={{ zIndex: 2 }}>
        <div className={`gap-8 ${result || loading
          ? 'grid grid-cols-1 lg:grid-cols-[420px_1fr]'
          : 'flex justify-center'
        }`}>

          {/* Form panel */}
          <div className="w-full min-w-0 lg:max-w-[480px]">
            <div className="card p-8">
              <h2 className="text-base font-bold text-white mb-7 flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold"
                  style={{ background: 'rgba(0,255,136,0.12)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.2)' }}>1</span>
                Lesson Details
              </h2>
              <LessonForm onSubmit={handleGenerate} loading={loading} />
            </div>
          </div>

          {/* Output panel */}
          {(loading || result || error) && (
            <div ref={outputRef} className="min-w-0 space-y-4 animate-fade-in">
              {error && <ErrorBanner message={error} onClose={() => setError(null)} />}
              <div className="card p-6">
                {loading ? (
                  <LoadingSkeleton />
                ) : result ? (
                  <>
                    <h2 className="text-base font-bold text-white mb-5 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
                        style={{ background: 'rgba(0,255,136,0.12)', color: '#00ff88' }}>✓</span>
                      Your Lesson Plan
                    </h2>
                    <LessonOutput result={result} onRegenerate={handleRegenerate} loading={loading} onReset={handleReset} />
                  </>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer className="border-t py-5 px-4 text-center" style={{ borderColor: 'rgba(0,255,136,0.06)' }}>
        <span className="text-xs" style={{ color: '#1a3028' }}>
          EduPlan AI · Built for educators, powered by AI
        </span>
      </footer>
    </div>
  )
}
