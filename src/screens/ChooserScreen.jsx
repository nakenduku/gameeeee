import { useState, useRef, useEffect } from 'react'
import styles from '../styles/ChooserScreen.module.css'

const SHOOTERS = [
  {
    id: 'cannon',
    label: 'CANNON',
    theme: '#00f5ff',
    badge: null,
    desc: 'Rotates to aim. Fast reload.',
    draw: drawCannon,
  },
  {
    id: 'astronaut',
    label: 'ASTRONAUT',
    theme: '#ff6b35',
    badge: '★ RECOMMENDED',
    desc: 'Walking animation. Versatile aim.',
    draw: drawAstronaut,
  },
  {
    id: 'turret',
    label: 'TURRET',
    theme: '#9b59b6',
    badge: null,
    desc: 'Energy burst. Charging beam.',
    draw: drawTurret,
  },
]

function drawCannon(ctx, w, h, t, selected) {
  const cx = w / 2, cy = h / 2 + 10
  const angle = Math.sin(t * 0.0015) * (Math.PI / 2.2)
  ctx.save()
  ctx.translate(cx, cy)
  // Base platform
  ctx.fillStyle = '#1a2a3a'
  ctx.strokeStyle = '#00f5ff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(0, 20, 32, 12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  // Wheels
  for (let side of [-20, 20]) {
    ctx.fillStyle = '#444'
    ctx.strokeStyle = '#00f5ff'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(side, 24, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
  // Body
  ctx.fillStyle = '#2a4a6a'
  ctx.strokeStyle = '#00f5ff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.rect(-18, 0, 36, 22)
  ctx.fill()
  ctx.stroke()
  // Barrel
  ctx.save()
  ctx.rotate(angle)
  ctx.fillStyle = '#00c8e0'
  ctx.strokeStyle = '#00f5ff'
  ctx.lineWidth = 2
  ctx.shadowColor = '#00f5ff'
  ctx.shadowBlur = selected ? 20 : 8
  ctx.fillRect(-6, -44, 12, 44)
  ctx.strokeRect(-6, -44, 12, 44)
  // Barrel tip ring
  ctx.fillStyle = '#00f5ff'
  ctx.fillRect(-8, -46, 16, 6)
  ctx.restore()
  // Center pivot
  ctx.fillStyle = '#00f5ff'
  ctx.beginPath()
  ctx.arc(0, 0, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawAstronaut(ctx, w, h, t, selected) {
  const cx = w / 2, cy = h / 2 + 5
  const walk = Math.sin(t * 0.006) * 4
  ctx.save()
  ctx.translate(cx, cy)
  // Legs
  const legL = Math.sin(t * 0.006) * 8
  ctx.strokeStyle = '#e0e0e0'
  ctx.lineWidth = 8
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-8, 18)
  ctx.lineTo(-10 + legL, 38)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(8, 18)
  ctx.lineTo(10 - legL, 38)
  ctx.stroke()
  // Feet
  ctx.fillStyle = '#888'
  ctx.beginPath()
  ctx.ellipse(-10 + legL, 38, 8, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(10 - legL, 38, 8, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  // Body suit
  ctx.fillStyle = '#d0d0d0'
  ctx.strokeStyle = '#aaa'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.ellipse(0, 10, 22, 18, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  // Left arm (static)
  ctx.strokeStyle = '#c0c0c0'
  ctx.lineWidth = 9
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-22, 2)
  ctx.lineTo(-32, 16)
  ctx.stroke()
  // Right arm (gun arm — rotates to aim up)
  const aimAngle = -0.8 + Math.sin(t * 0.003) * 0.15
  ctx.save()
  ctx.translate(22, 2)
  ctx.rotate(aimAngle)
  ctx.strokeStyle = '#c0c0c0'
  ctx.lineWidth = 9
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(18, 0)
  ctx.stroke()
  // Gun
  ctx.fillStyle = '#ff6b35'
  ctx.shadowColor = '#ff6b35'
  ctx.shadowBlur = selected ? 20 : 8
  ctx.fillRect(14, -5, 22, 9)
  ctx.fillStyle = '#ffaa00'
  ctx.fillRect(34, -3, 8, 5)
  ctx.restore()
  // Helmet dome
  ctx.fillStyle = '#1a1a2e'
  ctx.strokeStyle = '#888'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, -16, 20, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  // Visor
  const vg = ctx.createRadialGradient(-3, -18, 2, 0, -16, 14)
  vg.addColorStop(0, 'rgba(255,140,50,0.6)')
  vg.addColorStop(1, 'rgba(100,40,0,0.8)')
  ctx.fillStyle = vg
  ctx.beginPath()
  ctx.ellipse(0, -16, 12, 10, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawTurret(ctx, w, h, t, selected) {
  const cx = w / 2, cy = h / 2 + 15
  const charge = (Math.sin(t * 0.004) + 1) / 2
  ctx.save()
  ctx.translate(cx, cy)
  // Base platform
  const baseGrad = ctx.createLinearGradient(-40, 0, 40, 25)
  baseGrad.addColorStop(0, '#2a0a3a')
  baseGrad.addColorStop(1, '#1a0520')
  ctx.fillStyle = baseGrad
  ctx.strokeStyle = '#9b59b6'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-40, 0)
  ctx.lineTo(-30, 25)
  ctx.lineTo(30, 25)
  ctx.lineTo(40, 0)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  // Energy crystals
  for (let i = -1; i <= 1; i++) {
    ctx.fillStyle = `rgba(155,89,182,${0.3 + charge * 0.5})`
    ctx.shadowColor = '#9b59b6'
    ctx.shadowBlur = 10 + charge * 20
    ctx.beginPath()
    ctx.moveTo(i * 25, 0)
    ctx.lineTo(i * 25 - 6, 18)
    ctx.lineTo(i * 25 + 6, 18)
    ctx.closePath()
    ctx.fill()
  }
  // Barrel
  ctx.fillStyle = '#4a0a6a'
  ctx.strokeStyle = '#9b59b6'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.rect(-10, -50, 20, 50)
  ctx.fill()
  ctx.stroke()
  // Charging glow on barrel
  ctx.fillStyle = `rgba(155,89,182,${charge * 0.8})`
  ctx.shadowColor = '#9b59b6'
  ctx.shadowBlur = selected ? 30 + charge * 30 : 10 + charge * 20
  ctx.beginPath()
  ctx.ellipse(0, -50, 10, 6, 0, 0, Math.PI * 2)
  ctx.fill()
  // Rotating saw rim
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + t * 0.004
    const rx = Math.cos(angle) * 28
    const ry = Math.sin(angle) * 8
    ctx.fillStyle = '#666'
    ctx.beginPath()
    ctx.moveTo(rx, 12 + ry)
    ctx.lineTo(rx + 5, 12 + ry - 3)
    ctx.lineTo(rx + 5, 12 + ry + 3)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

export default function ChooserScreen({ onChoose }) {
  const [selected, setSelected] = useState(null)
  const [animT, setAnimT] = useState(0)
  const [hovered, setHovered] = useState(null)
  const canvasRefs = useRef([null, null, null])
  const startRef = useRef(Date.now())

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

  useEffect(() => {
    SHOOTERS.forEach((shooter, i) => {
      const canvas = canvasRefs.current[i]
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      const w = canvas.width, h = canvas.height
      ctx.clearRect(0, 0, w, h)
      const isSelected = selected === shooter.id
      const isHovered = hovered === shooter.id
      // Background
      const bg = ctx.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, `${shooter.theme}08`)
      bg.addColorStop(1, '#000814')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      // Draw character
      shooter.draw(ctx, w, h, animT, isSelected || isHovered)
    })
  }, [animT, selected, hovered])

  return (
    <div className={styles.chooser}>
      {/* Stars background */}
      <div className={styles.starsCanvas}>
        {[...Array(60)].map((_, i) => (
          <div key={i} className={styles.star} style={{
            left: `${(i * 137.5) % 100}%`,
            top: `${(i * 97.3) % 100}%`,
            width: `${(i % 3 + 1) * 1.5}px`,
            height: `${(i % 3 + 1) * 1.5}px`,
            opacity: 0.3 + (i % 5) * 0.1,
            animationDelay: `${(i % 10) * 0.3}s`,
          }} />
        ))}
      </div>

      <div className={styles.corner + ' corner-bracket tl'} />
      <div className={styles.corner + ' corner-bracket tr'} />
      <div className={styles.corner + ' corner-bracket bl'} />
      <div className={styles.corner + ' corner-bracket br'} />

      <h1 className={`${styles.title} glow-cyan`}>CHOOSE YOUR DEFENDER</h1>
      <p className={styles.subtitle}>SELECT YOUR WEAPON AGAINST THE ASTEROID STORM</p>

      <div className={styles.cards}>
        {SHOOTERS.map((shooter, i) => (
          <div
            key={shooter.id}
            className={`${styles.card} ${selected === shooter.id ? styles.cardSelected : ''}`}
            style={{ '--theme': shooter.theme }}
            onClick={() => setSelected(shooter.id)}
            onMouseEnter={() => setHovered(shooter.id)}
            onMouseLeave={() => setHovered(null)}
            onTouchStart={() => setHovered(shooter.id)}
            onTouchEnd={() => setHovered(null)}
          >
            {shooter.badge && (
              <div className={styles.badge}>{shooter.badge}</div>
            )}
            <canvas
              ref={el => canvasRefs.current[i] = el}
              width={160}
              height={160}
              className={styles.cardCanvas}
            />
            <div className={styles.cardLabel} style={{ color: shooter.theme }}>
              {shooter.label}
            </div>
            <div className={styles.cardDesc}>{shooter.desc}</div>
            {selected === shooter.id && (
              <div className={styles.selectedCheck}>✓ SELECTED</div>
            )}
          </div>
        ))}
      </div>

      {selected && (
        <button
          className={`btn-primary ${styles.launchBtn} fade-in`}
          onClick={() => onChoose(selected)}
        >
          LAUNCH MISSION →
        </button>
      )}
    </div>
  )
}
