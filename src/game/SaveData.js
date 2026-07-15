const STORAGE_KEY = 'castlemania_save_v1';

const DEFAULT_SAVE = {
  souls: 0,
  upgrades: {
    maxHp: 0,      // +2 HP per level
    whipDmg: 0,     // +1 dmg per level
    speed: 0,       // +movement speed per level
    startHearts: 0, // +2 starting hearts per level
    vitality: 0,    // faster HP regen between rooms
  },
  bestRoomsCleared: 0,
  runsCompleted: 0,
};

export const UPGRADE_DEFS = {
  maxHp: { name: 'Vampire Blood', desc: '+2 Max HP', baseCost: 15, costMult: 1.6, max: 8 },
  whipDmg: { name: 'Blessed Whip', desc: '+1 Whip Damage', baseCost: 20, costMult: 1.7, max: 6 },
  speed: { name: 'Hunter\'s Boots', desc: '+Move Speed', baseCost: 15, costMult: 1.6, max: 5 },
  startHearts: { name: 'Heart Reserve', desc: '+2 Starting Hearts', baseCost: 12, costMult: 1.5, max: 5 },
  vitality: { name: 'Sacred Vitality', desc: 'Regen HP between rooms', baseCost: 25, costMult: 1.8, max: 3 },
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_SAVE), ...parsed, upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) } };
  } catch (e) {
    return structuredClone(DEFAULT_SAVE);
  }
}

function save(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    // storage unavailable — ignore, run in-memory only
  }
}

class SaveManager {
  constructor() {
    this.data = load();
  }

  get souls() { return this.data.souls; }

  addSouls(amount) {
    this.data.souls = Math.max(0, this.data.souls + Math.round(amount));
    save(this.data);
    return this.data.souls;
  }

  canAfford(cost) { return this.data.souls >= cost; }

  upgradeCost(key) {
    const def = UPGRADE_DEFS[key];
    const level = this.data.upgrades[key] || 0;
    if (level >= def.max) return null;
    return Math.round(def.baseCost * Math.pow(def.costMult, level));
  }

  buyUpgrade(key) {
    const cost = this.upgradeCost(key);
    if (cost === null || !this.canAfford(cost)) return false;
    this.data.souls -= cost;
    this.data.upgrades[key] = (this.data.upgrades[key] || 0) + 1;
    save(this.data);
    return true;
  }

  getUpgradeLevel(key) { return this.data.upgrades[key] || 0; }

  recordRunEnd(roomsCleared, won) {
    if (roomsCleared > this.data.bestRoomsCleared) this.data.bestRoomsCleared = roomsCleared;
    if (won) this.data.runsCompleted += 1;
    save(this.data);
  }

  // Derived player stats from upgrades
  getPlayerBaseStats() {
    return {
      maxHp: 16 + this.data.upgrades.maxHp * 2,
      whipDmg: 2 + this.data.upgrades.whipDmg,
      speed: 90 + this.data.upgrades.speed * 6,
      startHearts: this.data.upgrades.startHearts * 2,
      vitality: this.data.upgrades.vitality,
    };
  }
}

export const saveData = new SaveManager();
