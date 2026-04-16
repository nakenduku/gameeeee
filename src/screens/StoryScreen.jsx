import { useState, useRef, useEffect } from 'react'
import styles from '../styles/StoryScreen.module.css'

const STORY_PAGES = [
  {
    title: 'The Night Before',
    text: '11PM. Differential equations everywhere. Eyes too heavy to fight. You whisper — "why does this even matter…" and fall asleep on your textbook.',
    drawScene: (ctx, w, h, t) => drawPage1(ctx, w, h, t),
  },
  {
    title: 'Inside The Math',
    text: 'You wake up. But you\'re not at your desk. You\'re floating. In space. A voice crackles through your helmet — "You made it. I knew you would." It\'s Papa. The greatest space defender Earth ever had. The one who never came back.',
    drawScene: (ctx, w, h, t) => drawPage2(ctx, w, h, t),
  },
  {
    title: 'His Secret',
    text: 'A journal floats toward you. Papa\'s handwriting. Pages of differential equations. His voice — "Every asteroid follows a path. Learn the equation. Predict the path. Shoot before it\'s too late. I didn\'t make it. But you will."',
    drawScene: (ctx, w, h, t) => drawPage3(ctx, w, h, t),
  },
  {
    title: 'Your Turn',
    text: 'Asteroids appear on the horizon. Equations glow on your visor. Papa\'s voice fades — "The math will guide you. Don\'t just solve it. LIVE it." The fate of Earth. Inside a dream. Guided by Papa\'s equations.',
    drawScene: (ctx, w, h, t) => drawPage4(ctx, w, h, t),
    isLast: true,
  },
]

// ---- Scene drawing functions ----

function drawStars(ctx, w, h, t, count = 80) {
  ctx.save()
  for (let i = 0; i < count; i++) {
    const x = ((i * 137.5 + t * 0.02 * (i % 3 + 1)) % w + w) % w
    const y = ((i * 97.3 + t * 0.01 * (i % 2 + 0.5)) % h + h) % h
    const r = (i % 3 + 1) * 0.5
    const alpha = 0.4 + 0.6 * Math.sin(t * 0.002 + i)
    ctx.globalAlpha = alpha
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawGlowText(ctx, text, x, y, color, size, alpha = 1) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.font = `${size}px "Share Tech Mono", monospace`
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 12
  ctx.fillText(text, x, y)
  ctx.restore()
}

function drawPage1(ctx, w, h, t) {
  // Desk scene
  const cx = w / 2
  // Desk
  ctx.save()
  ctx.fillStyle = '#3d2b1f'
  ctx.fillRect(cx - 100, h * 0.55, 200, 15)
  // Papers
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#f0e6cc'
    ctx.globalAlpha = 0.85
    ctx.save()
    ctx.translate(cx - 70 + i * 35, h * 0.48)
    ctx.rotate((-0.2 + i * 0.1))
    ctx.fillRect(-25, -18, 50, 36)
    // Equations on paper
    ctx.globalAlpha = 0.8
    ctx.shadowColor = '#00f5ff'
    ctx.shadowBlur = 8 + 4 * Math.sin(t * 0.003 + i)
    ctx.font = '7px "Share Tech Mono", monospace'
    ctx.fillStyle = '#00f5ff'
    ctx.fillText('d²x/dt²', -20, -5)
    ctx.fillText('= -αx', -20, 4)
    ctx.fillText('-β(dx/dt)', -20, 13)
    ctx.restore()
  }
  // Boy sleeping
  ctx.globalAlpha = 1
  // Body
  ctx.fillStyle = '#4a90d9'
  ctx.beginPath()
  ctx.ellipse(cx, h * 0.48, 22, 14, 0, 0, Math.PI * 2)
  ctx.fill()
  // Head
  ctx.fillStyle = '#f5c5a3'
  ctx.beginPath()
  ctx.arc(cx + 20, h * 0.47, 16, 0, Math.PI * 2)
  ctx.fill()
  // Zzz
  ctx.font = '10px Orbitron'
  ctx.fillStyle = '#ffffff'
  ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 0.004)
  ctx.fillText('z', cx + 38, h * 0.44)
  ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 0.004 + 1)
  ctx.fillText('zz', cx + 48, h * 0.40)
  ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 0.004 + 2)
  ctx.fillText('zzz', cx + 60, h * 0.36)
  // Clock
  ctx.globalAlpha = 1
  ctx.strokeStyle = '#888'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx - 85, h * 0.42, 16, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.font = '8px "Share Tech Mono"'
  ctx.fillText('11:00', cx - 97, h * 0.43)
  ctx.restore()
}

function drawPage2(ctx, w, h, t) {
  const cx = w / 2, cy = h / 2
  // Astronaut floating
  const float = Math.sin(t * 0.002) * 8
  ctx.save()
  ctx.translate(cx, cy - 20 + float)
  // Body suit
  ctx.fillStyle = '#e8e8e8'
  ctx.beginPath()
  ctx.ellipse(0, 10, 28, 35, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#aaa'
  ctx.lineWidth = 2
  ctx.stroke()
  // Helmet
  ctx.fillStyle = '#1a1a2e'
  ctx.beginPath()
  ctx.arc(0, -22, 24, 0, Math.PI * 2)
  ctx.fill()
  // Visor
  const grad = ctx.createRadialGradient(-5, -25, 2, 0, -22, 18)
  grad.addColorStop(0, 'rgba(0,245,255,0.5)')
  grad.addColorStop(1, 'rgba(0,50,100,0.8)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.ellipse(0, -22, 16, 14, 0, 0, Math.PI * 2)
  ctx.fill()
  // Arms
  ctx.strokeStyle = '#ccc'
  ctx.lineWidth = 10
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-28, 0)
  ctx.lineTo(-45, 18 + Math.sin(t * 0.003) * 5)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(28, 0)
  ctx.lineTo(45, 18 + Math.sin(t * 0.003 + 1) * 5)
  ctx.stroke()
  // Golden glow
  ctx.shadowColor = '#ffd700'
  ctx.shadowBlur = 40 + 20 * Math.sin(t * 0.002)
  ctx.globalAlpha = 0.15
  ctx.fillStyle = '#ffd700'
  ctx.beginPath()
  ctx.arc(0, 0, 60, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawPage3(ctx, w, h, t) {
  const cx = w / 2
  // Floating journal
  const float = Math.sin(t * 0.002) * 6
  ctx.save()
  ctx.translate(cx, h * 0.45 + float)
  // Book
  ctx.fillStyle = '#2c1810'
  ctx.fillRect(-55, -40, 110, 75)
  ctx.strokeStyle = '#8B4513'
  ctx.lineWidth = 3
  ctx.strokeRect(-55, -40, 110, 75)
  // Page lines with equations
  const eqs = ['d²x/dt² = -αx - β(dx/dt)', 'y\' = ω₁y', 'RK4: k₁ = f(t,y)', '∫F·dt = impulse', 'x(t) = A·sin(ωt+φ)']
  for (let i = 0; i < 5; i++) {
    const glowA = 0.5 + 0.5 * Math.sin(t * 0.004 + i * 0.8)
    ctx.globalAlpha = glowA
    ctx.shadowColor = '#00f5ff'
    ctx.shadowBlur = 8
    ctx.font = '6px "Share Tech Mono"'
    ctx.fillStyle = '#00f5ff'
    ctx.fillText(eqs[i], -48, -22 + i * 14)
    // Particles drifting off
    if (Math.random() < 0.3) {
      ctx.globalAlpha = 0.4
      ctx.fillStyle = '#00f5ff'
      ctx.beginPath()
      ctx.arc(-48 + Math.random() * 96 + (t * 0.3) % 30, -22 + i * 14 - 5 - Math.random() * 15, 1, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()
}

function drawPage4(ctx, w, h, t) {
  const cx = w / 2
  // Multiple asteroids approaching
  for (let i = 0; i < 4; i++) {
    const ax = 80 + i * (w / 5)
    const ay = h * 0.25 + Math.sin(t * 0.002 + i) * 20
    drawAsteroidShape(ctx, ax, ay, 20 + i * 5, t + i * 100)
  }
  // Visor HUD overlay
  ctx.save()
  ctx.strokeStyle = '#00f5ff'
  ctx.lineWidth = 1.5
  ctx.globalAlpha = 0.4 + 0.2 * Math.sin(t * 0.003)
  // HUD lines
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.moveTo(20, h * 0.55 + i * 15)
    ctx.lineTo(w * 0.4, h * 0.55 + i * 15)
    ctx.stroke()
  }
  ctx.font = '9px "Share Tech Mono"'
  ctx.fillStyle = '#00f5ff'
  ctx.fillText('α=0.3 β=0.04 ω=0.8', 22, h * 0.58)
  ctx.fillText('TRAJECTORY LOCK...', 22, h * 0.65)
  ctx.restore()
}

function drawAsteroidShape(ctx, x, y, r, t) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(t * 0.001)
  const pts = 8
  ctx.beginPath()
  for (let i = 0; i < pts; i++) {
    const angle = (i / pts) * Math.PI * 2
    const jitter = 0.7 + 0.3 * Math.sin(i * 2.3)
    const rx = Math.cos(angle) * r * jitter
    const ry = Math.sin(angle) * r * jitter
    i === 0 ? ctx.moveTo(rx, ry) : ctx.lineTo(rx, ry)
  }
  ctx.closePath()
  ctx.fillStyle = '#8b5e3c'
  ctx.shadowColor = '#ff4400'
  ctx.shadowBlur = 12
  ctx.fill()
  ctx.strokeStyle = '#ff6622'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.restore()
}

// ---- Component ----

export default function StoryScreen({ onDone }) {
  const [page, setPage] = useState(0)
  const [fadeKey, setFadeKey] = useState(0)
  const [animT, setAnimT] = useState(0)
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const startRef = useRef(Date.now())

  const isLast = page === STORY_PAGES.length - 1

  // Animation loop
  useEffect(() => {
    let raf
    const loop = () => {
      const t = Date.now() - startRef.current
      setAnimT(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const w = canvas.width
    const h = canvas.height

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, h)
    bg.addColorStop(0, '#000814')
    bg.addColorStop(1, '#001233')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    drawStars(ctx, w, h, animT)
    STORY_PAGES[page].drawScene(ctx, w, h, animT)
  }, [animT, page])

  const goNext = () => {
    if (isLast) {
      onDone()
    } else {
      setPage(p => p + 1)
      setFadeKey(k => k + 1)
    }
  }

  return (
    <div className={styles.story}>
      {/* Skip button */}
      <button className={styles.skip} onClick={onDone}>SKIP ✕</button>

      {/* Canvas illustration */}
      <div className={styles.canvasWrap}>
        <canvas ref={canvasRef} className={styles.canvas} width={400} height={260} />
      </div>

      {/* Text content */}
      <div key={fadeKey} className={`${styles.textBox} fade-in`}>
        <div className={styles.pageNum}>{page + 1} / {STORY_PAGES.length}</div>
        <h2 className={`${styles.pageTitle} glow-cyan`}>{STORY_PAGES[page].title}</h2>
        <p className={styles.pageText}>{STORY_PAGES[page].text}</p>
      </div>

      {/* Progress dots */}
      <div className={styles.dots}>
        {STORY_PAGES.map((_, i) => (
          <div key={i} className={`${styles.dot} ${i === page ? styles.dotActive : ''}`} />
        ))}
      </div>

      {/* Next button */}
      <button className={`btn-primary ${styles.nextBtn} ${isLast ? styles.readyBtn : ''}`} onClick={goNext}>
        {isLast ? "I'M READY →" : "NEXT →"}
      </button>
    </div>
  )
}
