import { useState } from 'react'
import StoryScreen from './screens/StoryScreen'
import ChooserScreen from './screens/ChooserScreen'
import TutorialOverlay from './screens/TutorialOverlay'
import GameScreen from './screens/GameScreen'
import gameState from './game/gameState'

// Re-export gameState for backward compatibility
export { default as gameState } from './game/gameState'

export default function App() {
  // Screens: 'story' | 'chooser' | 'game' | 'gameover'
  const [screen, setScreen] = useState('story')
  const [shooter, setShooter] = useState('astronaut')
  const [showTutorial, setShowTutorial] = useState(false)
  const [gameOverData, setGameOverData] = useState(null)

  const tutorialSeen = localStorage.getItem('astro_tutorial_seen')

  const handleStoryDone = () => setScreen('chooser')

  const handleShooterChosen = (chosen) => {
    setShooter(chosen)
    gameState.shooter = chosen
    setScreen('game')
    if (!tutorialSeen) {
      setShowTutorial(true)
    }
  }

  const handleTutorialDismiss = () => {
    localStorage.setItem('astro_tutorial_seen', '1')
    setShowTutorial(false)
    // Signal game to start
    gameState.emit('tutorial_done')
  }

  const handleGameOver = (data) => {
    setGameOverData(data)
    setScreen('gameover')
  }

  const handleRestart = () => {
    gameState.reset()
    setGameOverData(null)
    setScreen('chooser')
  }

  return (
    <div className="scanlines" style={{ width: '100%', height: '100%', position: 'relative', background: '#000814' }}>
      {screen === 'story' && (
        <StoryScreen onDone={handleStoryDone} />
      )}
      {screen === 'chooser' && (
        <ChooserScreen onChoose={handleShooterChosen} />
      )}
      {(screen === 'game' || screen === 'gameover') && (
        <GameScreen
          shooter={shooter}
          paused={showTutorial}
          onGameOver={handleGameOver}
          onRestart={handleRestart}
          gameOverData={gameOverData}
          screen={screen}
        />
      )}
      {showTutorial && screen === 'game' && (
        <TutorialOverlay onDismiss={handleTutorialDismiss} />
      )}
    </div>
  )
}
