import { inputState } from './InputState.js';

export class KeyboardControls {
  constructor(scene) {
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.wasd = scene.input.keyboard.addKeys('W,A,S,D');
    this.jumpKeys = scene.input.keyboard.addKeys('Z,SPACE,UP,W');
    this.attackKey = scene.input.keyboard.addKey('X');
    this.subKey = scene.input.keyboard.addKey('C');
    this._jumpWasDown = false;
    this._attackWasDown = false;
    this._subWasDown = false;
  }

  poll() {
    const left = this.cursors.left.isDown || this.wasd.A.isDown;
    const right = this.cursors.right.isDown || this.wasd.D.isDown;
    inputState.left = left;
    inputState.right = right;

    const jumpDown = this.jumpKeys.Z.isDown || this.jumpKeys.SPACE.isDown || this.jumpKeys.UP.isDown || this.jumpKeys.W.isDown;
    if (jumpDown && !this._jumpWasDown) inputState.jumpPressed = true;
    inputState.jumpHeld = jumpDown;
    this._jumpWasDown = jumpDown;

    const attackDown = this.attackKey.isDown;
    if (attackDown && !this._attackWasDown) inputState.attackPressed = true;
    this._attackWasDown = attackDown;

    const subDown = this.subKey.isDown;
    if (subDown && !this._subWasDown) inputState.subweaponPressed = true;
    this._subWasDown = subDown;
  }
}
