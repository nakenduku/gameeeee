import Phaser from 'phaser'
import gameState from '../gameState'

export default class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' })
    this.score = 0
    this.lives = 3
    this.level = 1
    this.timeLimit = 0
    this.timeRemaining = 0
    this.odeParams = { alpha: 0.3, beta: 0.04, A: 15, omega: 0.8 }
    this._prevScore = 0
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height

    // HUD background bar
    const hudBg = this.add.graphics().setDepth(98)
    hudBg.fillStyle(0x000814, 0.88)
    hudBg.fillRect(0, 0, W, 68)
    hudBg.lineStyle(1, 0x00f5ff, 0.3)
    hudBg.lineBetween(0, 68, W, 68)

    // Corner brackets
    this._drawCornerBrackets(W, H)

    // ---- LEFT: Title ----
    this.add.text(16, 10, 'Astro', {
      fontFamily: 'Orbitron',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#00f5ff',
      stroke: '#000',
      strokeThickness: 3,
      shadow: { color: '#00f5ff', blur: 12, fill: true },
    }).setDepth(100)

    this.add.text(88, 10, 'DE', {
      fontFamily: 'Orbitron',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ff6b35',
      stroke: '#000',
      strokeThickness: 3,
      shadow: { color: '#ff6b35', blur: 12, fill: true },
    }).setDepth(100)

    // Level badge
    this.levelText = this.add.text(16, 42, 'LVL 1', {
      fontFamily: 'Orbitron',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ff6b35',
      stroke: '#000',
      strokeThickness: 2,
    }).setDepth(100)

    // ---- CENTER: Score ----
    this.add.text(W / 2, 8, 'SCORE', {
      fontFamily: 'Orbitron',
      fontSize: '9px',
      color: '#00ff88',
      alpha: 0.7,
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5, 0).setDepth(100)

    this.scoreText = this.add.text(W / 2, 22, '0', {
      fontFamily: 'Orbitron',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#00ff88',
      stroke: '#000',
      strokeThickness: 4,
      shadow: { color: '#00ff88', blur: 14, fill: true },
    }).setOrigin(0.5, 0).setDepth(100)

    // ---- RIGHT: Lives ----  
    this.heartTexts = []
    for (let i = 0; i < 3; i++) {
      const hx = W - 20 - i * 26
      const h = this.add.text(hx, 16, '❤', {
        fontSize: '20px',
        color: '#ff2244',
        stroke: '#000',
        strokeThickness: 2,
        shadow: { color: '#ff0000', blur: 10, fill: true },
      }).setOrigin(0.5).setDepth(100)
      this.heartTexts.push(h)
    }

    // Separator
    this.add.graphics().setDepth(99)
      .lineStyle(1, 0x00f5ff, 0.15)
      .lineBetween(0, 68, W, 68)

    // ---- ODE Panel (bottom-left) ----
    this._buildODEPanel(H)

    // Subscribe to game state updates  
    const onUpdate = (data) => {
      this.score = data.score
      this.lives = data.lives
      this.level = data.level
      this.odeParams = data.odeParams
      this._refreshHUD()
    }
    gameState.on('state_update', onUpdate)
    this.events.once('destroy', () => gameState.off('state_update', onUpdate))

    // Initial render
    this._refreshHUD()

    // Heartbeat animation
    this.time.addEvent({
      delay: 800,
      loop: true,
      callback: () => {
        this.heartTexts.forEach((h, i) => {
          if (i < this.lives) {
            this.tweens.add({ targets: h, scaleX: 1.25, scaleY: 1.25, duration: 80, yoyo: true, ease: 'Sine.easeOut' })
          }
        })
      }
    })
  }

  _buildODEPanel(H) {
    const px = 10, py = H - 146, pw = 185, ph = 136

    // Panel background
    const bg = this.add.graphics().setDepth(100)
    bg.fillStyle(0x000814, 0.9)
    bg.lineStyle(1, 0x00f5ff, 0.35)
    bg.fillRoundedRect(px, py, pw, ph, 3)
    bg.strokeRoundedRect(px, py, pw, ph, 3)

    // Header
    bg.fillStyle(0x00f5ff, 0.12)
    bg.fillRoundedRect(px, py, pw, 18, { tl: 3, tr: 3, bl: 0, br: 0 })

    this.add.text(px + 8, py + 3, 'LIVE ODE PARAMS', {
      fontFamily: 'Orbitron',
      fontSize: '8px',
      fontStyle: 'bold',
      color: '#00f5ff',
      shadow: { color: '#00f5ff', blur: 6, fill: true },
    }).setDepth(101)

    // Live dot
    this.liveDot = this.add.circle(px + pw - 14, py + 9, 4, 0x00ff88).setDepth(101)
    this.time.addEvent({
      delay: 800,
      loop: true,
      callback: () => {
        this.tweens.add({ targets: this.liveDot, alpha: 0, duration: 200, yoyo: true })
      }
    })

    // ODE equation
    this.add.text(px + 5, py + 22, 'd²x/dt²=-αx-β(dx/dt)+Acos(ωt)', {
      fontFamily: 'Share Tech Mono',
      fontSize: '7px',
      color: '#00c8e0',
      alpha: 0.9,
    }).setDepth(101)

    const paramDefs = [
      { key: 'alpha', label: 'α alpha' },
      { key: 'beta',  label: 'β beta ' },
      { key: 'A',     label: 'A force' },
      { key: 'omega', label: 'ω omega' },
    ]

    this.paramValueTexts = {}
    paramDefs.forEach((p, i) => {
      const rowY = py + 37 + i * 22

      this.add.text(px + 7, rowY, p.label + ':', {
        fontFamily: 'Share Tech Mono',
        fontSize: '9px',
        color: '#00a8b0',
      }).setDepth(101)

      this.paramValueTexts[p.key] = this.add.text(px + pw - 10, rowY, '---', {
        fontFamily: 'Share Tech Mono',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#00ff88',
        shadow: { color: '#00ff88', blur: 4, fill: true },
      }).setOrigin(1, 0).setDepth(101)
    })
  }

  _drawCornerBrackets(W, H) {
    const g = this.add.graphics().setDepth(100)
    const col = 0x00f5ff
    const alpha = 0.5
    const s = 20
    const m = 8
    g.lineStyle(2, col, alpha)
    // TL
    g.beginPath(); g.moveTo(m, m + s); g.lineTo(m, m); g.lineTo(m + s, m); g.strokePath()
    // TR
    g.beginPath(); g.moveTo(W-m-s, m); g.lineTo(W-m, m); g.lineTo(W-m, m+s); g.strokePath()
    // BL
    g.beginPath(); g.moveTo(m, H-m-s); g.lineTo(m, H-m); g.lineTo(m+s, H-m); g.strokePath()
    // BR
    g.beginPath(); g.moveTo(W-m-s, H-m); g.lineTo(W-m, H-m); g.lineTo(W-m, H-m-s); g.strokePath()
  }

  _refreshHUD() {
    // Score — animate count-up if changed
    if (this.score !== this._prevScore) {
      this.scoreText.setText(this.score.toString())
      this.tweens.add({ targets: this.scoreText, scaleX: 1.15, scaleY: 1.15, duration: 100, yoyo: true })
      this._prevScore = this.score
    }

    // Level
    this.levelText.setText(`LVL ${this.level}`)

    // Lives — show/dim hearts
    this.heartTexts.forEach((h, i) => {
      const alive = i < this.lives
      h.setAlpha(alive ? 1 : 0.12)
      h.setColor(alive ? '#ff2244' : '#660011')
    })

    // ODE parameters
    const p = this.odeParams
    if (this.paramValueTexts) {
      this.paramValueTexts.alpha?.setText(p.alpha?.toFixed(3) ?? '---')
      this.paramValueTexts.beta?.setText(p.beta?.toFixed(4) ?? '---')
      this.paramValueTexts.A?.setText(p.A?.toFixed(1) ?? '---')
      this.paramValueTexts.omega?.setText(p.omega?.toFixed(2) ?? '---')
    }
  }
}
