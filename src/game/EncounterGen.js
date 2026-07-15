import Phaser from 'phaser';
import { archetypesForProgress, difficultyScore } from './EnemyData.js';

function pickRandom(arr) { return arr[Phaser.Math.Between(0, arr.length - 1)]; }

function buildComposition(pool, count) {
  const comp = [];
  for (let i = 0; i < count; i++) comp.push(pickRandom(pool).key);
  return comp;
}

export function generateRoomChoices(roomIndex, totalRooms) {
  const progress = totalRooms > 0 ? roomIndex / totalRooms : 0;
  const pool = archetypesForProgress(progress);
  const sorted = [...pool].sort((a, b) => difficultyScore(a) - difficultyScore(b));
  const easyPool = sorted.slice(0, Math.max(2, Math.ceil(sorted.length / 2)));
  const hardPool = sorted.slice(Math.floor(sorted.length / 3));

  const statMult = 1 + roomIndex * 0.1;

  const easy = {
    difficulty: 'easy',
    enemies: buildComposition(easyPool, 1),
    statMult,
    rewardSouls: [4, 7],
    heartChance: 0.15,
    subweaponChance: 0.05,
  };
  const medium = {
    difficulty: 'medium',
    enemies: buildComposition(pool, Phaser.Math.Between(2, 3)),
    statMult,
    rewardSouls: [8, 13],
    heartChance: 0.3,
    subweaponChance: 0.2,
  };
  const hard = {
    difficulty: 'hard',
    enemies: buildComposition(hardPool, Phaser.Math.Between(2, 3)).concat(
      Math.random() < 0.5 ? [pickRandom(hardPool).key] : []
    ),
    statMult: statMult * 1.15,
    rewardSouls: [15, 24],
    heartChance: 0.55,
    subweaponChance: 0.45,
  };

  return [easy, medium, hard];
}
