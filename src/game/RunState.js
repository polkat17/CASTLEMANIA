import Phaser from 'phaser';
import { saveData } from './SaveData.js';
import { difficultyScore } from './EnemyData.js';

// Tracks the state of the single current roguelike run (resets each run,
// permadeath on player death). Souls earned are banked to SaveData
// immediately as they're picked up.
class RunState {
  constructor() {
    this.active = false;
  }

  start() {
    this.active = true;
    const base = saveData.getPlayerBaseStats();
    this.totalRooms = Phaser.Math.Between(8, 12);
    this.roomIndex = 0; // 0-based, completed rooms count
    this.maxHp = base.maxHp;
    this.hp = base.maxHp;
    this.whipDmg = base.whipDmg;
    this.moveSpeed = base.speed;
    this.hearts = base.startHearts;
    this.maxHearts = 16;
    this.subweapon = null;
    this.soulsThisRun = 0;
    this.vitality = base.vitality;
    this.encounteredEnemies = []; // { key, score } for boss mashup
    this.pendingEncounter = null;
  }

  get progress() {
    return this.totalRooms > 0 ? this.roomIndex / this.totalRooms : 0;
  }

  get isFinalRoom() {
    return this.roomIndex >= this.totalRooms;
  }

  recordEnemyDefeated(archetype) {
    const score = difficultyScore(archetype);
    this.encounteredEnemies.push({ key: archetype.key, score });
  }

  getToughestEnemies(n = 2) {
    return [...this.encounteredEnemies]
      .sort((a, b) => b.score - a.score)
      .slice(0, n)
      .map((e) => e.key);
  }

  addSouls(amount) {
    this.soulsThisRun += amount;
    saveData.addSouls(amount);
  }

  damagePlayer(amount) {
    this.hp = Math.max(0, this.hp - amount);
    return this.hp <= 0;
  }

  healPlayer(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  addHearts(amount) {
    this.hearts = Math.min(this.maxHearts, this.hearts + amount);
  }

  spendHeart() {
    if (this.hearts <= 0) return false;
    this.hearts -= 1;
    return true;
  }

  onRoomCleared() {
    this.roomIndex += 1;
    if (this.vitality > 0) {
      this.healPlayer(this.vitality * 2);
    }
  }

  end(won) {
    saveData.recordRunEnd(this.roomIndex, won);
    this.active = false;
  }
}

export const runState = new RunState();
