import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/Constants.js';
import { runState } from '../game/RunState.js';
import { saveData } from '../game/SaveData.js';
import { audio } from '../game/AudioEngine.js';

export class VictoryScene extends Phaser.Scene {
  constructor() { super('VictoryScene'); }

  init(data) { this.soulsReward = data.soulsReward || 0; }

  create() {
    this.cameras.main.setBackgroundColor(0x120e18);
    audio.sfx('victory');

    this.add.text(GAME_WIDTH / 2, 44, 'THE CASTLE FALLS', {
      fontFamily: 'monospace', fontSize: '16px', color: '#d4af37', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 66, 'Your hunt is complete.', {
      fontFamily: 'monospace', fontSize: '9px', color: '#e0e0e0',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 90, `Rooms cleared: ${runState.totalRooms} / ${runState.totalRooms}`, {
      fontFamily: 'monospace', fontSize: '9px', color: '#e0e0e0',
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 104, `Boss bounty: +${this.soulsReward} souls`, {
      fontFamily: 'monospace', fontSize: '9px', color: '#3ad6c9',
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 118, `Total souls banked: ${saveData.souls}`, {
      fontFamily: 'monospace', fontSize: '9px', color: '#d4af37',
    }).setOrigin(0.5);

    const btn = this.add.rectangle(GAME_WIDTH / 2, 148, 140, 18, 0x2a2a38)
      .setStrokeStyle(1, 0xd4af37, 0.8).setInteractive({ useHandCursor: true });
    this.add.text(GAME_WIDTH / 2, 148, 'RETURN TO HUB', {
      fontFamily: 'monospace', fontSize: '10px', color: '#f4f4f4',
    }).setOrigin(0.5);
    const goHub = () => { audio.sfx('confirm'); this.scene.start('HubScene'); };
    btn.on('pointerdown', goHub);
    this.input.keyboard.once('keydown-SPACE', goHub);
    this.input.keyboard.once('keydown-ENTER', goHub);
  }
}
