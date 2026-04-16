/**
 * AudioManager — All sounds via Web Audio API, no external files needed
 */
class AudioManager {
  constructor() {
    this.ctx = null
    this.enabled = true
    this._init()
  }

  _init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)()
    } catch (e) {
      console.warn('[AudioManager] Web Audio API not available')
      this.enabled = false
    }
  }

  _resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
  }

  _playTone(frequency, duration, type = 'sine', gainValue = 0.3, startTime = 0) {
    if (!this.enabled || !this.ctx) return
    this._resume()
    const t = this.ctx.currentTime + startTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.connect(gain)
    gain.connect(this.ctx.destination)
    osc.type = type
    osc.frequency.setValueAtTime(frequency, t)
    gain.gain.setValueAtTime(gainValue, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
    osc.start(t)
    osc.stop(t + duration)
  }

  _playNoise(duration, gainValue = 0.2) {
    if (!this.enabled || !this.ctx) return
    this._resume()
    const bufferSize = this.ctx.sampleRate * duration
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    const source = this.ctx.createBufferSource()
    source.buffer = buffer
    const gain = this.ctx.createGain()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 200
    source.connect(filter)
    filter.connect(gain)
    gain.connect(this.ctx.destination)
    gain.gain.setValueAtTime(gainValue, this.ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration)
    source.start()
    source.stop(this.ctx.currentTime + duration)
  }

  // Short high beep — shoot
  shoot() {
    this._playTone(880, 0.08, 'square', 0.15)
    this._playTone(1200, 0.06, 'sine', 0.1, 0.05)
  }

  // Low rumble burst — explosion
  explosion() {
    this._playNoise(0.4, 0.4)
    this._playTone(80, 0.3, 'sawtooth', 0.3)
    this._playTone(60, 0.4, 'sine', 0.2, 0.05)
  }

  // Descending sad tone — life lost
  lifeLost() {
    this._playTone(440, 0.2, 'sine', 0.4)
    this._playTone(350, 0.2, 'sine', 0.4, 0.2)
    this._playTone(280, 0.4, 'sine', 0.4, 0.4)
    this._playTone(220, 0.5, 'sine', 0.3, 0.8)
  }

  // Ascending chime — comet appears
  cometAppear() {
    this._playTone(523, 0.15, 'sine', 0.25)
    this._playTone(659, 0.15, 'sine', 0.25, 0.15)
    this._playTone(784, 0.2, 'sine', 0.25, 0.3)
    this._playTone(1047, 0.25, 'sine', 0.2, 0.5)
  }

  // Rapid ticking — timer warning (last 2s)
  timerWarning() {
    for (let i = 0; i < 4; i++) {
      this._playTone(1200, 0.05, 'square', 0.12, i * 0.12)
    }
  }

  // Triumphant 3-note chord — level up
  levelUp() {
    // Chord: C E G (major triad)
    const freqs = [523, 659, 784, 1047]
    freqs.forEach((f, i) => {
      this._playTone(f, 0.4, 'sine', 0.25, i * 0.08)
    })
    this._playTone(2093, 0.5, 'sine', 0.2, 0.4)
  }

  // Soft whoosh — story page turn
  pageWhoosh() {
    if (!this.enabled || !this.ctx) return
    this._resume()
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(400, this.ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(2000, this.ctx.currentTime + 0.3)
    filter.Q.value = 0.5
    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.ctx.destination)
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(200, this.ctx.currentTime)
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4)
    osc.start()
    osc.stop(this.ctx.currentTime + 0.4)
  }

  // UFO laser charge
  ufoLaserCharge() {
    if (!this.enabled || !this.ctx) return
    this._resume()
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.connect(gain)
    gain.connect(this.ctx.destination)
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(300, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.5)
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6)
    osc.start()
    osc.stop(this.ctx.currentTime + 0.6)
  }

  // UFO laser fire
  ufoLaserFire() {
    this._playTone(1500, 0.1, 'sawtooth', 0.3)
    this._playTone(800, 0.15, 'square', 0.2, 0.05)
  }
}

export default new AudioManager()
