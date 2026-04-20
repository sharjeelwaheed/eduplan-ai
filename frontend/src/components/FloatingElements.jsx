/* Unique floating ambient elements — education-themed, not stars */
import { useEffect, useState } from 'react'

const SUBJECTS = [
  { label: 'PHYSICS',         sub: 'Newton\'s Laws',        color: '#00ff88' },
  { label: 'CALCULUS',        sub: '∫ f(x) dx',             color: '#00c8ff' },
  { label: 'BIOLOGY',         sub: 'Cell Division',         color: '#88ff44' },
  { label: 'CHEMISTRY',       sub: 'H₂O · CO₂ · NaCl',     color: '#ffaa00' },
  { label: 'HISTORY',         sub: 'World War II',           color: '#ff6688' },
  { label: 'GEOMETRY',        sub: 'Pythagorean Theorem',   color: '#aa88ff' },
  { label: 'LITERATURE',      sub: 'Shakespeare',           color: '#00ffcc' },
  { label: 'COMPUTER SCI',    sub: 'Algorithms & Data',     color: '#44aaff' },
]

const MATH_SYMBOLS = ['∑', 'π', '∫', '∂', '∇', '∞', '√', 'Δ', 'λ', 'θ', 'α', 'β', 'γ', 'φ', '≈', '≡']

// Deterministic positions so they don't jump on re-render
const CARD_POSITIONS = [
  { x:  3, y: 12,  rotate: -8 },
  { x: 80, y:  8,  rotate:  6 },
  { x:  2, y: 45,  rotate: -5 },
  { x: 83, y: 42,  rotate:  9 },
  { x:  5, y: 75,  rotate: -7 },
  { x: 79, y: 70,  rotate:  4 },
  { x: 12, y: 88,  rotate: -3 },
  { x: 72, y: 86,  rotate:  7 },
]

const SYMBOL_POSITIONS = [
  { x: 22, y: 15, size: 22, delay: 0   },
  { x: 72, y: 20, size: 28, delay: 0.8 },
  { x: 15, y: 55, size: 18, delay: 1.6 },
  { x: 78, y: 55, size: 24, delay: 2.4 },
  { x: 25, y: 82, size: 20, delay: 3.2 },
  { x: 68, y: 80, size: 26, delay: 1.1 },
  { x: 45, y:  5, size: 16, delay: 2.0 },
  { x: 55, y: 92, size: 22, delay: 0.5 },
  { x:  8, y: 30, size: 20, delay: 3.8 },
  { x: 88, y: 25, size: 18, delay: 1.4 },
  { x: 10, y: 68, size: 24, delay: 2.9 },
  { x: 85, y: 65, size: 16, delay: 0.3 },
]

// Horizontal scan line that sweeps down slowly
function ScanLine() {
  return (
    <div
      className="fixed left-0 right-0 pointer-events-none"
      style={{ zIndex: 1, top: 0, height: '100vh', overflow: 'hidden' }}
    >
      <div style={{
        position: 'absolute',
        left: 0, right: 0,
        height: '1px',
        background: 'linear-gradient(90deg, transparent 0%, rgba(0,255,136,0.15) 30%, rgba(0,255,136,0.3) 50%, rgba(0,255,136,0.15) 70%, transparent 100%)',
        animation: 'scanDown 12s linear infinite',
      }} />
    </div>
  )
}

// Corner bracket decorations
function CornerBrackets() {
  const bracket = (pos) => (
    <div
      key={pos}
      className="fixed pointer-events-none"
      style={{
        ...pos,
        zIndex: 1,
        width: 40, height: 40,
        opacity: 0.15,
      }}
    >
      <svg viewBox="0 0 40 40" fill="none" style={{ width: '100%', height: '100%' }}>
        {pos.top !== undefined && pos.left !== undefined && <>
          <line x1="0" y1="0" x2="20" y2="0" stroke="#00ff88" strokeWidth="1.5"/>
          <line x1="0" y1="0" x2="0"  y2="20" stroke="#00ff88" strokeWidth="1.5"/>
        </>}
        {pos.top !== undefined && pos.right !== undefined && <>
          <line x1="40" y1="0" x2="20" y2="0" stroke="#00ff88" strokeWidth="1.5"/>
          <line x1="40" y1="0" x2="40" y2="20" stroke="#00ff88" strokeWidth="1.5"/>
        </>}
        {pos.bottom !== undefined && pos.left !== undefined && <>
          <line x1="0" y1="40" x2="20" y2="40" stroke="#00ff88" strokeWidth="1.5"/>
          <line x1="0" y1="40" x2="0"  y2="20" stroke="#00ff88" strokeWidth="1.5"/>
        </>}
        {pos.bottom !== undefined && pos.right !== undefined && <>
          <line x1="40" y1="40" x2="20" y2="40" stroke="#00ff88" strokeWidth="1.5"/>
          <line x1="40" y1="40" x2="40" y2="20" stroke="#00ff88" strokeWidth="1.5"/>
        </>}
      </svg>
    </div>
  )

  return <>
    {bracket({ top: 16, left: 12 })}
    {bracket({ top: 16, right: 12 })}
    {bracket({ bottom: 16, left: 12 })}
    {bracket({ bottom: 16, right: 12 })}
  </>
}

// Floating subject mini-cards
function FloatingCards() {
  return (
    <>
      {SUBJECTS.map((s, i) => {
        const pos = CARD_POSITIONS[i]
        const floatDuration = 6 + (i % 4)
        const floatDelay    = -(i * 1.3)
        return (
          <div
            key={s.label}
            className="fixed pointer-events-none select-none"
            style={{
              left: `${pos.x}%`,
              top:  `${pos.y}%`,
              zIndex: 1,
              animation: `floatY ${floatDuration}s ease-in-out ${floatDelay}s infinite`,
              transform: `rotate(${pos.rotate}deg)`,
            }}
          >
            <div style={{
              padding: '6px 10px',
              borderRadius: 8,
              background: 'rgba(6,14,26,0.75)',
              border: `1px solid ${s.color}22`,
              backdropFilter: 'blur(8px)',
              minWidth: 100,
            }}>
              <div style={{ fontSize: 9, fontWeight: 700, color: s.color, letterSpacing: '0.08em', opacity: 0.7 }}>
                {s.label}
              </div>
              <div style={{ fontSize: 10, color: '#2a4838', marginTop: 2, whiteSpace: 'nowrap' }}>
                {s.sub}
              </div>
            </div>
          </div>
        )
      })}
    </>
  )
}

// Floating math/science symbols
function FloatingSymbols() {
  return (
    <>
      {SYMBOL_POSITIONS.map((pos, i) => (
        <div
          key={i}
          className="fixed pointer-events-none select-none"
          style={{
            left: `${pos.x}%`,
            top:  `${pos.y}%`,
            zIndex: 1,
            fontSize: pos.size,
            fontWeight: 300,
            color: '#00ff88',
            opacity: 0,
            animation: `symbolFade 8s ease-in-out ${pos.delay}s infinite`,
            fontFamily: 'serif',
          }}
        >
          {MATH_SYMBOLS[i % MATH_SYMBOLS.length]}
        </div>
      ))}
    </>
  )
}

// Pulsing hexagonal grid overlay (very subtle)
function HexGrid() {
  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0, opacity: 0.018 }}>
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="hex" x="0" y="0" width="56" height="48" patternUnits="userSpaceOnUse">
            <polygon
              points="28,2 52,14 52,34 28,46 4,34 4,14"
              fill="none" stroke="#00ff88" strokeWidth="0.8"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hex)" />
      </svg>
    </div>
  )
}

export default function FloatingElements() {
  return (
    <>
      <HexGrid />
      <ScanLine />
      <CornerBrackets />
      <FloatingCards />
      <FloatingSymbols />
    </>
  )
}
