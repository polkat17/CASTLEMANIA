import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/Constants.js';
import { runState } from '../game/RunState.js';
import { saveData } from '../game/SaveData.js';
import { audio } from '../game/AudioEngine.js';

export class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOverScene'); }

  create() {
    this.cameras.main.setBackgroundColor(0x0a0a0f);

    this.add.text(GAME_WIDTH / 2, 50, 'YOU HAVE FALLEN', {
      fontFamily: 'monospace', fontSize: '16px', color: '#d4483a', fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 78, `Rooms cleared: ${runState.roomIndex} / ${runState.totalRooms}`, {
      fontFamily: 'monospace', fontSize: '9px', color: '#e0e0e0',
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 92, `Souls earned this run: ${runState.soulsThisRun}`, {
      fontFamily: 'monospace', fontSize: '9px', color: '#3ad6c9',
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 106, `Total souls banked: ${saveData.souls}`, {
      fontFamily: 'monospace', fontSize: '9px', color: '#d4af37',
    }).setOrigin(0.5);

    const btn = this.add.rectangle(GAME_WIDTH / 2, 140, 140, 18, 0x8c1c2c)
      .setStrokeStyle(1, 0xffffff, 0.6).setInteractive({ useHandCursor: true });
    this.add.text(GAME_WIDTH / 2, 140, 'RETURN TO HUB', {
      fontFamily: 'monospace', fontSize: '10px', color: '#f4f4f4',
    }).setOrigin(0.5);
    const goHub = () => { audio.sfx('confirm'); this.scene.start('HubScene'); };
    btn.on('pointerdown', goHub);
    this.input.keyboard.once('keydown-SPACE', goHub);
    this.input.keyboard.once('keydown-ENTER', goHub);
  }
}
