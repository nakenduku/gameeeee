import AudioManager from '../audio/AudioManager'

/**
 * Comet/Star — Kepler parametric path
 * x(t) = x₀ + v·t·cos(θ)
 * y(t) = y₀ + v·t·sin(θ) + ½·k·t²
 */
export default class Comet extends Phaser.GameObjects.Container {
  constructor(scene) {
    const W = scene.scale.width
    const H = scene.scale.height

    // Spawn from screen edge
    const side = Math.floor(Math.random() * 3) // 0=top, 1=left, 2=right
    let sx, sy, theta

    if (side === 0) {
      sx = 50 + Math.random() * (W - 100); sy = -40
      theta = Math.PI / 2 + (Math.random() - 0.5) * 0.7
    } else if (side === 1) {
      sx = -40; sy = 60 + Math.random() * H * 0.45
      theta = (Math.random() - 0.5) * 0.6
    } else {
      sx = W + 40; sy = 60 + Math.random() * H * 0.45
      theta = Math.PI + (Math.random() - 0.5) * 0.6
    }

    super(scene, sx, sy)
    scene.add.existing(this)
    this.gameScene = scene

    // Kepler params
    this.x0 = sx; this.y0 = sy
    this.v = 55 + Math.random() * 45
    this.theta = theta
    this.k = 12 + Math.random() * 12
    this.pathT = 0

    this.alive = true
    this.radius = 20
    this.lifetime = 3.2
    this.age = 0

    // Particle tail
    this.particles = []
    this.MAX_PARTICLES = 80

    // "+3 PTS" badge
    this.badgeTxt = scene.add.text(0, -this.radius - 22, '+3 ⭐', {
      fontFamily: 'Orbitron',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#ffd700',
      stroke: '#000',
      strokeThickness: 2,
      shadow: { color: '#ffd700', blur: 8, fill: true },
    }).setOrigin(0.5)
    this.add(this.badgeTxt)

    // World-space tail graphics
    this.tailGfx = scene.add.graphics().setDepth(3)
    // Body graphics (child)
    this.bodyGfx = scene.add.graphics()
    this.add(this.bodyGfx)

    AudioManager.cometAppear()
  }

  preUpdate(time, delta) {
    if (!this.alive) return
    const dt = delta / 1000
    this.pathT += dt
    this.age += dt

    // Kepler motion — parabolic arc
    this.x = this.x0 + this.v * this.pathT * Math.cos(this.theta)
    this.y = this.y0 + this.v * this.pathT * Math.sin(this.theta) + 0.5 * this.k * this.pathT * this.pathT

    // Emit tail particle at current world position
    this.particles.push({ x: this.x, y: this.y, life: 1, size: 3 + Math.random() * 3 })
    if (this.particles.length > this.MAX_PARTICLES) this.particles.shift()

    // Age particles
    this.particles.forEach(p => { p.life -= dt * 1.1 })
    this.particles = this.particles.filter(p => p.life > 0)

    // Pulsing badge
    const pulse = 1 + 0.15 * Math.sin(time * 0.009)
    this.badgeTxt.setScale(pulse)

    this._drawBody(time)
    this._drawTail()

    // Expire
    const W = this.gameScene.scale.width, H = this.gameScene.scale.height
    if (this.age >= this.lifetime || this.x < -120 || this.x > W + 120 || this.y > H + 120 || this.y < -120) {
      this._expire()
    }
  }

  _drawBody(time) {
    const g = this.bodyGfx
    g.clear()
    const r = this.radius
    const pulse = 1 + 0.1 * Math.sin(time * 0.012)

    // Outer halo
    g.fillStyle(0xffd700, 0.12 * pulse)
    g.fillCircle(0, 0, r + 18)
    g.fillStyle(0xffd700, 0.08)
    g.fillCircle(0, 0, r + 30)

    // 5-pointed star body
    g.fillStyle(0xffd700, 1)
    g.lineStyle(1.5, 0xffaa00, 1)
    this._drawStarShape(g, 0, 0, r * 0.44, r, 5)

    // Inner bright core
    g.fillStyle(0xffffff, 0.9)
    g.fillCircle(0, 0, r * 0.24)

    // Central sparkle
    g.fillStyle(0xffeebb, 0.6)
    g.fillCircle(0, 0, r * 0.12)
  }

  _drawStarShape(g, cx, cy, innerR, outerR, points) {
    g.beginPath()
    for (let i = 0; i < points * 2; i++) {
      const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2
      const r = i % 2 === 0 ? outerR : innerR
      const px = cx + Math.cos(angle) * r
      const py = cy + Math.sin(angle) * r
      i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)
    }
    g.closePath()
    g.fillPath()
    g.strokePath()
  }

  _drawTail() {
    const g = this.tailGfx
    g.clear()
    this.particles.forEach(p => {
      const alpha = p.life * 0.75
      const sz = p.size * p.life
      g.fillStyle(0xffd700, alpha)
      g.fillCircle(p.x, p.y, sz)
      // Inner bright core of particle
      g.fillStyle(0xffffff, alpha * 0.4)
      g.fillCircle(p.x, p.y, sz * 0.4)
    })
  }

  hit() {
    if (!this.alive) return
    this.alive = false
    this.gameScene.onCometHit(this)
  }

  _expire() {
    if (!this.alive) return
    this.alive = false
    if (this.tailGfx && !this.tailGfx.destroyed) this.tailGfx.destroy()
    if (!this.destroyed) this.destroy()
  }

  destroy() {
    if (this.tailGfx && !this.tailGfx.destroyed) this.tailGfx.destroy()
    super.destroy()
  }
}
