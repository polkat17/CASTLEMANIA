import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../game/Constants.js';
import { audio } from '../game/AudioEngine.js';
import { saveData } from '../game/SaveData.js';

export class TitleScene extends Phaser.Scene {
  constructor() { super('TitleScene'); }

  create() {
    this.cameras.main.setBackgroundColor(PALETTE.black);

    // moody backdrop: silhouette castle blocks
    const g = this.add.graphics();
    g.fillStyle(0x150f1f, 1);
    g.fillRect(0, GAME_HEIGHT - 50, GAME_WIDTH, 50);
    g.fillStyle(0x0d0912, 1);
    for (let i = 0; i < 5; i++) {
      const bx = 10 + i * 62;
      g.fillRect(bx, GAME_HEIGHT - 90 - (i % 2 === 0 ? 20 : 0), 40, 90);
    }
    g.fillStyle(PALETTE.blood, 0.9);
    g.fillCircle(GAME_WIDTH - 40, 30, 14);

    this.add.text(GAME_WIDTH / 2, 46, 'CASTLEMANIA', {
      fontFamily: 'monospace', fontSize: '26px', color: '#d4483a', fontStyle: 'bold',
    }).setOrigin(0.5).setShadow(2, 2, '#000000', 0, true, true);

    this.add.text(GAME_WIDTH / 2, 70, 'a roguelike hunt through the night', {
      fontFamily: 'monospace', fontSize: '8px', color: '#9a9aaa',
    }).setOrigin(0.5);

    const startText = this.add.text(GAME_WIDTH / 2, 130, 'TAP OR PRESS START', {
      fontFamily: 'monospace', fontSize: '11px', color: '#f4f4f4',
    }).setOrigin(0.5);
    this.tweens.add({ targets: startText, alpha: 0.2, duration: 650, yoyo: true, repeat: -1 });

    this.add.text(GAME_WIDTH / 2, 160, `Souls banked: ${saveData.souls}`, {
      fontFamily: 'monospace', fontSize: '9px', color: '#3ad6c9',
    }).setOrigin(0.5);

    const begin = () => {
      audio.resume();
      audio.sfx('confirm');
      this.scene.start('HubScene');
    };

    this.input.once('pointerdown', begin);
    this.input.keyboard.once('keydown-SPACE', begin);
    this.input.keyboard.once('keydown-ENTER', begin);
  }
}
