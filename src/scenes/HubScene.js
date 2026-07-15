import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../game/Constants.js';
import { saveData, UPGRADE_DEFS } from '../game/SaveData.js';
import { audio } from '../game/AudioEngine.js';

export class HubScene extends Phaser.Scene {
  constructor() { super('HubScene'); }

  create() {
    this.cameras.main.setBackgroundColor(0x120e18);
    audio.startMusic('crypt');

    this.add.text(GAME_WIDTH / 2, 12, 'HUNTER\'S HUB', {
      fontFamily: 'monospace', fontSize: '14px', color: '#d4af37', fontStyle: 'bold',
    }).setOrigin(0.5);

    this.soulsText = this.add.text(GAME_WIDTH / 2, 26, '', {
      fontFamily: 'monospace', fontSize: '9px', color: '#3ad6c9',
    }).setOrigin(0.5);

    this.rows = [];
    const keys = Object.keys(UPGRADE_DEFS);
    keys.forEach((key, i) => this.buildRow(key, 40 + i * 20));

    this.refresh();

    const startBtn = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 16, 130, 18, PALETTE.blood)
      .setStrokeStyle(1, 0xffffff, 0.6).setInteractive({ useHandCursor: true });
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 16, 'BEGIN THE HUNT', {
      fontFamily: 'monospace', fontSize: '10px', color: '#f4f4f4',
    }).setOrigin(0.5);
    startBtn.on('pointerdown', () => {
      audio.sfx('confirm');
      this.scene.start('RoomChoiceScene');
    });
    startBtn.on('pointerover', () => startBtn.setFillStyle(0xa02030));
    startBtn.on('pointerout', () => startBtn.setFillStyle(PALETTE.blood));
  }

  buildRow(key, y) {
    const def = UPGRADE_DEFS[key];
    const nameText = this.add.text(10, y, '', { fontFamily: 'monospace', fontSize: '8px', color: '#f4f4f4' });
    const descText = this.add.text(10, y + 9, '', { fontFamily: 'monospace', fontSize: '7px', color: '#9a9aaa' });
    const btn = this.add.rectangle(GAME_WIDTH - 34, y + 5, 46, 14, 0x2a2a38)
      .setStrokeStyle(1, 0xd4af37, 0.7).setInteractive({ useHandCursor: true });
    const btnText = this.add.text(GAME_WIDTH - 34, y + 5, '', { fontFamily: 'monospace', fontSize: '7px', color: '#d4af37' }).setOrigin(0.5);
    btn.on('pointerdown', () => {
      if (saveData.buyUpgrade(key)) {
        audio.sfx('confirm');
        this.refresh();
      } else {
        audio.sfx('select');
      }
    });
    this.rows.push({ key, nameText, descText, btn, btnText });
  }

  refresh() {
    this.soulsText.setText(`SOULS: ${saveData.souls}`);
    for (const row of this.rows) {
      const def = UPGRADE_DEFS[row.key];
      const level = saveData.getUpgradeLevel(row.key);
      const cost = saveData.upgradeCost(row.key);
      row.nameText.setText(`${def.name}  [Lv ${level}/${def.max}]`);
      row.descText.setText(def.desc);
      if (cost === null) {
        row.btnText.setText('MAX');
        row.btn.setStrokeStyle(1, 0x555555, 0.7);
      } else {
        row.btnText.setText(`${cost}s`);
        row.btn.setStrokeStyle(1, saveData.canAfford(cost) ? 0xd4af37 : 0x883333, 0.7);
      }
    }
  }
}
