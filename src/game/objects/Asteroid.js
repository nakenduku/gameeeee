import AudioManager from '../audio/AudioManager'

/**
 * Asteroid — Damped Lissajous ODE motion with RK4 solver
 * d²x/dt² = -α·x - β·(dx/dt) + A·cos(ω₁t)
 * d²y/dt² = -δ·y - β·(dy/dt) + B·sin(ω₂t)
 */
export default class Asteroid extends Phaser.GameObjects.Container {
  constructor(scene, x, y, params = {}) {
    super(scene, x, y)
    scene.add.existing(this)
    this.gameScene = scene

    // Randomize ODE params around level baseline
    this.alpha  = params.alpha + (Math.random() - 0.5) * 0.08
    this.beta   = params.beta  + (Math.random() - 0.5) * 0.004
    this.A      = params.A     + (Math.random() - 0.5) * 5
    this.B      = params.A * (0.8 + Math.random() * 0.4)
    this.omega1 = params.omega + (Math.random() - 0.5) * 0.25
    this.omega2 = params.omega * (0.85 + Math.random() * 0.3)
    this.delta  = this.alpha * (0.9 + Math.random() * 0.2)
    this.level  = params.level || 1

    // State vector: [x, vx, y, vy]
    this.state = [0, (Math.random() - 0.5) * 2.5, 0, (Math.random() - 0.5) * 2.5]
    this.odeT = Math.random() * 60

    // Origin — ODE produces offset from here
    this.cx = x
    this.cy = y

    // Trail: ring buffer of world positions
    this.trail = []
    this.TRAIL_LEN = 80

    // Timer countdown
    this.timeLeft = 5.0
    this.alive = true
    this.radius = 24 + Math.random() * 8
    this.rotSpeed = (Math.random() - 0.5) * 0.025
    this.warningPlayed = false

    // Seeded shape vertices for consistent rocky look
    const pts = 9
    this._verts = []
    for (let i = 0; i < pts; i++) {
      const angle = (i / pts) * Math.PI * 2
      const jitter = 0.68 + 0.32 * (Math.sin(i * 2.3 + 1.7))
      this._verts.push({ a: angle, j: jitter })
    }

    this._buildChildGraphics()
  }

  _buildChildGraphics() {
    // Asteroid body
    this.bodyGfx = this.scene.add.graphics()
    this.add(this.bodyGfx)

    // Timer text above asteroid
    this.timerTxt = this.scene.add.text(0, -this.radius - 20, '5.0', {
      fontFamily: 'Share Tech Mono',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#00ff88',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5)
    this.add(this.timerTxt)

    // ODE equation text (floating beside trail)
    const eq = `d²x/dt²=-${this.alpha.toFixed(1)}x-${this.beta.toFixed(3)}(dx/dt)`
    this.eqTxt = this.scene.add.text(this.radius + 6, -4, eq, {
      fontFamily: 'Share Tech Mono',
      fontSize: '8px',
      color: '#00f5ff',
      stroke: '#000014',
      strokeThickness: 1,
      alpha: 0.65,
    }).setOrigin(0)
    this.add(this.eqTxt)
  }

  /** RK4 integrator — one step of size dt (seconds) */
  _rk4(dt) {
    const f = ([x, vx, y, vy], t) => {
      const ax = -this.alpha * x - this.beta * vx + this.A * Math.cos(this.omega1 * t)
      const ay = -this.delta  * y - this.beta * vy + this.B * Math.sin(this.omega2 * t)
      return [vx, ax, vy, ay]
    }
    const [x, vx, y, vy] = this.state
    const t = this.odeT
    const k1 = f(this.state, t)
    const s2 = [x + k1[0]*dt/2, vx + k1[1]*dt/2, y + k1[2]*dt/2, vy + k1[3]*dt/2]
    const k2 = f(s2, t + dt/2)
    const s3 = [x + k2[0]*dt/2, vx + k2[1]*dt/2, y + k2[2]*dt/2, vy + k2[3]*dt/2]
    const k3 = f(s3, t + dt/2)
    const s4 = [x + k3[0]*dt, vx + k3[1]*dt, y + k3[2]*dt, vy + k3[3]*dt]
    const k4 = f(s4, t + dt)

    this.state = [
      x  + (k1[0] + 2*k2[0] + 2*k3[0] + k4[0]) * dt / 6,
      vx + (k1[1] + 2*k2[1] + 2*k3[1] + k4[1]) * dt / 6,
      y  + (k1[2] + 2*k2[2] + 2*k3[2] + k4[2]) * dt / 6,
      vy + (k1[3] + 2*k2[3] + 2*k3[3] + k4[3]) * dt / 6,
    ]
    this.odeT += dt
  }

  preUpdate(time, delta) {
    if (!this.alive) return

    const dt = delta / 1000
    const W = this.gameScene.scale.width
    const H = this.gameScene.scale.height
    const margin = this.radius + 20

    // RK4 step scales up by level to increase simulated physics speed
    this._rk4(dt * (1.5 + this.level * 0.3))

    // Compute world position
    const [ox, vx, oy, vy] = this.state
    let wx = this.cx + ox * 3.2
    let wy = this.cy + oy * 2.0

    // Bounce — reverse velocity component on edge hit
    if (wx < margin)          { this.state[0] = (margin - this.cx) / 3.2; this.state[1] *= -0.7 }
    if (wx > W - margin)      { this.state[0] = (W - margin - this.cx) / 3.2; this.state[1] *= -0.7 }
    if (wy < margin + 65)     { this.state[2] = (margin + 65 - this.cy) / 2.0; this.state[3] *= -0.7 }
    if (wy > H * 0.58)        { this.state[2] = (H * 0.58 - this.cy) / 2.0; this.state[3] *= -0.7 }

    this.x = Phaser.Math.Clamp(this.cx + this.state[0] * 3.2, margin, W - margin)
    this.y = Phaser.Math.Clamp(this.cy + this.state[2] * 2.0, margin + 65, H * 0.58)

    // Trail ring buffer
    this.trail.push({ x: this.x, y: this.y })
    if (this.trail.length > this.TRAIL_LEN) this.trail.shift()

    // Tumble rotation
    this.rotation += this.rotSpeed

    // Countdown
    this.timeLeft -= dt
    if (this.timeLeft < 0) this.timeLeft = 0

    // Draw body
    this._drawBody()

    // Timer display
    const warn = this.timeLeft <= 2
    this.timerTxt.setText(this.timeLeft.toFixed(1))
    this.timerTxt.setColor(warn ? '#ff0044' : '#00ff88')
    this.timerTxt.setFontSize(warn ? '14px' : '12px')

    if (warn && !this.warningPlayed) {
      this.warningPlayed = true
      AudioManager.timerWarning()
    }
    // Pulse when warning
    if (warn) {
      const pulse = 1 + 0.18 * Math.sin(time * 0.018)
      this.timerTxt.setScale(pulse)
    }

    // Timeout
    if (this.timeLeft <= 0) this._onTimeout()
  }

  _drawBody() {
    const g = this.bodyGfx
    g.clear()
    const r = this.radius

    // Outer glow
    g.fillStyle(0xff4400, 0.12)
    g.fillCircle(0, 0, r + 14)
    g.fillStyle(0xff6622, 0.06)
    g.fillCircle(0, 0, r + 24)

    // Main rocky body
    g.lineStyle(2.5, 0xff6622, 1)
    g.fillStyle(0x7a4a28, 1)
    g.beginPath()
    this._verts.forEach((v, i) => {
      const px = Math.cos(v.a) * r * v.j
      const py = Math.sin(v.a) * r * v.j
      if (i === 0) g.moveTo(px, py)
      else g.lineTo(px, py)
    })
    g.closePath()
    g.fillPath()
    g.strokePath()

    // Surface highlight (lighter upper-left)
    g.lineStyle(1.5, 0xcc7744, 0.6)
    this._verts.slice(0, 4).forEach((v, i, arr) => {
      if (i < arr.length - 1) {
        const px1 = Math.cos(v.a) * r * v.j * 0.7
        const py1 = Math.sin(v.a) * r * v.j * 0.7
        const px2 = Math.cos(arr[i+1].a) * r * arr[i+1].j * 0.7
        const py2 = Math.sin(arr[i+1].a) * r * arr[i+1].j * 0.7
        g.lineBetween(px1, py1, px2, py2)
      }
    })

    // Edge glow rim
    g.lineStyle(3, 0xff4400, 0.5)
    g.beginPath()
    this._verts.forEach((v, i) => {
      const px = Math.cos(v.a) * r * v.j
      const py = Math.sin(v.a) * r * v.j
      if (i === 0) g.moveTo(px, py)
      else g.lineTo(px, py)
    })
    g.closePath()
    g.strokePath()
  }

  /** Called by GameScene.update() to draw glowing dotted trail onto the shared trailGraphics */
  drawTrail(graphics) {
    if (this.trail.length < 3) return
    const g = graphics

    for (let i = 2; i < this.trail.length; i++) {
      if (i % 3 !== 0) continue  // Every 3rd point = dotted
      const t = i / this.trail.length
      const alpha = t * 0.9
      const size  = 1.5 + t * 1.5

      g.fillStyle(0x00f5ff, alpha)
      // Draw dot along path midpoint
      const p = this.trail[i]
      g.fillCircle(p.x, p.y, size)
    }
  }

  _onTimeout() {
    if (!this.alive) return
    this.alive = false
    this.gameScene.onAsteroidMissed(this)
  }

  hit() {
    if (!this.alive) return
    this.alive = false
    this.gameScene.onAsteroidHit(this)
  }
}
