/**
 * Astronaut Shooter — Full character with walking legs and rotating gun arm
 */
export default class Astronaut extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y)
    scene.add.existing(this)
    this.gameScene = scene
    this.radius = 20
    this.aimAngle = -Math.PI / 2
    this.invincible = false
    this.invincibleTimer = 0
    this.isWalking = false
    this.walkCycle = 0

    this.gfx = scene.add.graphics()
    this.add(this.gfx)
  }

  setAimAngle(angle) {
    this.aimAngle = Phaser.Math.Clamp(angle, -Math.PI + 0.05, -0.05)
  }

  setWalking(moving) {
    this.isWalking = moving
  }

  preUpdate(time, delta) {
    const dt = delta / 1000
    if (this.isWalking) this.walkCycle += dt * 7

    if (this.invincible) {
      this.invincibleTimer -= dt
      if (this.invincibleTimer <= 0) {
        this.invincible = false
        this.setAlpha(1)
      } else {
        this.setAlpha(Math.floor(this.invincibleTimer * 8) % 2 === 0 ? 1 : 0.25)
      }
    }
    this._draw(time)
  }

  _draw(time) {
    const g = this.gfx
    g.clear()

    const legSwing = this.isWalking ? Math.sin(this.walkCycle) * 13 : 0

    // === LEGS ===
    // Left leg
    g.lineStyle(10, 0xc8c8c8, 1)
    g.lineBetween(-7, 18, -10 + legSwing, 42)
    // Right leg
    g.lineBetween(7, 18, 10 - legSwing, 42)

    // Boot shadows
    g.fillStyle(0x666666, 0.8)
    g.fillEllipse(-10 + legSwing, 42, 16, 7)
    g.fillEllipse(10 - legSwing, 42, 16, 7)
    // Boot highlights
    g.fillStyle(0x999999, 1)
    g.fillEllipse(-10 + legSwing, 40, 14, 6)
    g.fillEllipse(10 - legSwing, 40, 14, 6)

    // === BODY ===
    g.fillStyle(0xcacaca, 1)
    g.lineStyle(2, 0xaaaaaa, 1)
    g.fillEllipse(0, 8, 44, 36)
    g.strokeEllipse(0, 8, 44, 36)

    // Life support backpack
    g.fillStyle(0x888888, 1)
    g.lineStyle(1, 0x666666, 1)
    g.fillRect(-32, -6, 11, 22)
    g.strokeRect(-32, -6, 11, 22)
    // Backpack detail
    g.fillStyle(0x00c8c8, 0.6)
    g.fillRect(-30, -3, 7, 4)
    g.fillStyle(0x00c8c8, 0.6)
    g.fillRect(-30, 4, 7, 4)

    // Chest patch
    g.fillStyle(0xff6b35, 1)
    g.fillRect(-6, -2, 12, 7)
    g.lineStyle(1, 0xcc4400, 1)
    g.strokeRect(-6, -2, 12, 7)

    // === LEFT ARM (static) ===
    g.lineStyle(10, 0xbcbcbc, 1)
    g.lineBetween(-22, 0, -35, 20)
    // Glove
    g.fillStyle(0xd0d0d0, 1)
    g.fillCircle(-35, 20, 6)

    // === RIGHT ARM (gun arm) ===
    const armLen = 22
    const armCos = Math.cos(this.aimAngle)
    const armSin = Math.sin(this.aimAngle)
    const armEndX = 22 + armCos * armLen
    const armEndY = armSin * armLen
    g.lineStyle(10, 0xbcbcbc, 1)
    g.lineBetween(22, 0, armEndX, armEndY)

    // === GUN ===
    const gunLen = 25
    const GHALF = 5
    const px = -armSin * GHALF
    const py =  armCos * GHALF
    const gx0 = armEndX - px, gy0 = armEndY - py
    const gx1 = armEndX + armCos * gunLen - px, gy1 = armEndY + armSin * gunLen - py
    const gx2 = armEndX + armCos * gunLen + px, gy2 = armEndY + armSin * gunLen + py
    const gx3 = armEndX + px, gy3 = armEndY + py

    g.fillStyle(0xff6b35, 1)
    g.lineStyle(1.5, 0xcc5523, 1)
    g.beginPath()
    g.moveTo(gx0, gy0); g.lineTo(gx1, gy1); g.lineTo(gx2, gy2); g.lineTo(gx3, gy3)
    g.closePath()
    g.fillPath(); g.strokePath()

    // Barrel tip glow
    const tipX = armEndX + armCos * gunLen
    const tipY = armEndY + armSin * gunLen
    const glow = 0.4 + 0.3 * Math.sin(time * 0.008)
    g.fillStyle(0xffaa00, 1)
    g.fillCircle(tipX, tipY, 5)
    g.fillStyle(0xffd080, glow)
    g.fillCircle(tipX, tipY, 8)

    // Right arm glove
    g.fillStyle(0xd0d0d0, 1)
    g.fillCircle(armEndX, armEndY, 6)

    // === HELMET ===
    // Dome dark
    g.fillStyle(0x1a1a2e, 1)
    g.lineStyle(2.5, 0x888888, 0.9)
    g.fillCircle(0, -16, 22)
    g.strokeCircle(0, -16, 22)

    // Visor (orange gradient simulation — two layers)
    g.fillStyle(0xff6b35, 0.55)
    g.fillEllipse(0, -16, 26, 20)
    g.fillStyle(0xffaa66, 0.25)
    g.fillEllipse(-4, -18, 14, 10)

    // Visor glare
    g.fillStyle(0xffffff, 0.3)
    g.fillEllipse(-7, -20, 8, 5)

    // Helmet orange stripe
    g.lineStyle(3, 0xff6b35, 0.85)
    g.strokeCircle(0, -16, 22)

    // Antenna
    g.lineStyle(2, 0xcccccc, 1)
    g.lineBetween(8, -34, 8, -42)
    g.fillStyle(0xff2244, 1)
    g.fillCircle(8, -43, 3)
  }

  getBulletOrigin() {
    const armLen = 22, gunLen = 25
    const total = armLen + gunLen
    return {
      x: this.x + 22 + Math.cos(this.aimAngle) * total,
      y: this.y + Math.sin(this.aimAngle) * total,
      angle: this.aimAngle,
    }
  }

  startInvincible(duration = 2) {
    this.invincible = true
    this.invincibleTimer = duration
    this.setAlpha(1)
  }
}
