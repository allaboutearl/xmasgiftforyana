import Phaser from 'phaser';
import { HouseScene } from './HouseScene.js';

export function createChristmasGame(container, callbacks) {
  const scene = new HouseScene(callbacks);

  const config = {
    type: Phaser.AUTO,
    parent: container,
    backgroundColor: '#120e18',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      powerPreference: 'default',
      transparent: false,
    },
    fps: {
      target: 60,
      smoothStep: true,
    },
    scene: [scene],
  };

  const game = new Phaser.Game(config);
  return { game, scene };
}
