/**
 * Cannon Shooter — Cyan rotating barrel cannon
 */
export default class Cannon extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y)
    scene.add.existing(this)
    this.gameScene = scene
    this.radius = 22
    this.aimAngle = -Math.PI / 2
    this.invincible = false
    this.invincibleTimer = 0

    this.gfx = scene.add.graphics()
    this.add(this.gfx)
    this._draw(0)
  }

  setAimAngle(angle) {
    this.aimAngle = Phaser.Math.Clamp(angle, -Math.PI + 0.05, -0.05)
  }

  preUpdate(time, delta) {
    if (this.invincible) {
      this.invincibleTimer -= delta / 1000
      if (this.invincibleTimer <= 0) {
        this.invincible = false; this.setAlpha(1)
      } else {
        this.setAlpha(Math.floor(this.invincibleTimer * 8) % 2 === 0 ? 1 : 0.25)
      }
    }
    this._draw(time)
  }

  _draw(time) {
    const g = this.gfx
    g.clear()

    // === Base platform ===
    g.fillStyle(0x1a3a5a, 1)
    g.lineStyle(2, 0x00f5ff, 0.8)
    g.fillRect(-24, 2, 48, 22)
    g.strokeRect(-24, 2, 48, 22)

    // Axle line
    g.lineStyle(1, 0x00f5ff, 0.3)
    g.lineBetween(-22, 12, 22, 12)

    // === Wheels ===
    for (const wx of [-18, 18]) {
      const spoke = time ? time * 0.002 : 0
      g.fillStyle(0x222233, 1)
      g.lineStyle(2, 0x00c8e0, 0.9)
      g.fillCircle(wx, 22, 10)
      g.strokeCircle(wx, 22, 10)
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + spoke
        g.lineStyle(1, 0x00f5ff, 0.5)
        g.lineBetween(wx, 22, wx + Math.cos(a) * 8, 22 + Math.sin(a) * 8)
      }
      // Hub
      g.fillStyle(0x00f5ff, 1)
      g.fillCircle(wx, 22, 2.5)
    }

    // === Rotating barrel ===
    const ang = this.aimAngle
    const cos = Math.cos(ang), sin = Math.sin(ang)
    const BLEN = 42, BHALF = 6.5

    // Perpendicular direction
    const px = -sin, py = cos

    // Barrel four corners (from pivot=0,0)
    const x0 = px * BHALF,       y0 = py * BHALF
    const x1 = cos * BLEN + px * BHALF, y1 = sin * BLEN + py * BHALF
    const x2 = cos * BLEN - px * BHALF, y2 = sin * BLEN - py * BHALF
    const x3 = -px * BHALF,      y3 = -py * BHALF

    // Fill barrel
    g.fillStyle(0x00a8c8, 1)
    g.lineStyle(2.5, 0x00f5ff, 1)
    g.beginPath()
    g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3)
    g.closePath()
    g.fillPath()
    g.strokePath()

    // Barrel glow stripe down center
    g.lineStyle(2, 0x80ffff, 0.4)
    g.lineBetween(0, 0, cos * BLEN, sin * BLEN)

    // Barrel tip cap
    const tipX = cos * BLEN, tipY = sin * BLEN
    g.fillStyle(0x00f5ff, 1)
    g.fillCircle(tipX, tipY, 6)
    g.fillStyle(0x80ffff, 0.6)
    g.fillCircle(tipX, tipY, 3)

    // Muzzle glow band
    const muzzleAlpha = 0.35 + 0.2 * Math.sin((time || 0) * 0.006)
    g.lineStyle(8, 0x00f5ff, muzzleAlpha)
    g.lineBetween(tipX, tipY, tipX - cos * 6, tipY - sin * 6)

    // === Center pivot ===
    g.fillStyle(0x00f5ff, 1)
    g.fillCircle(0, 0, 9)
    g.fillStyle(0x001a2a, 1)
    g.fillCircle(0, 0, 5)
    g.fillStyle(0x00a8c8, 1)
    g.fillCircle(0, 0, 2.5)
  }

  getBulletOrigin() {
    const len = 46
    return {
      x: this.x + Math.cos(this.aimAngle) * len,
      y: this.y + Math.sin(this.aimAngle) * len,
      angle: this.aimAngle,
    }
  }

  startInvincible(duration = 2) {
    this.invincible = true
    this.invincibleTimer = duration
    this.setAlpha(1)
  }
}
