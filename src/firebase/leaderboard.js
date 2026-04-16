import { initializeApp } from 'firebase/app'
import { getDatabase, ref, push, query, orderByChild, limitToLast, onValue, off } from 'firebase/database'
import { FIREBASE_CONFIG } from './firebaseConfig'

let app = null
let db = null
let firebaseEnabled = false

// Try to initialize Firebase — gracefully fails if config is placeholder
function initFirebase() {
  try {
    if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== 'YOUR_API_KEY') {
      app = initializeApp(FIREBASE_CONFIG)
      db = getDatabase(app)
      firebaseEnabled = true
      console.log('[AstroDE] Firebase connected ✓')
    } else {
      console.warn('[AstroDE] Firebase not configured. Leaderboard will use local demo data.')
    }
  } catch (e) {
    console.error('[AstroDE] Firebase init failed:', e)
  }
}

initFirebase()

// Demo leaderboard data for when Firebase is not configured
const DEMO_SCORES = [
  { name: 'PAPA', score: 9999, level: 5, timestamp: Date.now() - 100000 },
  { name: 'ACE', score: 450, level: 4, timestamp: Date.now() - 80000 },
  { name: 'NOVA', score: 370, level: 3, timestamp: Date.now() - 60000 },
  { name: 'ZEPHYR', score: 290, level: 3, timestamp: Date.now() - 50000 },
  { name: 'ORBIT', score: 220, level: 2, timestamp: Date.now() - 40000 },
  { name: 'STAR', score: 180, level: 2, timestamp: Date.now() - 30000 },
  { name: 'FLUX', score: 130, level: 2, timestamp: Date.now() - 20000 },
  { name: 'ECHO', score: 95, level: 1, timestamp: Date.now() - 10000 },
  { name: 'BLITZ', score: 70, level: 1, timestamp: Date.now() - 5000 },
  { name: 'REX', score: 40, level: 1, timestamp: Date.now() - 1000 },
]

/**
 * Submit a score to Firebase Realtime Database
 * @param {string} name - Player name
 * @param {number} score - Final score
 * @param {number} level - Final level reached
 * @returns {Promise<string|null>} - Firebase key or null if unavailable
 */
export async function submitScore(name, score, level) {
  if (!firebaseEnabled || !db) {
    // Store locally for demo mode
    DEMO_SCORES.push({ name: name.toUpperCase(), score, level, timestamp: Date.now() })
    DEMO_SCORES.sort((a, b) => b.score - a.score)
    return 'local-' + Date.now()
  }
  try {
    const scoresRef = ref(db, 'leaderboard')
    const entry = {
      name: name.toUpperCase().trim().slice(0, 12),
      score: Math.floor(score),
      level,
      timestamp: Date.now(),
    }
    const result = await push(scoresRef, entry)
    return result.key
  } catch (e) {
    console.error('[AstroDE] Score submission failed:', e)
    return null
  }
}

/**
 * Subscribe to live top-10 leaderboard updates
 * @param {function} callback - Called with array of {name, score, level, timestamp, key}
 * @returns {function} - Unsubscribe function
 */
export function subscribeLeaderboard(callback) {
  if (!firebaseEnabled || !db) {
    // Demo mode — return static data immediately
    const sorted = [...DEMO_SCORES].sort((a, b) => b.score - a.score).slice(0, 10)
    callback(sorted)

    // Simulate live updates in demo mode
    const interval = setInterval(() => {
      const sorted2 = [...DEMO_SCORES].sort((a, b) => b.score - a.score).slice(0, 10)
      callback(sorted2)
    }, 3000)

    return () => clearInterval(interval)
  }

  const scoresRef = ref(db, 'leaderboard')
  const top10Query = query(scoresRef, orderByChild('score'), limitToLast(10))

  const unsubscribe = onValue(top10Query, (snapshot) => {
    const data = snapshot.val()
    if (!data) {
      callback([])
      return
    }
    const entries = Object.entries(data)
      .map(([key, val]) => ({ ...val, key }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
    callback(entries)
  }, (error) => {
    console.error('[AstroDE] Leaderboard fetch error:', error)
    callback(DEMO_SCORES.slice(0, 10))
  })

  return () => off(top10Query, 'value', unsubscribe)
}
