import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './game/Constants.js';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { HubScene } from './scenes/HubScene.js';
import { RoomChoiceScene } from './scenes/RoomChoiceScene.js';
import { CombatScene } from './scenes/CombatScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { VictoryScene } from './scenes/VictoryScene.js';
import { TouchUIScene } from './scenes/TouchUIScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'app',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#0a0a0f',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 600 },
      debug: false,
    },
  },
  scene: [BootScene, TitleScene, HubScene, RoomChoiceScene, CombatScene, TouchUIScene, GameOverScene, VictoryScene],
};

new Phaser.Game(config);
