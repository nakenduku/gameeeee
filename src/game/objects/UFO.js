import AudioManager from '../audio/AudioManager'

/**
 * UFO — Lissajous parametric path, scary visuals, laser, disguise mechanic
 * x(t) = cx + A·sin(ω₁t + φ)
 * y(t) = cy + B·sin(ω₂t)
 */
export default class UFO extends Phaser.GameObjects.Container {
  constructor(scene, cx, cy) {
    super(scene, cx, cy)
    scene.add.existing(this)
    this.gameScene = scene

    // Lissajous path params
    this.pathCX = cx
    this.pathCY = cy
    this.A = 150 + Math.random() * 70
    this.B = 75  + Math.random() * 40
    this.omega1 = 0.7 + Math.random() * 0.7
    this.omega2 = this.omega1 * (1.3 + Math.random() * 0.4)
    this.phi = Math.random() * Math.PI * 2
    this.t = Math.random() * Math.PI * 2

    // State
    this.alive = true
    this.radius = 30
    this.laserTimer = 3 + Math.random() * 2
    this.laserCharging = false
    this.laserChargeT = 0
    this.CHARGE_DUR = 0.7
    this.laserVisible = false
    this.laserDuration = 0
    this.laserX = cx

    // Disguise
    this.canDisguise = false
    this.disguised = false
    this.flickering = false
    this.flickerTimer = 0

    // Shape vertices for jagged disc
    const n = 14
    this._rimVerts = []
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2
      const jagged = i % 2 === 0 ? 1 : 0.78
      this._rimVerts.push({ a: angle, j: jagged })
    }

    // Child graphics
    this.bodyGfx = scene.add.graphics()
    this.add(this.bodyGfx)

    this.laserGfx = scene.add.graphics()  // Laser drawn in WORLD space
    scene.add.existing(this.laserGfx)
    this.laserGfx.setDepth(12)

    // Warning label
    this.warningTxt = scene.add.text(0, -this.radius - 16, '⚠ DANGER', {
      fontFamily: 'Orbitron',
      fontSize: '9px',
      fontStyle: 'bold',
      color: '#ff0000',
      stroke: '#000',
      strokeThickness: 2,
      shadow: { color: '#ff0000', blur: 8, fill: true },
    }).setOrigin(0.5)
    this.add(this.warningTxt)
  }

  enableDisguise() {
    this.canDisguise = true
    this.scene.time.delayedCall(5000 + Math.random() * 5000, () => {
      if (this.alive) this._startDisguise()
    })
  }

  _startDisguise() {
    if (!this.canDisguise || !this.alive) return
    this.disguised = true
    this.warningTxt.setVisible(false)
    // After 1.5s, start flickering and reveal
    this.scene.time.delayedCall(1500, () => {
      if (this.alive && this.disguised) {
        this.flickering = true
        this.flickerTimer = 0.5
      }
    })
  }

  _endDisguise() {
    this.disguised = false
    this.flickering = false
    this.setVisible(true)
    this.warningTxt.setVisible(true)
    // Schedule next disguise in 10-14s
    if (this.alive) {
      this.scene.time.delayedCall(10000 + Math.random() * 4000, () => {
        if (this.alive) this._startDisguise()
      })
    }
  }

  preUpdate(time, delta) {
    if (!this.alive) return
    const dt = delta / 1000
    this.t += dt

    const W = this.gameScene.scale.width
    const H = this.gameScene.scale.height

    // Lissajous position
    this.x = Phaser.Math.Clamp(
      this.pathCX + this.A * Math.sin(this.omega1 * this.t + this.phi),
      44, W - 44
    )
    this.y = Phaser.Math.Clamp(
      this.pathCY + this.B * Math.sin(this.omega2 * this.t),
      80, H * 0.52
    )

    // Flicker disguise reveal
    if (this.flickering) {
      this.flickerTimer -= dt
      const show = Math.floor(this.flickerTimer * 14) % 2 === 0
      this.setVisible(show)
      if (this.flickerTimer <= 0) {
        this.setVisible(true)
        this._endDisguise()
      }
    }

    // Laser logic
    this.laserTimer -= dt
    if (this.laserTimer <= 0 && !this.laserCharging && !this.disguised) {
      this.laserCharging = true
      this.laserChargeT = 0
      AudioManager.ufoLaserCharge()
    }

    if (this.laserCharging) {
      this.laserChargeT += dt
      if (this.laserChargeT >= this.CHARGE_DUR) {
        this._fireLaser()
      }
    }

    if (this.laserVisible) {
      this.laserDuration -= dt
      if (this.laserDuration <= 0) {
        this.laserVisible = false
        this.laserGfx.clear()
      }
    }

    this._drawBody(time)
    this._drawLaser()
  }

  _fireLaser() {
    this.laserCharging = false
    this.laserTimer = 3.5 + Math.random() * 2
    this.laserVisible = true
    this.laserDuration = 0.45
    this.laserX = this.x
    AudioManager.ufoLaserFire()
    this.gameScene.checkLaserHit(this.x, this.y + this.radius, this.gameScene.scale.height)
  }

  _drawLaser() {
    const g = this.laserGfx
    g.clear()

    if (this.laserCharging) {
      const charge = this.laserChargeT / this.CHARGE_DUR
      // Charging ball
      g.fillStyle(0xff0000, charge * 0.7)
      g.fillCircle(this.x, this.y + this.radius + 4, 5 + charge * 12)
      g.fillStyle(0xff8888, charge * 0.5)
      g.fillCircle(this.x, this.y + this.radius + 4, 3 + charge * 6)
    }

    if (this.laserVisible) {
      const alpha = this.laserDuration / 0.45
      const H = this.gameScene.scale.height
      // Core beam
      g.lineStyle(3, 0xff0000, alpha)
      g.lineBetween(this.x, this.y + this.radius, this.x, H)
      // Glow beam
      g.lineStyle(10, 0xff0000, alpha * 0.25)
      g.lineBetween(this.x, this.y + this.radius, this.x, H)
      // Bright highlight
      g.lineStyle(1.5, 0xff8888, alpha * 0.9)
      g.lineBetween(this.x, this.y + this.radius, this.x, H)
    }
  }

  _drawBody(time) {
    const g = this.bodyGfx
    g.clear()
    const r = this.radius
    const isDisguised = this.disguised && !this.flickering

    if (isDisguised) {
      // Render as fake asteroid
      const pts = 9
      g.lineStyle(2, 0xff6622, 1)
      g.fillStyle(0x7a4a28, 1)
      g.beginPath()
      for (let i = 0; i < pts; i++) {
        const angle = (i / pts) * Math.PI * 2
        const rj = r * (0.68 + 0.32 * Math.sin(i * 2.3))
        const px = Math.cos(angle) * rj
        const py = Math.sin(angle) * rj
        i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)
      }
      g.closePath(); g.fillPath(); g.strokePath()
      return
    }

    const pulse = Math.sin(time * 0.005) * 0.5 + 0.5

    // Danger aura — multi-layer
    g.fillStyle(0xff0000, 0.08 + pulse * 0.1)
    g.fillCircle(0, 0, r + 28)
    g.fillStyle(0xff0000, 0.06 + pulse * 0.06)
    g.fillCircle(0, 0, r + 46)

    // Jagged disc body
    const flatY = 0.5  // flatten to disc
    g.fillStyle(0x1a0505, 1)
    g.lineStyle(2, 0xcc0000, 1)
    g.beginPath()
    this._rimVerts.forEach((v, i) => {
      const px = Math.cos(v.a) * r * v.j
      const py = Math.sin(v.a) * r * v.j * flatY
      i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)
    })
    g.closePath()
    g.fillPath()
    g.strokePath()

    // Metallic rim glow
    g.lineStyle(3, 0xff0000, 0.4 + pulse * 0.3)
    g.beginPath()
    this._rimVerts.forEach((v, i) => {
      const px = Math.cos(v.a) * r * v.j
      const py = Math.sin(v.a) * r * v.j * flatY
      i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)
    })
    g.closePath()
    g.strokePath()

    // Rotating saw teeth
    const N = 12
    const rotAngle = time * 0.004
    for (let i = 0; i < N; i++) {
      const angle = (i / N) * Math.PI * 2 + rotAngle
      const rx = Math.cos(angle) * (r - 2)
      const ry = Math.sin(angle) * (r - 2) * flatY
      const toothA = angle + 0.22
      const toothB = angle - 0.22
      g.fillStyle(0x770000, 1)
      g.fillTriangle(
        rx, ry,
        Math.cos(toothA) * (r + 7), Math.sin(toothA) * (r + 7) * flatY,
        Math.cos(toothB) * (r + 7), Math.sin(toothB) * (r + 7) * flatY
      )
    }

    // Dome
    g.fillStyle(0x300000, 1)
    g.lineStyle(1.5, 0xff0000, 0.7)
    g.fillEllipse(0, -8, r * 0.95, r * 0.7)
    g.strokeEllipse(0, -8, r * 0.95, r * 0.7)

    // Glowing red eyes
    const eyePulse = 0.7 + 0.3 * Math.sin(time * 0.009)
    // Left eye
    g.fillStyle(0xff0000, 1)
    g.fillEllipse(-11, -12, 12, 9)
    g.fillStyle(0xff4444, eyePulse)
    g.fillEllipse(-11, -13, 6, 5)
    g.fillStyle(0xffffff, 0.9)
    g.fillCircle(-12, -14, 2)

    // Right eye
    g.fillStyle(0xff0000, 1)
    g.fillEllipse(11, -12, 12, 9)
    g.fillStyle(0xff4444, eyePulse)
    g.fillEllipse(11, -13, 6, 5)
    g.fillStyle(0xffffff, 0.9)
    g.fillCircle(10, -14, 2)

    // Charging indicator at base
    if (this.laserCharging) {
      const charge = this.laserChargeT / this.CHARGE_DUR
      g.fillStyle(0xff0000, charge)
      g.fillCircle(0, r * 0.55, 4 + charge * 6)
    }
  }

  hit() { return true }  // Caller handles life loss

  takeDamage() {
    if (!this.alive) return
    this.alive = false
    this.laserGfx.clear()
    this.gameScene.onUFOShot(this)
  }

  destroy() {
    if (this.laserGfx && !this.laserGfx.destroyed) this.laserGfx.destroy()
    super.destroy()
  }
}
