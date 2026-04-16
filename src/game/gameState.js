/**
 * Shared game state and event bus — bridges React and Phaser
 * Imported by both App.jsx and game scenes
 */
const gameState = {
  score: 0,
  lives: 3,
  level: 1,
  odeParams: { alpha: 0.3, beta: 0.04, A: 15, omega: 0.8 },
  shooter: 'astronaut',
  _events: {},
}

gameState.emit = function(event, data) {
  const handlers = this._events[event]
  if (handlers) handlers.forEach(cb => cb(data))
}

gameState.on = function(event, cb) {
  if (!this._events[event]) this._events[event] = []
  this._events[event].push(cb)
}

gameState.off = function(event, cb) {
  if (this._events[event]) {
    this._events[event] = this._events[event].filter(c => c !== cb)
  }
}

gameState.reset = function() {
  this.score = 0
  this.lives = 3
  this.level = 1
  this.odeParams = { alpha: 0.3, beta: 0.04, A: 15, omega: 0.8 }
}

export default gameState
