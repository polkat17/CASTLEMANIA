import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, DIFFICULTY_COLORS, zoneForRoom } from '../game/Constants.js';
import { runState } from '../game/RunState.js';
import { generateRoomChoices } from '../game/EncounterGen.js';
import { ENEMY_ARCHETYPES } from '../game/EnemyData.js';
import { audio } from '../game/AudioEngine.js';

export class RoomChoiceScene extends Phaser.Scene {
  constructor() { super('RoomChoiceScene'); }

  create() {
    if (!runState.active) {
      runState.start();
      runState.active = true;
    }

    if (runState.isFinalRoom) {
      this.scene.start('CombatScene', { isBoss: true });
      return;
    }

    const zone = zoneForRoom(runState.roomIndex, runState.totalRooms);
    this.cameras.main.setBackgroundColor(zone.bg);
    audio.startMusic(zone.key);

    this.add.text(GAME_WIDTH / 2, 10, zone.name.toUpperCase(), {
      fontFamily: 'monospace', fontSize: '11px', color: '#f4f4f4',
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 22, `Room ${runState.roomIndex + 1} / ${runState.totalRooms}`, {
      fontFamily: 'monospace', fontSize: '8px', color: '#9a9aaa',
    }).setOrigin(0.5);
    this.add.text(6, GAME_HEIGHT - 10, `HP ${runState.hp}/${runState.maxHp}  Hearts ${runState.hearts}  Souls ${runState.soulsThisRun}`, {
      fontFamily: 'monospace', fontSize: '8px', color: '#3ad6c9',
    });

    const choices = generateRoomChoices(runState.roomIndex, runState.totalRooms);
    const cardW = 92, cardH = 120, gap = 8;
    const totalW = cardW * 3 + gap * 2;
    const startX = (GAME_WIDTH - totalW) / 2 + cardW / 2;
    const y = 96;

    choices.forEach((choice, i) => this.buildCard(choice, startX + i * (cardW + gap), y, cardW, cardH));
  }

  buildCard(choice, x, y, w, h) {
    const color = DIFFICULTY_COLORS[choice.difficulty];
    const bg = this.add.rectangle(x, y, w, h, 0x1a1622, 0.9).setStrokeStyle(2, color);
    bg.setInteractive({ useHandCursor: true });

    this.add.text(x, y - h / 2 + 10, choice.difficulty.toUpperCase(), {
      fontFamily: 'monospace', fontSize: '10px', color: Phaser.Display.Color.IntegerToColor(color).rgba,
    }).setOrigin(0.5);

    const names = choice.enemies.map((k) => ENEMY_ARCHETYPES[k].name);
    const counts = {};
    names.forEach((n) => { counts[n] = (counts[n] || 0) + 1; });
    const lines = Object.entries(counts).map(([n, c]) => `${c}x ${n}`);
    this.add.text(x, y - h / 2 + 28, lines.join('\n'), {
      fontFamily: 'monospace', fontSize: '7px', color: '#e0e0e0', align: 'center',
    }).setOrigin(0.5, 0);

    this.add.text(x, y + h / 2 - 34, `souls ${choice.rewardSouls[0]}-${choice.rewardSouls[1]}`, {
      fontFamily: 'monospace', fontSize: '7px', color: '#3ad6c9',
    }).setOrigin(0.5);
    this.add.text(x, y + h / 2 - 24, `heart ${Math.round(choice.heartChance * 100)}%  sub ${Math.round(choice.subweaponChance * 100)}%`, {
      fontFamily: 'monospace', fontSize: '6px', color: '#9a9aaa',
    }).setOrigin(0.5);

    this.add.text(x, y + h / 2 - 10, 'SELECT', {
      fontFamily: 'monospace', fontSize: '8px', color: '#f4f4f4',
    }).setOrigin(0.5);

    bg.on('pointerover', () => bg.setFillStyle(0x2a2233, 0.95));
    bg.on('pointerout', () => bg.setFillStyle(0x1a1622, 0.9));
    bg.on('pointerdown', () => {
      audio.sfx('select');
      this.scene.start('CombatScene', { encounter: choice, isBoss: false });
    });
  }
}
