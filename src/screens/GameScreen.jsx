import { useEffect, useRef, useState } from 'react'
import { createPhaserGame } from '../game/PhaserGame'
import gameState from '../game/gameState'
import { submitScore, subscribeLeaderboard } from '../firebase/leaderboard'
import styles from '../styles/GameScreen.module.css'

// Touch controls component rendered over Phaser canvas
function TouchControls({ visible }) {
  if (!visible) return null

  const handleTouchStart = (fn, e) => {
    e.preventDefault()
    fn()
  }

  return (
    <div className={styles.touchControls}>
      {/* Left */}
      <button
        className={`${styles.touchBtn} ${styles.touchLeft}`}
        onTouchStart={e => handleTouchStart(() => window._astroControls?.leftDown(), e)}
        onTouchEnd={e => handleTouchStart(() => window._astroControls?.leftUp(), e)}
        onMouseDown={() => window._astroControls?.leftDown()}
        onMouseUp={() => window._astroControls?.leftUp()}
        id="btn-left"
      >◀</button>

      {/* Right */}
      <button
        className={`${styles.touchBtn} ${styles.touchRight}`}
        onTouchStart={e => handleTouchStart(() => window._astroControls?.rightDown(), e)}
        onTouchEnd={e => handleTouchStart(() => window._astroControls?.rightUp(), e)}
        onMouseDown={() => window._astroControls?.rightDown()}
        onMouseUp={() => window._astroControls?.rightUp()}
        id="btn-right"
      >▶</button>

      {/* Fire */}
      <button
        className={`${styles.touchBtn} ${styles.touchFire}`}
        onTouchStart={e => handleTouchStart(() => window._astroControls?.fire(), e)}
        onMouseDown={() => window._astroControls?.fire()}
        id="btn-fire"
      >FIRE</button>
    </div>
  )
}

// Game Over Screen
function GameOverScreen({ score, level, onRestart }) {
  const [playerName, setPlayerName] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [leaderboard, setLeaderboard] = useState([])
  const [playerKey, setPlayerKey] = useState(null)
  const unsubRef = useRef(null)

  useEffect(() => {
    // Subscribe to live leaderboard
    unsubRef.current = subscribeLeaderboard((data) => {
      setLeaderboard(data)
    })
    return () => {
      if (unsubRef.current) unsubRef.current()
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!playerName.trim() || submitting) return
    setSubmitting(true)
    const key = await submitScore(playerName.trim(), score, level)
    setPlayerKey(key)
    setSubmitted(true)
    setSubmitting(false)
  }

  return (
    <div className={styles.gameOver}>
      <div className={styles.corner + ' corner-bracket tl'} />
      <div className={styles.corner + ' corner-bracket tr'} />
      <div className={styles.corner + ' corner-bracket bl'} />
      <div className={styles.corner + ' corner-bracket br'} />

      <h1 className={`${styles.gameOverTitle} glow-red`}>GAME OVER</h1>

      <div className={styles.finalStats}>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>FINAL SCORE</div>
          <div className={`${styles.statValue} glow-cyan`}>{score}</div>
        </div>
        <div className={styles.statSep}>|</div>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>LEVEL REACHED</div>
          <div className={`${styles.statValue} glow-orange`}>{level}</div>
        </div>
      </div>

      {!submitted ? (
        <form className={styles.nameForm} onSubmit={handleSubmit}>
          <label className={styles.nameLabel}>ENTER YOUR NAME</label>
          <input
            className={styles.nameInput}
            type="text"
            maxLength={12}
            value={playerName}
            onChange={e => setPlayerName(e.target.value.toUpperCase())}
            placeholder="COMMANDER..."
            autoFocus
            id="player-name-input"
          />
          <button
            className={`btn-primary ${styles.submitBtn}`}
            type="submit"
            disabled={!playerName.trim() || submitting}
            id="btn-submit-score"
          >
            {submitting ? 'SUBMITTING...' : 'SUBMIT SCORE →'}
          </button>
        </form>
      ) : (
        <div className={styles.submitted}>✓ SCORE SUBMITTED!</div>
      )}

      {/* Live Leaderboard */}
      <div className={styles.leaderboard}>
        <div className={styles.lbTitle}>
          <span className={styles.liveIndicator} /> TOP 10 COMMANDERS
        </div>
        <div className={styles.lbList}>
          {leaderboard.length === 0 && (
            <div className={styles.lbEmpty}>No scores yet. Be first!</div>
          )}
          {leaderboard.map((entry, i) => {
            const isPlayer = submitted && entry.key === playerKey
            return (
              <div key={entry.key || i} className={`${styles.lbRow} ${isPlayer ? styles.lbRowPlayer : ''} ${i === 0 ? styles.lbTop : ''}`}>
                <span className={styles.lbRank}>#{i + 1}</span>
                <span className={styles.lbName}>{entry.name || 'UNKNOWN'}</span>
                <span className={styles.lbLevel}>LVL {entry.level}</span>
                <span className={styles.lbScore}>{entry.score}</span>
              </div>
            )
          })}
        </div>
      </div>

      <button className={`btn-primary ${styles.restartBtn}`} onClick={onRestart} id="btn-restart">
        PLAY AGAIN →
      </button>
    </div>
  )
}

export default function GameScreen({ shooter, paused, onGameOver, onRestart, gameOverData, screen }) {
  const containerRef = useRef(null)
  const gameRef = useRef(null)
  const [isMobile, setIsMobile] = useState(false)
  const [showGameOver, setShowGameOver] = useState(false)
  const [gameOverScore, setGameOverScore] = useState({ score: 0, level: 1 })

  useEffect(() => {
    const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 600
    setIsMobile(mobile)
  }, [])

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return

    // Small delay for DOM to be ready
    const timer = setTimeout(() => {
      try {
        gameRef.current = createPhaserGame('phaser-container', shooter)
      } catch (e) {
        console.error('Phaser init error:', e)
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [shooter])

  // Subscribe to game over event
  useEffect(() => {
    const handler = (data) => {
      setGameOverScore({ score: data.score, level: data.level })
      setShowGameOver(true)
    }
    gameState.on('game_over', handler)
    return () => gameState.off('game_over', handler)
  }, [])

  // Handle pause state
  useEffect(() => {
    if (!gameRef.current) return
    const scene = gameRef.current.scene?.getScene('GameScene')
    if (scene) scene.setPaused(paused)
  }, [paused])

  const handleRestart = () => {
    setShowGameOver(false)
    // Destroy Phaser
    if (gameRef.current) {
      gameRef.current.destroy(true)
      gameRef.current = null
    }
    onRestart()
  }

  return (
    <div className={styles.gameScreen} ref={containerRef}>
      <div id="phaser-container" className={styles.phaserContainer} />
      {isMobile && !showGameOver && <TouchControls visible={true} />}
      {showGameOver && (
        <div className={styles.overlay}>
          <GameOverScreen
            score={gameOverScore.score}
            level={gameOverScore.level}
            onRestart={handleRestart}
          />
        </div>
      )}
    </div>
  )
}
