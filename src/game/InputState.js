// Shared input flags fed by both keyboard and on-screen touch controls,
// so Player logic doesn't care which source produced the input.
class InputState {
  constructor() {
    this.left = false;
    this.right = false;
    this.jumpPressed = false; // edge-triggered, consumed by Player
    this.jumpHeld = false;
    this.attackPressed = false;
    this.subweaponPressed = false;
  }

  consumeJump() {
    const v = this.jumpPressed;
    this.jumpPressed = false;
    return v;
  }

  consumeAttack() {
    const v = this.attackPressed;
    this.attackPressed = false;
    return v;
  }

  consumeSubweapon() {
    const v = this.subweaponPressed;
    this.subweaponPressed = false;
    return v;
  }
}

export const inputState = new InputState();
