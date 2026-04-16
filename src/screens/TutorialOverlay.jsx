import styles from '../styles/TutorialOverlay.module.css'

const ITEMS = [
  { emoji: '☄️', label: 'Asteroid', desc: 'Shoot it before 5 seconds. +1 point' },
  { emoji: '👾', label: 'UFO', desc: 'DANGER! Shooting or touching it = lose a life', danger: true },
  { emoji: '⭐', label: 'Star', desc: 'Catch it for +3 bonus points', bonus: true },
  { emoji: '❤️', label: 'Lives', desc: 'You have 3 lives. Protect them carefully!' },
  { emoji: '〰️', label: 'ODE Trail', desc: 'That glowing dotted path is a real differential equation solved live' },
]

export default function TutorialOverlay({ onDismiss }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        <div className={styles.corner + ' corner-bracket tl'} />
        <div className={styles.corner + ' corner-bracket tr'} />
        <div className={styles.corner + ' corner-bracket bl'} />
        <div className={styles.corner + ' corner-bracket br'} />

        <h2 className={`${styles.title} glow-cyan`}>HOW TO PLAY</h2>
        <div className={styles.scanline} />

        <div className={styles.items}>
          {ITEMS.map((item) => (
            <div key={item.label} className={`${styles.item} ${item.danger ? styles.danger : ''} ${item.bonus ? styles.bonus : ''}`}>
              <span className={styles.emoji}>{item.emoji}</span>
              <div>
                <div className={styles.itemLabel}>{item.label}</div>
                <div className={styles.itemDesc}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.controls}>
          <div className={styles.controlGroup}>
            <div className={styles.controlTitle}>📱 MOBILE</div>
            <div className={styles.controlDesc}>Left/Right buttons to move · Drag to aim · FIRE button to shoot</div>
          </div>
          <div className={styles.controlGroup}>
            <div className={styles.controlTitle}>🖥️ DESKTOP</div>
            <div className={styles.controlDesc}>Arrow keys to move · Mouse to aim · Spacebar or Click to shoot</div>
          </div>
        </div>

        <button className={`${styles.startBtn} pulse`} onClick={onDismiss}>
          TAP TO START
        </button>
      </div>
    </div>
  )
}
