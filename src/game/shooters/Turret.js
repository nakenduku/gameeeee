/**
 * Turret Shooter — Energy platform with charging purple barrel
 */
export default class Turret extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y)
    scene.add.existing(this)
    this.gameScene = scene

    this.radius = 26
    this.aimAngle = -Math.PI / 2
    this.invincible = false
    this.invincibleTimer = 0
    this.chargeLevel = 0 // 0-1, visual charge indicator
    this.isCharging = false

    this.gfx = scene.add.graphics()
    this.add(this.gfx)
  }

  setAimAngle(angle) {
    this.aimAngle = Phaser.Math.Clamp(angle, -Math.PI, 0)
  }

  startCharge() {
    this.isCharging = true
    this.chargeLevel = 0
  }

  releaseCharge() {
    this.isCharging = false
    this.chargeLevel = 0
  }

  preUpdate(time, delta) {
    const dt = delta / 1000

    if (this.isCharging) {
      this.chargeLevel = Math.min(1, this.chargeLevel + dt * 2)
    } else {
      this.chargeLevel = Math.max(0, this.chargeLevel - dt * 4)
    }

    if (this.invincible) {
      this.invincibleTimer -= dt
      const blink = Math.floor(this.invincibleTimer * 8) % 2 === 0
      this.setAlpha(blink ? 1 : 0.3)
      if (this.invincibleTimer <= 0) {
        this.invincible = false
        this.setAlpha(1)
      }
    }
    this._draw(time)
  }

  _draw(time) {
    const g = this.gfx
    g.clear()

    const charge = this.chargeLevel
    const pulse = Math.sin(time * 0.006) * 0.5 + 0.5

    // Platform base
    g.fillStyle(0x2a0a3a, 1)
    g.lineStyle(2, 0x9b59b6, 1)
    g.beginPath()
    g.moveTo(-44, 0)
    g.lineTo(-34, 28)
    g.lineTo(34, 28)
    g.lineTo(44, 0)
    g.closePath()
    g.fillPath()
    g.strokePath()

    // Bottom grate
    g.lineStyle(1, 0x6a2a8a, 0.5)
    for (let i = -34; i <= 34; i += 8) {
      g.lineBetween(i, 0, i - 4, 28)
    }

    // Energy crystals (sides)
    for (let side of [-1, 1]) {
      const cx = side * 30
      const pct = pulse * 0.5 + charge * 0.5
      g.fillStyle(0x9b59b6, 0.3 + pct * 0.5)
      g.shadowColor = 0x9b59b6
      g.shadowBlur = 10 + pct * 30

      g.beginPath()
      g.moveTo(cx, -16)
      g.lineTo(cx + side * 8, -4)
      g.lineTo(cx + side * 8, 10)
      g.lineTo(cx - side * 4, 10)
      g.lineTo(cx - side * 4, -4)
      g.closePath()
      g.fillPath()
      g.shadowBlur = 0
    }

    // Rotating ring
    const ringN = 12
    for (let i = 0; i < ringN; i++) {
      const angle = (i / ringN) * Math.PI * 2 + time * 0.004
      const rx = Math.cos(angle) * 22
      const ry = Math.sin(angle) * 8 + 5
      const alpha = 0.4 + 0.6 * ((Math.sin(angle + time * 0.004) + 1) / 2)
      g.fillStyle(0x9b59b6, alpha)
      g.fillCircle(rx, ry, 2.5)
    }

    // Barrel (rotates to aim)
    const cos = Math.cos(this.aimAngle)
    const sin = Math.sin(this.aimAngle)
    const barrelLen = 48
    const barrelW = 8

    const perp = { x: -sin * barrelW, y: cos * barrelW }
    g.fillStyle(0x4a0a6a, 1)
    g.lineStyle(2, 0x9b59b6, 1)
    g.shadowColor = 0x9b59b6
    g.shadowBlur = charge > 0 ? 10 + charge * 20 : 5

    g.beginPath()
    g.moveTo(perp.x, perp.y)
    g.lineTo(cos * barrelLen + perp.x, sin * barrelLen + perp.y)
    g.lineTo(cos * barrelLen - perp.x, sin * barrelLen - perp.y)
    g.lineTo(-perp.x, -perp.y)
    g.closePath()
    g.fillPath()
    g.strokePath()
    g.shadowBlur = 0

    // Energy segments along barrel
    for (let i = 1; i <= 4; i++) {
      const t = i / 4
      const segX = cos * barrelLen * t
      const segY = sin * barrelLen * t
      const alpha = charge * (1 - t * 0.5)
      if (alpha > 0) {
        g.fillStyle(0xda70d6, alpha)
        g.fillCircle(segX, segY, 4 * (1 - t * 0.5))
      }
    }

    // Barrel tip — charging orb
    const tipX = cos * barrelLen
    const tipY = sin * barrelLen
    g.fillStyle(0x9b59b6, 0.3 + charge * 0.7)
    g.shadowColor = 0xda70d6
    g.shadowBlur = charge * 40
    g.fillCircle(tipX, tipY, 6 + charge * 8)
    g.fillStyle(0xffffff, charge * 0.8)
    g.fillCircle(tipX, tipY, 2 + charge * 3)
    g.shadowBlur = 0

    // Center pivot
    g.fillStyle(0x9b59b6, 1)
    g.fillCircle(0, 0, 10)
    g.fillStyle(0x2a0a3a, 1)
    g.fillCircle(0, 0, 5)
  }

  getBulletOrigin() {
    const len = 50
    return {
      x: this.x + Math.cos(this.aimAngle) * len,
      y: this.y + Math.sin(this.aimAngle) * len,
      angle: this.aimAngle,
    }
  }

  startInvincible(duration = 2) {
    this.invincible = true
    this.invincibleTimer = duration
  }
}
