import Phaser from 'phaser'
import Asteroid from '../objects/Asteroid'
import UFO from '../objects/UFO'
import Comet from '../objects/Comet'
import Cannon from '../shooters/Cannon'
import Astronaut from '../shooters/Astronaut'
import Turret from '../shooters/Turret'
import AudioManager from '../audio/AudioManager'
import gameState from '../gameState'

// ODE difficulty parameters per level
const LEVEL_PARAMS = [
  { alpha: 0.3, beta: 0.04, A: 15, omega: 0.8 },  // Level 1 - Gentle
  { alpha: 0.4, beta: 0.03, A: 35, omega: 2.0 },  // Level 2 - Moderate -> TOUGH
  { alpha: 0.5, beta: 0.02, A: 30, omega: 1.8 },  // Level 3 - Wild
  { alpha: 0.6, beta: 0.01, A: 40, omega: 2.5 },  // Level 4 - Chaotic
  { alpha: 0.7, beta: 0.005, A: 55, omega: 3.5 }, // Level 5+ - Unstable
]

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' })
    this.score = 0
    this.level = 1
    this.lives = 3
    this.asteroids = []
    this.bullets = []
    this.comets = []
    this.ufos = []
    this.shooter = null
    this.shooterType = 'astronaut'

    // Stars for parallax
    this.starLayers = [[], [], []]

    // Input state
    this.aimAngle = -Math.PI / 2
    this.touchLeft = false
    this.touchRight = false

    // Gameplay state
    this.asteroidsDestroyed = 0
    this.spawnTimer = 2
    this.ufoTimer = 18
    this.cometTimer = 10
    this.paused = false
    this.flashTimer = 0
    this.flashColor = 0xff0000
    this.invincibleTime = 0

    // Trail graphics
    this.trailGraphics = null
    this.bgGraphics = null
  }

  init(data) {
    this.shooterType = data?.shooter || gameState.shooter || 'astronaut'
    this.score = 0
    this.level = 1
    this.lives = 3
    this.asteroidsDestroyed = 0
    this.asteroids = []
    this.bullets = []
    this.comets = []
    this.ufos = []
    this.spawnTimer = 2
    this.ufoTimer = 18
    this.cometTimer = 10
    this.paused = false
    this.invincibleTime = 0
    this.starLayers = [[], [], []]
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height

    // Background
    this._createBackground(W, H)

    // Parallax stars
    this._createStars(W, H)

    // Trail graphics layer (below game objects)
    this.trailGraphics = this.add.graphics().setDepth(2)

    // Create shooter at bottom center
    const sx = W / 2
    const sy = H - 80
    if (this.shooterType === 'cannon') {
      this.shooter = new Cannon(this, sx, sy)
    } else if (this.shooterType === 'turret') {
      this.shooter = new Turret(this, sx, sy)
    } else {
      this.shooter = new Astronaut(this, sx, sy)
    }
    this.shooter.setDepth(8)

    // Ground line
    const groundGfx = this.add.graphics().setDepth(1)
    groundGfx.lineStyle(1, 0x00f5ff, 0.15)
    groundGfx.lineBetween(0, H - 30, W, H - 30)
    groundGfx.lineStyle(1, 0x00f5ff, 0.05)
    groundGfx.lineBetween(0, H - 32, W, H - 32)

    // Flash overlay
    this.flashRect = this.add.rectangle(W / 2, H / 2, W, H, 0xff0000, 0)
    this.flashRect.setDepth(90)

    // Keyboard input
    this.cursors = this.input.keyboard.createCursorKeys()
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    this.aKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A)
    this.dKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)

    // Mouse aim (desktop)
    this.input.on('pointermove', (ptr) => {
      if (this.shooter) {
        const dx = ptr.x - this.shooter.x
        const dy = ptr.y - this.shooter.y
        if (dy < 0) { // Only aim upward
          this.aimAngle = Math.atan2(dy, dx)
        }
      }
    })

    // Desktop click to shoot
    this.input.on('pointerdown', () => {
      if (!this.paused) this._tryShoot()
    })

    // Space key shoot
    this.input.keyboard.on('keydown-SPACE', () => {
      if (!this.paused) this._tryShoot()
    })

    // Touch controls bridge
    this._setupTouchControls()

    // Listen for tutorial dismiss
    const tutorialDoneHandler = () => { this.paused = false }
    gameState.on('tutorial_done', tutorialDoneHandler)
    this.events.once('destroy', () => {
      gameState.off('tutorial_done', tutorialDoneHandler)
    })

    // Start paused if tutorial hasn't been seen
    this.paused = !localStorage.getItem('astro_tutorial_seen')

    // Emit initial state to HUD
    this._emitState()
  }

  _createBackground(W, H) {
    // Rich space background
    const bg = this.add.graphics().setDepth(-10)

    // Deep gradient: navy → near-black
    bg.fillGradientStyle(0x000814, 0x000814, 0x000d29, 0x000d29, 1)
    bg.fillRect(0, 0, W, H)

    // Subtle nebula clouds
    const nebulaColors = [0x001a4d, 0x0a0020, 0x1a000d]
    nebulaColors.forEach((col, i) => {
      const nx = W * (0.2 + i * 0.3)
      const ny = H * (0.15 + i * 0.15)
      bg.fillStyle(col, 0.25)
      bg.fillEllipse(nx, ny, W * 0.6, H * 0.3)
    })

    // Scanline effect overlay
    const scan = this.add.graphics().setDepth(95)
    scan.lineStyle(1, 0x00f5ff, 0.025)
    for (let y = 0; y < H; y += 4) {
      scan.lineBetween(0, y, W, y)
    }
  }

  _createStars(W, H) {
    // Three parallax layers
    const configs = [
      { count: 100, speed: 0.08, size: 0.8, alpha: 0.5 },   // distant
      { count: 60,  speed: 0.15, size: 1.3, alpha: 0.7 },   // mid
      { count: 30,  speed: 0.25, size: 1.8, alpha: 0.9 },   // close
    ]

    configs.forEach((cfg, layer) => {
      for (let i = 0; i < cfg.count; i++) {
        const star = {
          x: Math.random() * W,
          y: Math.random() * H,
          r: cfg.size * (0.6 + Math.random() * 0.8),
          alpha: cfg.alpha * (0.5 + Math.random() * 0.5),
          speed: cfg.speed,
          twinkleOffset: Math.random() * Math.PI * 2,
          bright: Math.random() < 0.05, // 5% extra bright stars
        }
        this.starLayers[layer].push(star)
      }
    })

    // Create star graphics object
    this.starGfx = this.add.graphics().setDepth(-5)
  }

  _drawStars(time) {
    const g = this.starGfx
    g.clear()
    const W = this.scale.width
    const H = this.scale.height

    this.starLayers.forEach((layer, li) => {
      layer.forEach(star => {
        const twinkle = 0.6 + 0.4 * Math.sin(time * 0.001 + star.twinkleOffset)
        const a = star.alpha * twinkle
        const x = ((star.x + time * star.speed * 0.01) % W + W) % W
        const y = star.y

        if (star.bright) {
          // Glowing bright star with halo
          g.fillStyle(0xffffff, a * 0.2)
          g.fillCircle(x, y, star.r * 3)
          g.fillStyle(0xccddff, a * 0.5)
          g.fillCircle(x, y, star.r * 1.8)
        }
        g.fillStyle(0xffffff, a)
        g.fillCircle(x, y, star.r)
      })
    })
  }

  _isMobile() {
    return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || this.scale.width < 700
  }

  _setupTouchControls() {
    window._astroControls = {
      leftDown: () => {
        this.touchLeft = true
        if (this.shooter?.setWalking) this.shooter.setWalking(true)
      },
      leftUp: () => {
        this.touchLeft = false
        if (!this.touchRight && this.shooter?.setWalking) this.shooter.setWalking(false)
      },
      rightDown: () => {
        this.touchRight = true
        if (this.shooter?.setWalking) this.shooter.setWalking(true)
      },
      rightUp: () => {
        this.touchRight = false
        if (!this.touchLeft && this.shooter?.setWalking) this.shooter.setWalking(false)
      },
      fire: () => {
        if (!this.paused) this._tryShoot()
      },
      aimAt: (x, y) => {
        if (this.shooter) {
          const dx = x - this.shooter.x
          const dy = y - this.shooter.y
          if (dy < 0) this.aimAngle = Math.atan2(dy, dx)
        }
      },
    }
  }

  _tryShoot() {
    if (this.paused || this.lives <= 0) return
    if (!this.shooter) return
    const origin = this.shooter.getBulletOrigin()
    this._spawnBullet(origin.x, origin.y, this.aimAngle)
    AudioManager.shoot()
  }

  _spawnBullet(x, y, angle) {
    const speed = 700
    const bullet = this.add.graphics().setDepth(15)
    bullet.lineStyle(3, 0x00f5ff, 1)
    // Laser line
    bullet.lineBetween(0, 0, Math.cos(angle) * -24, Math.sin(angle) * -24)
    // Glow
    bullet.lineStyle(6, 0x00f5ff, 0.25)
    bullet.lineBetween(0, 0, Math.cos(angle) * -24, Math.sin(angle) * -24)

    bullet.x = x
    bullet.y = y
    bullet.vx = Math.cos(angle) * speed
    bullet.vy = Math.sin(angle) * speed
    bullet.alive = true
    this.bullets.push(bullet)
  }

  _spawnAsteroid() {
    if (!this.scene.isActive('GameScene')) return
    const W = this.scale.width
    const H = this.scale.height
    const params = this._getLevelParams()

    // Spawn in upper 45% of screen
    const x = 60 + Math.random() * (W - 120)
    const y = 80 + Math.random() * (H * 0.35)

    const ast = new Asteroid(this, x, y, params)
    ast.setDepth(5)
    this.asteroids.push(ast)
  }

  _spawnUFO() {
    const W = this.scale.width

    let cx, cy
    const activeAsteroids = this.asteroids.filter(a => a.alive)
    
    if (activeAsteroids.length > 0) {
      // Spawn near a random active asteroid
      const targetAst = activeAsteroids[Math.floor(Math.random() * activeAsteroids.length)]
      cx = targetAst.x + (Math.random() > 0.5 ? 60 : -60)
      cy = targetAst.y + (Math.random() > 0.5 ? 40 : -40)
    } else {
      cx = W * 0.25 + Math.random() * W * 0.5
      cy = 70 + Math.random() * 80
    }

    const ufo = new UFO(this, cx, cy)
    ufo.setDepth(6)

    if (this.level >= 3) {
      ufo.enableDisguise()
    }
    this.ufos.push(ufo)
  }

  _getLevelParams() {
    const p = LEVEL_PARAMS[Math.min(this.level - 1, LEVEL_PARAMS.length - 1)]
    return { ...p, level: this.level }
  }

  update(time, delta) {
    if (this.lives <= 0) return

    const dt = delta / 1000
    const W = this.scale.width
    const H = this.scale.height

    // Draw parallax stars
    this._drawStars(time)

    // Shooter movement
    if (!this.paused) {
      this._handleMovement(W, H, dt)
    }

    // Aim angle
    if (this.shooter) {
      this.shooter.setAimAngle(this.aimAngle)
    }

    if (!this.paused) {
      // Spawn asteroids
      this.spawnTimer -= dt
      if (this.spawnTimer <= 0) {
        const alive = this.asteroids.filter(a => a.alive).length
        const maxActive = Math.max(1, Math.min(5, Math.floor(this.level * 0.8) + 1))
        if (alive < maxActive) {
          this._spawnAsteroid()
        }
        this.spawnTimer = Math.max(1.2, 4 - this.level * 0.45)
      }

      // UFO spawn
      this.ufoTimer -= dt
      if (this.ufoTimer <= 0) {
        const aliveUfos = this.ufos.filter(u => u.alive).length
        const maxUfos = Math.min(4, Math.floor(this.level / 2) + 1)
        if (aliveUfos < maxUfos) {
          this._spawnUFO()
        }
        this.ufoTimer = Math.max(4, 18 - this.level * 2 + Math.random() * 4)
      }

      // Comet spawn
      this.cometTimer -= dt
      if (this.cometTimer <= 0) {
        const comet = new Comet(this)
        comet.setDepth(4)
        this.comets.push(comet)
        this.cometTimer = 8 + Math.random() * 5
      }

      // Update bullets
      this._updateBullets(dt, W, H)

      // Collision detection
      this._detectCollisions()
    }

    // Draw ODE trails (always, even when paused)
    this.trailGraphics.clear()
    this.asteroids.forEach(a => {
      if (a.alive && !a.destroyed) a.drawTrail(this.trailGraphics)
    })

    // Screen flash
    if (this.flashTimer > 0) {
      this.flashTimer -= dt
      this.flashRect.setFillStyle(this.flashColor, Math.min(this.flashTimer * 0.6, 0.55))
      if (this.flashTimer <= 0) {
        this.flashRect.setFillStyle(0xff0000, 0)
      }
    }

    // Invincible timer
    if (this.invincibleTime > 0) {
      this.invincibleTime -= dt
    }

    // Clean up dead objects
    this.asteroids = this.asteroids.filter(a => {
      if (!a.alive || a.destroyed) return false
      return true
    })
    this.comets = this.comets.filter(c => c.alive && !c.destroyed)
    this.ufos = this.ufos.filter(u => u.alive && !u.destroyed)
    this.bullets = this.bullets.filter(b => b.alive && !b.destroyed)
  }

  _handleMovement(W, H, dt) {
    if (!this.shooter) return
    const speed = 230
    let moving = false

    const goLeft = this.cursors?.left?.isDown || this.aKey?.isDown || this.touchLeft
    const goRight = this.cursors?.right?.isDown || this.dKey?.isDown || this.touchRight

    if (goLeft) { this.shooter.x -= speed * dt; moving = true }
    if (goRight) { this.shooter.x += speed * dt; moving = true }

    // Keep on screen
    this.shooter.x = Phaser.Math.Clamp(this.shooter.x, 44, W - 44)

    if (this.shooter.setWalking) this.shooter.setWalking(moving)
  }

  _updateBullets(dt, W, H) {
    this.bullets.forEach(b => {
      if (!b.alive) return
      b.x += b.vx * dt
      b.y += b.vy * dt
      if (b.x < -60 || b.x > W + 60 || b.y < -60 || b.y > H + 60) {
        b.alive = false
        if (!b.destroyed) b.destroy()
      }
    })
  }

  _detectCollisions() {
    const liveBullets = this.bullets.filter(b => b.alive)

    // Asteroid hits
    this.asteroids.forEach(ast => {
      if (!ast.alive) return
      liveBullets.forEach(b => {
        if (!b.alive) return
        const dx = b.x - ast.x
        const dy = b.y - ast.y
        if (Math.sqrt(dx*dx + dy*dy) < ast.radius + 10) {
          b.alive = false
          if (!b.destroyed) b.destroy()
          ast.hit()
        }
      })
    })

    // UFO hits
    this.ufos.forEach(ufo => {
      if (!ufo.alive) return
      liveBullets.forEach(b => {
        if (!b.alive) return
        const dx = b.x - ufo.x
        const dy = b.y - ufo.y
        if (Math.sqrt(dx*dx + dy*dy) < ufo.radius + 10) {
          b.alive = false
          if (!b.destroyed) b.destroy()
          ufo.takeDamage()
        }
      })

      // UFO contact with player
      if (this.shooter && this.invincibleTime <= 0) {
        const dx = ufo.x - this.shooter.x
        const dy = ufo.y - this.shooter.y
        if (Math.sqrt(dx*dx + dy*dy) < ufo.radius + 20) {
          this._loseLife()
        }
      }
    })

    // Comet hits
    this.comets.forEach(c => {
      if (!c.alive) return
      liveBullets.forEach(b => {
        if (!b.alive) return
        const dx = b.x - c.x
        const dy = b.y - c.y
        if (Math.sqrt(dx*dx + dy*dy) < c.radius + 14) {
          b.alive = false
          if (!b.destroyed) b.destroy()
          c.hit()
        }
      })
    })
  }

  _spawnExplosion(x, y, color = 0xff6622) {
    const count = 22
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.25
      const speed = 90 + Math.random() * 130
      const vx = Math.cos(angle) * speed
      const vy = Math.sin(angle) * speed
      const size = 2 + Math.random() * 5

      const p = this.add.graphics().setDepth(25)
      p.fillStyle(color, 1)
      p.fillCircle(0, 0, size)
      p.x = x + (Math.random() - 0.5) * 20
      p.y = y + (Math.random() - 0.5) * 20

      let age = 0
      const dur = 0.5 + Math.random() * 0.5
      const fn = (_time, d) => {
        age += d / 1000
        if (age >= dur) { p.destroy(); this.events.off('update', fn); return }
        const t = age / dur
        p.x += vx * (d / 1000)
        p.y += vy * (d / 1000)
        p.setAlpha(1 - t)
        p.setScale(1 - t * 0.5)
      }
      this.events.on('update', fn)
    }
  }

  // ---- Game Events ----

  onAsteroidHit(asteroid) {
    this.score += 1
    this.asteroidsDestroyed += 1
    this._spawnExplosion(asteroid.x, asteroid.y, 0xff8844)
    AudioManager.explosion()
    asteroid.alive = false
    if (!asteroid.destroyed) asteroid.destroy()

    // Level up every 5 destroyed
    const newLevel = Math.floor(this.asteroidsDestroyed / 5) + 1
    if (newLevel > this.level) {
      this.level = newLevel
      this._onLevelUp()
    }
    this._emitState()
  }

  onAsteroidMissed(asteroid) {
    asteroid.alive = false
    if (!asteroid.destroyed) asteroid.destroy()
  }

  onUFOShot(ufo) {
    // TRAP: shooting UFO = lose a life
    this._loseLife()
    this._spawnExplosion(ufo.x, ufo.y, 0xff0000)
    AudioManager.explosion()
    if (!ufo.destroyed) ufo.destroy()
  }

  onCometHit(comet) {
    this.score += 3
    this._spawnExplosion(comet.x, comet.y, 0xffd700)
    AudioManager.cometAppear()
    if (!comet.destroyed) comet.destroy()
    this.comets = this.comets.filter(c => c !== comet)
    this._emitState()
  }

  checkLaserHit(laserX, laserTopY, laserBottomY) {
    if (!this.shooter || this.invincibleTime > 0) return
    const sx = this.shooter.x
    const sy = this.shooter.y
    if (Math.abs(sx - laserX) < 24 && sy >= laserTopY && sy <= laserBottomY) {
      this._loseLife()
    }
  }

  _loseLife() {
    if (this.invincibleTime > 0 || this.lives <= 0) return
    this.lives = Math.max(0, this.lives - 1)
    this.flashTimer = 0.9
    this.flashColor = 0xff0000
    this.invincibleTime = 2
    AudioManager.lifeLost()

    if (this.shooter?.startInvincible) {
      this.shooter.startInvincible(2)
    }
    this._emitState()

    if (this.lives <= 0) {
      this.time.delayedCall(600, () => this._gameOver())
    }
  }

  _onLevelUp() {
    AudioManager.levelUp()
    this.flashTimer = 0.5
    this.flashColor = 0x00f5ff

    const params = this._getLevelParams()
    gameState.odeParams = { alpha: params.alpha, beta: params.beta, A: params.A, omega: params.omega }

    const W = this.scale.width
    const H = this.scale.height

    const msg = `LEVEL ${this.level}\nα=${params.alpha} β=${params.beta} A=${params.A} ω=${params.omega}`
    const t = this.add.text(W / 2, H * 0.4, msg, {
      fontFamily: 'Orbitron',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#00f5ff',
      align: 'center',
      stroke: '#000',
      strokeThickness: 4,
      shadow: { color: '#00f5ff', blur: 15, stroke: true, fill: true },
    }).setOrigin(0.5).setDepth(80).setAlpha(0)

    this.tweens.add({ targets: t, alpha: 1, duration: 300 })
    this.time.delayedCall(1500, () => {
      this.tweens.add({ targets: t, alpha: 0, duration: 400, onComplete: () => t.destroy() })
    })

    this._emitState()
  }

  _gameOver() {
    this.paused = true
    gameState.emit('game_over', { score: this.score, level: this.level })
  }

  _emitState() {
    gameState.score = this.score
    gameState.lives = this.lives
    gameState.level = this.level
    const p = this._getLevelParams()
    gameState.odeParams = { alpha: p.alpha, beta: p.beta, A: p.A, omega: p.omega }
    gameState.emit('state_update', {
      score: this.score,
      lives: this.lives,
      level: this.level,
      odeParams: gameState.odeParams,
    })
  }

  setPaused(val) { this.paused = val }
  getPaused() { return this.paused }
}
