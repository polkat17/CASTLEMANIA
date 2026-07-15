import Phaser from 'phaser';
import { inputState } from './InputState.js';
import { runState } from './RunState.js';
import { audio } from './AudioEngine.js';

const WALK_FRAME_MS = 120;
const ACCEL_RATE = 1400;
const DRAG_RATE = 1600;
const FALL_GRAVITY_BOOST = 500;
const JUMP_VELOCITY = -280;
const JUMP_CUTOFF_VELOCITY = -90;

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'p_idle');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.body.setSize(10, 20).setOffset(3, 2);

    this.facing = 1;
    this.state = 'idle';
    this.animTimer = 0;
    this.animFrame = 0;
    this.attacking = false;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.invincible = false;
    this.invincibleTimer = 0;
    this.hurtTimer = 0;
    this.subCooldown = 0;

    this.attackHitbox = scene.add.rectangle(x, y, 12, 6, 0xff0000, 0);
    scene.physics.add.existing(this.attackHitbox);
    this.attackHitbox.body.enable = false;

    this.onGround = true;
  }

  get isDead() { return runState.hp <= 0; }

  tryJump() {
    if (this.body.blocked.down || this.body.touching.down) {
      this.setVelocityY(JUMP_VELOCITY);
      audio.sfx('jump');
    }
  }

  performAttack() {
    if (this.attackCooldown > 0 || this.attacking) return;
    this.attacking = true;
    this.attackTimer = 160;
    this.attackCooldown = 260;
    audio.sfx('attack');
    const offsetX = this.facing === 1 ? 13 : -13;
    this.attackHitbox.body.enable = true;
    this.attackHitbox.setPosition(this.x + offsetX, this.y - 2);
  }

  fireSubweapon() {
    if (this.subCooldown > 0) return null;
    if (!runState.subweapon) return null;
    if (!runState.spendHeart()) return null;
    this.subCooldown = 500;
    audio.sfx('subweapon');
    return { type: runState.subweapon, x: this.x, y: this.y, facing: this.facing };
  }

  takeDamage(amount, knockbackFromX) {
    if (this.invincible || this.isDead) return false;
    const died = runState.damagePlayer(amount);
    this.invincible = true;
    this.invincibleTimer = 900;
    this.hurtTimer = 200;
    audio.sfx('playerHurt');
    const dir = this.x < knockbackFromX ? -1 : 1;
    this.setVelocity(dir * 140, -160);
    return died;
  }

  update(delta, floorY) {
    if (this.isDead) return;

    // horizontal movement with acceleration/drag for a less stiff feel
    let moveX = 0;
    if (inputState.left) moveX -= 1;
    if (inputState.right) moveX += 1;
    this.body.setMaxVelocity(runState.moveSpeed, 900);
    if (!this.hurtTimer) {
      this.body.setDragX(DRAG_RATE);
      this.body.setAccelerationX(moveX * ACCEL_RATE);
      if (moveX !== 0) this.facing = moveX;
    } else {
      this.body.setAccelerationX(0);
    }

    // heavier fall arc + variable jump height (release early for a short hop)
    this.body.setGravityY(this.body.velocity.y > 0 ? FALL_GRAVITY_BOOST : 0);
    if (this.body.velocity.y < JUMP_CUTOFF_VELOCITY && !inputState.jumpHeld) {
      this.setVelocityY(JUMP_CUTOFF_VELOCITY);
    }

    if (inputState.consumeJump()) this.tryJump();
    if (inputState.consumeAttack()) this.performAttack();
    if (inputState.consumeSubweapon()) {
      const spec = this.fireSubweapon();
      if (spec) this.scene.events.emit('player-subweapon', spec);
    }

    // timers
    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.subCooldown > 0) this.subCooldown -= delta;
    if (this.hurtTimer > 0) this.hurtTimer -= delta;
    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= delta;
      this.setAlpha(Math.floor(this.invincibleTimer / 80) % 2 === 0 ? 0.3 : 1);
      if (this.invincibleTimer <= 0) { this.invincible = false; this.setAlpha(1); }
    }

    if (this.attacking) {
      this.attackTimer -= delta;
      const offsetX = this.facing === 1 ? 13 : -13;
      this.attackHitbox.setPosition(this.x + offsetX, this.y - 2);
      if (this.attackTimer <= 0) {
        this.attacking = false;
        this.attackHitbox.body.enable = false;
      }
    }

    this.flipX = this.facing === -1;

    // animation state machine
    let newState = 'idle';
    if (this.hurtTimer > 0) newState = 'hurt';
    else if (this.attacking) newState = 'attack';
    else if (!this.body.blocked.down) newState = 'jump';
    else if (moveX !== 0) newState = 'walk';

    if (newState !== this.state) {
      this.state = newState;
      this.animTimer = 0;
      this.animFrame = 0;
    }
    this.animTimer += delta;
    if (this.animTimer > WALK_FRAME_MS) {
      this.animTimer = 0;
      this.animFrame = 1 - this.animFrame;
    }
    this.applyTexture();
  }

  applyTexture() {
    let key = 'p_idle';
    if (this.state === 'walk') key = this.animFrame === 0 ? 'p_walk1' : 'p_walk2';
    else if (this.state === 'attack') key = this.animFrame === 0 ? 'p_attack1' : 'p_attack2';
    else if (this.state === 'jump') key = 'p_jump';
    else if (this.state === 'hurt') key = 'p_hurt';
    if (this.texture.key !== key) this.setTexture(key);
  }

  destroy(fromScene) {
    if (this.attackHitbox) this.attackHitbox.destroy();
    super.destroy(fromScene);
  }
}
