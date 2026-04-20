import { useState } from 'react'
import { BookOpen, Clock, GraduationCap, Layers, Sparkles, ChevronDown, SlidersHorizontal } from 'lucide-react'

const SUBJECTS = [
  'Mathematics','Physics','Chemistry','Biology','English',
  'History','Geography','Computer Science','Art','Music',
  'Physical Education','Economics','Psychology','Environmental Science',
  'Literature','Other',
]

const STYLES = [
  { value: 'Interactive',      label: 'Interactive',  desc: 'Group activities & Q&A',       emoji: '🙌' },
  { value: 'Lecture',          label: 'Lecture',       desc: 'Structured explanation',        emoji: '📢' },
  { value: 'Story-Based',      label: 'Story',         desc: 'Narrative journey',             emoji: '📖' },
  { value: 'Inquiry-Based',    label: 'Inquiry',       desc: 'Question-led discovery',        emoji: '🔍' },
  { value: 'Flipped Classroom',label: 'Flipped',       desc: 'Pre-watch + in-class practice', emoji: '🔄' },
]

const DURATIONS = [30, 40, 45, 50, 60, 75, 90, 120]

const GRADE_LABELS = {
  1:'Grade 1',2:'Grade 2',3:'Grade 3',4:'Grade 4',
  5:'Grade 5',6:'Grade 6',7:'Grade 7',8:'Grade 8',
  9:'Grade 9',10:'Grade 10',11:'Grade 11',12:'Grade 12',
}

function GradeSlider({ value, onChange }) {
  const level =
    value <= 3  ? 'Early Primary' :
    value <= 5  ? 'Elementary'    :
    value <= 8  ? 'Middle School' :
    value <= 10 ? 'High School'   : 'Senior High'

  return (
    <div>
      <label className="label flex items-center gap-1.5">
        <GraduationCap size={14} style={{ color: '#00ff88' }} />
        Grade Level
      </label>
      <div className="flex items-center gap-4">
        <input
          type="range" min={1} max={12} value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ accentColor: '#00ff88' }}
        />
        <div className="text-right min-w-[96px]">
          <span className="font-bold text-white text-sm">{GRADE_LABELS[value]}</span>
          <div className="text-xs mt-0.5" style={{ color: '#00ff8877' }}>{level}</div>
        </div>
      </div>
    </div>
  )
}

function StyleCard({ style, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(style.value)}
      className="flex flex-col items-start p-3.5 rounded-xl border-2 transition-all duration-150 text-left"
      style={{
        borderColor: selected ? '#00ff88' : 'rgba(0,255,136,0.1)',
        background: selected ? 'rgba(0,255,136,0.08)' : 'rgba(6,14,26,0.6)',
        boxShadow: selected ? '0 0 16px rgba(0,255,136,0.15)' : 'none',
      }}
    >
      <span className="text-xl mb-2">{style.emoji}</span>
      <span className="text-sm font-semibold" style={{ color: selected ? '#00ff88' : '#94a3b8' }}>
        {style.label}
      </span>
      <span className="text-xs leading-tight mt-1" style={{ color: '#3a5040' }}>
        {style.desc}
      </span>
    </button>
  )
}

export default function LessonForm({ onSubmit, loading }) {
  const [form, setForm] = useState({
    subject: '', customSubject: '', topic: '',
    grade: 9, duration: 45, style: 'Interactive',
    additional_notes: '',
  })
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [errors, setErrors] = useState({})

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }))
    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }))
  }

  const validate = () => {
    const e = {}
    const subject = form.subject === 'Other' ? form.customSubject : form.subject
    if (!subject.trim())              e.subject = 'Subject is required'
    if (!form.topic.trim())           e.topic   = 'Topic is required'
    if (form.topic.trim().length < 3) e.topic   = 'Topic must be at least 3 characters'
    return e
  }

  const handleSubmit = e => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    const subject = form.subject === 'Other' ? form.customSubject : form.subject
    onSubmit({
      subject, topic: form.topic, grade: form.grade,
      duration: form.duration, style: form.style,
      preferred_llm: 'auto',
      additional_notes: form.additional_notes || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">

      {/* Subject */}
      <div>
        <label className="label flex items-center gap-1.5">
          <BookOpen size={14} style={{ color: '#00ff88' }} />
          Subject
        </label>
        <div className="relative">
          <select
            value={form.subject}
            onChange={e => set('subject', e.target.value)}
            className="input-field appearance-none pr-10"
            style={errors.subject ? { borderColor: '#f87171' } : {}}
          >
            <option value="" style={{ background: '#060e1a' }}>Select a subject…</option>
            {SUBJECTS.map(s => <option key={s} value={s} style={{ background: '#060e1a' }}>{s}</option>)}
          </select>
          <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#00ff8866' }} />
        </div>
        {form.subject === 'Other' && (
          <input
            type="text" placeholder="Enter your subject…"
            value={form.customSubject}
            onChange={e => set('customSubject', e.target.value)}
            className="input-field mt-2"
          />
        )}
        {errors.subject && <p className="text-xs mt-1" style={{ color: '#f87171' }}>{errors.subject}</p>}
      </div>

      {/* Topic */}
      <div>
        <label className="label flex items-center gap-1.5">
          <Layers size={14} style={{ color: '#00ff88' }} />
          Lesson Topic
        </label>
        <input
          type="text"
          placeholder="e.g. Newton's Laws, Photosynthesis, World War II…"
          value={form.topic}
          onChange={e => set('topic', e.target.value)}
          className="input-field"
          style={errors.topic ? { borderColor: '#f87171' } : {}}
        />
        {errors.topic && <p className="text-xs mt-1" style={{ color: '#f87171' }}>{errors.topic}</p>}
      </div>

      {/* Grade */}
      <GradeSlider value={form.grade} onChange={v => set('grade', v)} />

      {/* Duration */}
      <div>
        <label className="label flex items-center gap-1.5">
          <Clock size={14} style={{ color: '#00ff88' }} />
          Duration
        </label>
        <div className="grid grid-cols-4 gap-2.5">
          {DURATIONS.map(d => (
            <button
              key={d} type="button"
              onClick={() => set('duration', d)}
              className="py-3 rounded-xl text-sm font-semibold transition-all duration-150"
              style={{
                background:  form.duration === d ? 'rgba(0,255,136,0.12)' : 'rgba(6,14,26,0.8)',
                color:       form.duration === d ? '#00ff88' : '#4a6080',
                border:      `1px solid ${form.duration === d ? 'rgba(0,255,136,0.4)' : 'rgba(0,255,136,0.07)'}`,
                boxShadow:   form.duration === d ? '0 0 12px rgba(0,255,136,0.12)' : 'none',
              }}
            >
              {d}m
            </button>
          ))}
        </div>
      </div>

      {/* Teaching Style */}
      <div>
        <label className="label flex items-center gap-1.5">
          <Sparkles size={14} style={{ color: '#00ff88' }} />
          Teaching Style
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          {STYLES.map(s => (
            <StyleCard key={s.value} style={s} selected={form.style === s.value} onClick={v => set('style', v)} />
          ))}
        </div>
      </div>

      {/* Advanced */}
      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced(v => !v)}
          className="flex items-center gap-1.5 text-xs font-medium transition-colors"
          style={{ color: showAdvanced ? '#00ff88' : '#2a4838' }}
        >
          <SlidersHorizontal size={13} />
          Additional Notes
          <ChevronDown size={12} style={{ transform: showAdvanced ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
        </button>
        {showAdvanced && (
          <textarea
            rows={3}
            placeholder="e.g. Students have covered basic algebra. Focus on real-world applications…"
            value={form.additional_notes}
            onChange={e => set('additional_notes', e.target.value)}
            className="input-field mt-3 resize-none text-sm"
          />
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full justify-center text-base py-4"
      >
        {loading ? (
          <>
            <span className="w-5 h-5 border-2 border-dark-900/30 border-t-dark-900 rounded-full animate-spin" />
            Generating…
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Generate Lesson Plan
          </>
        )}
      </button>
    </form>
  )
}
