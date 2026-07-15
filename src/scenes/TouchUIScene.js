import Phaser from 'phaser';
import { inputState } from '../game/InputState.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/Constants.js';

function makeButton(scene, x, y, r, label, onDown, onUp) {
  const circle = scene.add.circle(x, y, r, 0xffffff, 0.12).setStrokeStyle(1, 0xffffff, 0.35);
  circle.setScrollFactor(0).setDepth(1000).setInteractive({ useHandCursor: false });
  const text = scene.add.text(x, y, label, { fontFamily: 'monospace', fontSize: '10px', color: '#ffffff' })
    .setOrigin(0.5).setAlpha(0.7).setDepth(1001);
  circle.on('pointerdown', onDown);
  circle.on('pointerup', onUp);
  circle.on('pointerout', onUp);
  return circle;
}

export class TouchUIScene extends Phaser.Scene {
  constructor() { super('TouchUIScene'); }

  create() {
    const y = GAME_HEIGHT - 24;
    makeButton(this, 20, y, 14, '<', () => { inputState.left = true; }, () => { inputState.left = false; });
    makeButton(this, 48, y, 14, '>', () => { inputState.right = true; }, () => { inputState.right = false; });
    makeButton(this, 78, y - 4, 14, 'JMP', () => { inputState.jumpPressed = true; inputState.jumpHeld = true; }, () => { inputState.jumpHeld = false; });

    makeButton(this, GAME_WIDTH - 44, y - 4, 15, 'ATK', () => { inputState.attackPressed = true; }, () => {});
    makeButton(this, GAME_WIDTH - 16, y - 4, 13, 'SUB', () => { inputState.subweaponPressed = true; }, () => {});
  }
}
