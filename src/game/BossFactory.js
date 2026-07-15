import Phaser from 'phaser';
import { ENEMY_ARCHETYPES } from './EnemyData.js';
import { runState } from './RunState.js';
import { audio } from './AudioEngine.js';
import { Enemy } from './Enemy.js';

const NAME_PREFIX = {
  bat: 'Wing', skeleton: 'Bone', skull: 'Skull', zombie: 'Rot', wisp: 'Spirit', knight: 'Iron',
};
const NAME_SUFFIX = {
  bat: 'Fiend', skeleton: 'Reaper', skull: 'Wail', zombie: 'Horror', wisp: 'Wraith', knight: 'Warden',
};

export function pickBossArchetypes() {
  const toughest = runState.getToughestEnemies(2);
  let keys = toughest.filter((k) => ENEMY_ARCHETYPES[k]);
  if (keys.length < 2) {
    const pool = Object.keys(ENEMY_ARCHETYPES).filter((k) => !keys.includes(k));
    while (keys.length < 2 && pool.length) {
      keys.push(pool.splice(Phaser.Math.Between(0, pool.length - 1), 1)[0]);
    }
  }
  return [ENEMY_ARCHETYPES[keys[0]], ENEMY_ARCHETYPES[keys[1]]];
}

export function bossName(archA, archB) {
  return `${NAME_PREFIX[archA.key]}${NAME_SUFFIX[archB.key]}`;
}

export class Boss extends Enemy {
  constructor(scene, x, y, archA, archB, roomsCleared) {
    const scaleMult = 1 + roomsCleared * 0.06;
    super(scene, x, y, archA, { hp: 4.5 * scaleMult, dmg: 1.8 * scaleMult, spd: 1.1 });
    this.archB = archB;
    this.name = bossName(archA, archB);
    this.setScale(1.9);
    this.body.setSize(archA.w * 0.8, archA.h * 0.85);
    this.enraged = false;
    this.isBoss = true;
    this.setTint(archA.color);
  }

  update(delta, target) {
    if (this.dead) return;
    if (!this.enraged && this.hp <= this.maxHp * 0.5) {
      this.enrage();
    }
    super.update(delta, target);
    if (this.hitFlash <= 0) {
      // Enemy.update clears tint when not flashing; re-apply boss tint
      this.setTint(this.enraged ? this.archB.color : this.archetype.color);
    }
  }

  enrage() {
    this.enraged = true;
    this.behavior = this.archB.behavior;
    this.ranged = !!this.archB.ranged;
    this.archetype = { ...this.archetype, textures: this.archB.textures };
    if (this.behavior === 'walker') {
      this.body.setAllowGravity(true);
    } else {
      this.body.setAllowGravity(false);
    }
    this.moveSpeed *= 1.25;
    this.setTint(this.archB.color);
    audio.sfx('bossRoar');
    this.scene.cameras.main.shake(200, 0.006);
  }
}
