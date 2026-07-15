import Phaser from 'phaser';
import { inputState } from '../game/InputState.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/Constants.js';

export function isTouchDevice() {
  return ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
}

function makeButton(scene, x, y, r, onDown, onUp, drawIcon) {
  const bg = scene.add.circle(x, y, r, 0xffffff, 0.14).setStrokeStyle(1.5, 0xffffff, 0.5);
  bg.setScrollFactor(0).setDepth(1000).setInteractive({ useHandCursor: false });
  const icon = scene.add.graphics().setDepth(1001);
  drawIcon(icon, x, y, r);
  const setPressed = (pressed) => {
    bg.setFillStyle(0xffffff, pressed ? 0.32 : 0.14);
  };
  bg.on('pointerdown', () => { setPressed(true); onDown(); });
  bg.on('pointerup', () => { setPressed(false); onUp(); });
  bg.on('pointerout', () => { setPressed(false); onUp(); });
  return bg;
}

export class TouchUIScene extends Phaser.Scene {
  constructor() { super('TouchUIScene'); }

  create() {
    const dpadY = GAME_HEIGHT - 30;
    const dpadR = 18;
    const leftX = 30;
    const rightX = 30 + dpadR * 1.9;

    makeButton(this, leftX, dpadY, dpadR,
      () => { inputState.left = true; }, () => { inputState.left = false; },
      (g, x, y, r) => {
        g.fillStyle(0xffffff, 0.85);
        g.fillTriangle(x - r * 0.35, y, x + r * 0.25, y - r * 0.4, x + r * 0.25, y + r * 0.4);
      });
    makeButton(this, rightX, dpadY, dpadR,
      () => { inputState.right = true; }, () => { inputState.right = false; },
      (g, x, y, r) => {
        g.fillStyle(0xffffff, 0.85);
        g.fillTriangle(x + r * 0.35, y, x - r * 0.25, y - r * 0.4, x - r * 0.25, y + r * 0.4);
      });
    makeButton(this, rightX + dpadR * 1.9, dpadY, dpadR,
      () => { inputState.jumpPressed = true; inputState.jumpHeld = true; }, () => { inputState.jumpHeld = false; },
      (g, x, y, r) => {
        g.fillStyle(0xffffff, 0.85);
        g.fillTriangle(x, y - r * 0.4, x - r * 0.35, y + r * 0.25, x + r * 0.35, y + r * 0.25);
      });

    const atkX = GAME_WIDTH - 30;
    const subX = GAME_WIDTH - 30 - dpadR * 2.1;
    makeButton(this, subX, dpadY, dpadR,
      () => { inputState.subweaponPressed = true; }, () => {},
      (g, x, y, r) => {
        g.fillStyle(0x3ad6c9, 0.9);
        g.fillCircle(x, y, r * 0.32);
      });
    makeButton(this, atkX, dpadY, dpadR + 3,
      () => { inputState.attackPressed = true; }, () => {},
      (g, x, y, r) => {
        g.fillStyle(0xd4483a, 0.9);
        g.fillRect(x - r * 0.35, y - r * 0.12, r * 0.7, r * 0.24);
      });
  }
}
