import { useEffect, useRef } from 'react'

export default function NeuralCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    let animId

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Sparse nodes — more on the edges, leaving centre clear for content
    const count = Math.floor((window.innerWidth * window.innerHeight) / 22000)
    const nodes = Array.from({ length: Math.min(count, 55) }, () => ({
      x:  Math.random() * window.innerWidth,
      y:  Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r:  Math.random() * 1.5 + 0.5,
      pulse: Math.random() * Math.PI * 2,
    }))

    // A few "hub" nodes that pulse brighter
    const hubs = nodes.slice(0, 5)

    const draw = (t) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      nodes.forEach(n => {
        n.x += n.vx
        n.y += n.vy
        n.pulse += 0.018
        if (n.x < 0 || n.x > canvas.width)  n.vx *= -1
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1
      })

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < 160) {
            const alpha = (1 - d / 160) * 0.07
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = `rgba(0,255,136,${alpha})`
            ctx.lineWidth = 0.6
            ctx.stroke()
          }
        }
      }

      // Draw nodes
      nodes.forEach(n => {
        const isHub = hubs.includes(n)
        const glow  = isHub ? 0.5 + 0.5 * Math.sin(n.pulse) : 0.2
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r * (isHub ? 1.8 : 1), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(0,255,136,${glow})`
        ctx.fill()

        if (isHub) {
          ctx.beginPath()
          ctx.arc(n.x, n.y, n.r * 5 * (0.5 + 0.5 * Math.sin(n.pulse)), 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(0,255,136,${0.04 * glow})`
          ctx.lineWidth = 1
          ctx.stroke()
        }
      })

      // Slowly moving "data packet" along a random edge each frame
      const a = nodes[Math.floor(t / 80) % nodes.length]
      const b = nodes[(Math.floor(t / 80) + 1) % nodes.length]
      if (a && b) {
        const progress = (t % 80) / 80
        const px = a.x + (b.x - a.x) * progress
        const py = a.y + (b.y - a.y) * progress
        ctx.beginPath()
        ctx.arc(px, py, 2, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(0,255,136,0.7)'
        ctx.fill()
        const gradient = ctx.createRadialGradient(px, py, 0, px, py, 8)
        gradient.addColorStop(0, 'rgba(0,255,136,0.2)')
        gradient.addColorStop(1, 'transparent')
        ctx.beginPath()
        ctx.arc(px, py, 8, 0, Math.PI * 2)
        ctx.fillStyle = gradient
        ctx.fill()
      }

      animId = requestAnimationFrame(draw)
    }

    animId = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0, opacity: 0.9 }}
    />
  )
}
