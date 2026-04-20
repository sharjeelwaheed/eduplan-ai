const BASE = (import.meta.env.VITE_API_URL || '') + '/api'

export async function fetchProviders() {
  const res = await fetch(`${BASE}/providers`)
  if (!res.ok) throw new Error('Failed to fetch providers')
  return res.json()
}

export async function generateLesson(payload) {
  const res = await fetch(`${BASE}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Server error' }))
    throw new Error(err.detail || 'Failed to generate lesson plan')
  }
  return res.json()
}

export async function regenerateLesson(payload, instruction) {
  const res = await fetch(`${BASE}/regenerate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, regenerate_instruction: instruction }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Server error' }))
    throw new Error(err.detail || 'Failed to regenerate lesson plan')
  }
  return res.json()
}
