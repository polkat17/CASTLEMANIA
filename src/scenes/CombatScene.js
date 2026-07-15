import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, FLOOR_Y, zoneForRoom, SUBWEAPONS } from '../game/Constants.js';
import { ENEMY_ARCHETYPES } from '../game/EnemyData.js';
import { runState } from '../game/RunState.js';
import { Enemy } from '../game/Enemy.js';
import { Boss, pickBossArchetypes, bossName } from '../game/BossFactory.js';
import { Player } from '../game/Player.js';
import { KeyboardControls } from '../game/KeyboardControls.js';
import { isTouchDevice } from './TouchUIScene.js';
import { audio } from '../game/AudioEngine.js';

export class CombatScene extends Phaser.Scene {
  constructor() { super('CombatScene'); }

  init(data) {
    this.isBoss = !!data.isBoss;
    this.encounter = data.encounter || null;
  }

  create() {
    this.zone = zoneForRoom(runState.roomIndex, runState.totalRooms);
    this.cameras.main.setBackgroundColor(this.zone.bg);
    audio.startMusic(this.isBoss ? 'boss' : this.zone.key);

    this.drawBackground();

    this.physics.world.setBounds(0, 0, GAME_WIDTH, FLOOR_Y + 24);
    this.ground = this.physics.add.staticGroup();
    const groundRect = this.add.rectangle(GAME_WIDTH / 2, FLOOR_Y + 12, GAME_WIDTH, 24, this.zone.floor);
    this.physics.add.existing(groundRect, true);
    this.ground.add(groundRect);

    this.player = new Player(this, 28, FLOOR_Y - 30);
    this.keyboard = new KeyboardControls(this);

    if (isTouchDevice()) this.scene.launch('TouchUIScene');

    this.enemies = this.physics.add.group();
    this.playerProjectiles = this.physics.add.group();
    this.enemyProjectiles = this.physics.add.group();

    if (this.isBoss) this.spawnBoss();
    else this.spawnEncounter();

    this.physics.add.collider(this.player, this.ground);
    this.physics.add.collider(this.enemies, this.ground);

    this.physics.add.overlap(this.player.attackHitbox, this.enemies, (hb, enemyObj) => this.onWhipHit(enemyObj));
    this.physics.add.overlap(this.player, this.enemies, (playerObj, enemyObj) => this.onEnemyContact(enemyObj));
    this.physics.add.overlap(this.player, this.enemyProjectiles, (playerObj, proj) => this.onProjectileHitPlayer(proj));
    this.physics.add.overlap(this.playerProjectiles, this.enemies, (proj, enemyObj) => this.onProjectileHitEnemy(proj, enemyObj));

    this.events.on('player-subweapon', (spec) => this.spawnSubweaponProjectile(spec));
    this.events.on('enemy-projectile', (spec) => this.spawnEnemyProjectile(spec));

    this.buildHud();
    this.roomOver = false;
    this.deathHandled = false;

    this.events.once('shutdown', () => {
      this.scene.stop('TouchUIScene');
    });
  }

  drawBackground() {
    const g = this.add.graphics();
    g.fillStyle(this.zone.bg, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    g.fillStyle(this.zone.accent, 0.35);
    for (let i = 0; i < 4; i++) {
      g.fillRect(20 + i * 80, 0, 14, FLOOR_Y);
    }
    g.fillStyle(this.zone.floor, 1);
    g.fillRect(0, FLOOR_Y, GAME_WIDTH, GAME_HEIGHT - FLOOR_Y);
    g.fillStyle(this.zone.accent, 0.6);
    g.fillRect(0, FLOOR_Y, GAME_WIDTH, 2);
  }

  spawnEncounter() {
    const keys = this.encounter.enemies;
    const mult = { hp: this.encounter.statMult, dmg: this.encounter.statMult, spd: 1 };
    keys.forEach((key, i) => {
      const archetype = ENEMY_ARCHETYPES[key];
      const x = 190 + (i % 3) * 40 + Phaser.Math.Between(-6, 6);
      const y = archetype.behavior === 'walker' ? FLOOR_Y - archetype.h / 2 : Phaser.Math.Between(95, 135);
      const enemy = new Enemy(this, x, y, archetype, mult);
      this.enemies.add(enemy);
      enemy.body.setAllowGravity(enemy.behavior === 'walker');
    });
  }

  spawnBoss() {
    const [archA, archB] = pickBossArchetypes();
    const boss = new Boss(this, 230, FLOOR_Y - archA.h, archA, archB, runState.roomIndex);
    this.enemies.add(boss);
    boss.body.setAllowGravity(boss.behavior === 'walker');
    this.boss = boss;
    this.add.text(GAME_WIDTH / 2, 6, bossName(archA, archB).toUpperCase(), {
      fontFamily: 'monospace', fontSize: '11px', color: '#d4483a',
    }).setOrigin(0.5, 0);
  }

  spawnSubweaponProjectile(spec) {
    const def = SUBWEAPONS[spec.type];
    if (!def) return;
    const key = `sw_${def.key}`;
    const proj = this.physics.add.sprite(spec.x, spec.y, key);
    proj.setData('kind', 'player');
    proj.setData('type', def.key);
    proj.setData('dmg', def.damage + Math.floor(runState.whipDmg / 2));
    proj.setData('spawnX', spec.x);
    proj.setData('life', 1400);
    this.playerProjectiles.add(proj);
    if (def.arc) {
      proj.body.setAllowGravity(true);
      proj.setVelocity(spec.facing * 130, -210);
    } else if (def.ground) {
      proj.body.setAllowGravity(true);
      proj.setVelocity(spec.facing * 150, -50);
    } else if (def.boomerang) {
      proj.body.setAllowGravity(false);
      proj.setVelocity(spec.facing * 190, 0);
      proj.setData('phase', 'out');
    } else {
      proj.body.setAllowGravity(false);
      proj.setVelocity(spec.facing * 220, 0);
    }
  }

  spawnEnemyProjectile(spec) {
    const key = spec.archetypeKey === 'wisp' ? 'ep_bolt' : 'ep_bone';
    const proj = this.physics.add.sprite(spec.x, spec.y, key);
    proj.setData('dmg', spec.damage);
    proj.setData('life', 2200);
    this.enemyProjectiles.add(proj);
    proj.body.setAllowGravity(false);
    proj.setVelocity(spec.dir * 130, 0);
  }

  onWhipHit(enemyObj) {
    if (!this.player.attacking) return;
    if (enemyObj.getData && enemyObj.getData('hitThisSwing')) return;
    const died = enemyObj.takeDamage(runState.whipDmg);
    enemyObj.setData('hitThisSwing', true);
    this.time.delayedCall(200, () => enemyObj.setData && enemyObj.setData('hitThisSwing', false));
    if (died) this.onEnemyDied(enemyObj);
  }

  onProjectileHitEnemy(proj, enemyObj) {
    if (!proj.active) return;
    const died = enemyObj.takeDamage(proj.getData('dmg'));
    if (proj.getData('type') !== 'holyWater') proj.destroy();
    if (died) this.onEnemyDied(enemyObj);
  }

  onProjectileHitPlayer(proj) {
    if (!proj.active) return;
    const dmg = proj.getData('dmg');
    const projX = proj.x;
    proj.destroy();
    this.player.takeDamage(dmg, projX);
  }

  onEnemyContact(enemyObj) {
    if (enemyObj.dead) return;
    if (enemyObj.contactCooldown > 0) return;
    enemyObj.contactCooldown = 500;
    this.player.takeDamage(enemyObj.damage, enemyObj.x);
  }

  onEnemyDied(enemyObj) {
    runState.recordEnemyDefeated(enemyObj.archetype);
    enemyObj.body.enable = false;
    this.tweens.add({
      targets: enemyObj, alpha: 0, duration: 200,
      onComplete: () => { this.enemies.remove(enemyObj, true, true); },
    });
    if (this.isBoss && enemyObj === this.boss) {
      this.onBossDefeated();
    }
  }

  onBossDefeated() {
    this.roomOver = true;
    audio.stopMusic();
    const soulsReward = Phaser.Math.Between(40, 60);
    runState.addSouls(soulsReward);
    runState.end(true);
    this.time.delayedCall(900, () => this.scene.start('VictoryScene', { soulsReward }));
  }

  checkRoomClear() {
    if (this.roomOver || this.isBoss) return;
    if (this.enemies.countActive(true) === 0 && this.enemies.getChildren().length === 0) {
      this.roomOver = true;
      this.grantRoomRewards();
      runState.onRoomCleared();
      this.time.delayedCall(700, () => this.scene.start('RoomChoiceScene'));
    }
  }

  grantRoomRewards() {
    const [min, max] = this.encounter.rewardSouls;
    const souls = Phaser.Math.Between(min, max);
    runState.addSouls(souls);
    audio.sfx('pickupSoul');
    let msg = `+${souls} souls`;
    if (Math.random() < this.encounter.heartChance) {
      const hearts = Phaser.Math.Between(2, 4);
      runState.addHearts(hearts);
      msg += `  +${hearts} hearts`;
    }
    if (!runState.subweapon && Math.random() < this.encounter.subweaponChance) {
      const options = Object.keys(SUBWEAPONS);
      runState.subweapon = options[Phaser.Math.Between(0, options.length - 1)];
      msg += `  found ${SUBWEAPONS[runState.subweapon].name}!`;
    }
    const toast = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, msg, {
      fontFamily: 'monospace', fontSize: '9px', color: '#3ad6c9', backgroundColor: '#000000aa', padding: { x: 6, y: 4 },
    }).setOrigin(0.5);
    this.tweens.add({ targets: toast, y: toast.y - 16, alpha: 0, duration: 650, delay: 200 });
  }

  buildHud() {
    this.hpBarBg = this.add.rectangle(6, 6, 60, 6, 0x330000).setOrigin(0, 0);
    this.hpBarFill = this.add.rectangle(6, 6, 60, 6, 0xd4483a).setOrigin(0, 0);
    this.heartsText = this.add.text(6, 15, '', { fontFamily: 'monospace', fontSize: '8px', color: '#3a8cff' });
    this.soulsText = this.add.text(6, 25, '', { fontFamily: 'monospace', fontSize: '8px', color: '#3ad6c9' });
    this.roomText = this.add.text(GAME_WIDTH - 6, 6, '', { fontFamily: 'monospace', fontSize: '8px', color: '#f4f4f4' }).setOrigin(1, 0);
    if (this.isBoss) {
      this.bossHpBg = this.add.rectangle(GAME_WIDTH / 2, 18, 200, 6, 0x330000).setOrigin(0.5, 0);
      this.bossHpFill = this.add.rectangle(GAME_WIDTH / 2, 18, 200, 6, 0xd4af37).setOrigin(0.5, 0);
    }
  }

  updateHud() {
    const hpPct = Phaser.Math.Clamp(runState.hp / runState.maxHp, 0, 1);
    this.hpBarFill.width = 60 * hpPct;
    this.heartsText.setText(`Hearts: ${runState.hearts}${runState.subweapon ? '  [' + SUBWEAPONS[runState.subweapon].name + ']' : ''}`);
    this.soulsText.setText(`Souls: ${runState.soulsThisRun}`);
    this.roomText.setText(this.isBoss ? 'FINAL BATTLE' : `Room ${runState.roomIndex + 1}/${runState.totalRooms}`);
    if (this.isBoss && this.boss) {
      const pct = Phaser.Math.Clamp(this.boss.hp / this.boss.maxHp, 0, 1);
      this.bossHpFill.width = 200 * pct;
    }
  }

  updateProjectiles(delta) {
    this.playerProjectiles.getChildren().slice().forEach((proj) => {
      const life = proj.getData('life') - delta;
      proj.setData('life', life);
      if (proj.getData('type') === 'cross') {
        const dist = Math.abs(proj.x - proj.getData('spawnX'));
        if (proj.getData('phase') === 'out' && dist > 70) {
          proj.setData('phase', 'back');
          proj.setVelocityX(-proj.body.velocity.x);
        }
        if (proj.getData('phase') === 'back' && Phaser.Math.Distance.Between(proj.x, proj.y, this.player.x, this.player.y) < 12) {
          proj.destroy();
          return;
        }
      }
      if (life <= 0 || proj.y > GAME_HEIGHT + 20 || proj.x < -20 || proj.x > GAME_WIDTH + 20) proj.destroy();
    });
    this.enemyProjectiles.getChildren().slice().forEach((proj) => {
      const life = proj.getData('life') - delta;
      proj.setData('life', life);
      if (life <= 0 || proj.x < -20 || proj.x > GAME_WIDTH + 20) proj.destroy();
    });
  }

  update(time, delta) {
    if (runState.hp <= 0 && !this.deathHandled) {
      this.deathHandled = true;
      this.roomOver = true;
      audio.stopMusic();
      audio.sfx('death');
      runState.end(false);
      this.time.delayedCall(900, () => this.scene.start('GameOverScene'));
    }

    this.keyboard.poll();
    this.player.update(delta, FLOOR_Y);
    this.enemies.getChildren().slice().forEach((e) => e.update(delta, this.player));
    this.updateProjectiles(delta);
    this.updateHud();
    this.checkRoomClear();
  }
}
