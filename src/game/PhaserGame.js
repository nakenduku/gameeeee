import Phaser from 'phaser'
import GameScene from './scenes/GameScene'
import UIScene from './scenes/UIScene'

export function createPhaserGame(containerId, shooterType) {
  const config = {
    type: Phaser.AUTO,
    parent: containerId,
    backgroundColor: '#000814',
    scene: [GameScene, UIScene],
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: '100%',
      height: '100%',
    },
    render: {
      antialias: true,
      roundPixels: false,
      transparent: false,
    },
    input: {
      touch: true,
      mouse: true,
    },
    dom: {
      createContainer: false,
    },
  }

  const game = new Phaser.Game(config)

  // Once ready, start GameScene with shooter data, then launch UIScene on top
  game.events.once('ready', () => {
    // Start GameScene with shooter type passed as data
    game.scene.start('GameScene', { shooter: shooterType })
    
    // Launch UIScene in parallel (runs on top of GameScene)
    game.scene.start('UIScene')
  })

  return game
}
