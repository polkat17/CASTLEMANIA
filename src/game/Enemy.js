import Phaser from 'phaser';
import { audio } from './AudioEngine.js';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, archetype, mult = { hp: 1, dmg: 1, spd: 1 }) {
    super(scene, x, y, archetype.textures[0]);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.archetype = archetype;
    this.maxHp = Math.round(archetype.hp * mult.hp);
    this.hp = this.maxHp;
    this.damage = Math.round(archetype.damage * mult.dmg) || 1;
    this.moveSpeed = archetype.speed * mult.spd;
    this.behavior = archetype.behavior;
    this.ranged = !!archetype.ranged;

    this.body.setSize(archetype.w * 0.8, archetype.h * 0.85);
    if (this.behavior === 'flyer' || this.behavior === 'floater') {
      this.body.setAllowGravity(false);
    }

    this.animTimer = 0;
    this.animFrame = 0;
    this.floatBase = y;
    this.floatPhase = Math.random() * Math.PI * 2;
    this.attackTimer = Phaser.Math.Between(400, 1200);
    this.hitFlash = 0;
    this.contactCooldown = 0;
    this.dead = false;
  }

  takeDamage(amount) {
    if (this.dead) return false;
    this.hp -= amount;
    this.hitFlash = 120;
    audio.sfx('enemyHit');
    if (this.hp <= 0) {
      this.dead = true;
      audio.sfx('enemyDie');
      return true;
    }
    return false;
  }

  update(delta, target) {
    if (this.dead) return;
    const dx = target.x - this.x;
    const dir = dx > 0 ? 1 : -1;
    this.flipX = dir === -1;

    if (this.behavior === 'walker') {
      const dist = Math.abs(dx);
      if (dist > 20) {
        this.setVelocityX(dir * this.moveSpeed);
      } else {
        this.setVelocityX(0);
      }
    } else if (this.behavior === 'flyer') {
      this.setVelocityX(dir * this.moveSpeed);
      this.floatPhase += delta * 0.006;
      this.y = this.floatBase + Math.sin(this.floatPhase) * 12;
    } else if (this.behavior === 'floater') {
      const dist = Math.abs(dx);
      const speed = dist > 40 ? this.moveSpeed : this.moveSpeed * 0.3;
      this.setVelocityX(dir * speed);
      this.floatPhase += delta * 0.004;
      this.setVelocityY(Math.sin(this.floatPhase) * 20);
    }

    if (this.ranged) {
      this.attackTimer -= delta;
      if (this.attackTimer <= 0) {
        this.attackTimer = Phaser.Math.Between(1400, 2400);
        this.scene.events.emit('enemy-projectile', {
          x: this.x, y: this.y, dir, damage: this.damage, archetypeKey: this.archetype.key,
        });
      }
    }

    if (this.contactCooldown > 0) this.contactCooldown -= delta;

    if (this.hitFlash > 0) {
      this.hitFlash -= delta;
      this.setTintFill(0xffffff);
    } else {
      this.clearTint();
    }

    this.animTimer += delta;
    const frameMs = this.behavior === 'flyer' ? 100 : 220;
    if (this.animTimer > frameMs) {
      this.animTimer = 0;
      this.animFrame = 1 - this.animFrame;
      const key = this.archetype.textures[this.animFrame];
      if (this.texture.key !== key && this.hitFlash <= 0) this.setTexture(key);
    }
  }
}
