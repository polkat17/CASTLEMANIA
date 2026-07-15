export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 180;
export const FLOOR_Y = 156;

export const PALETTE = {
  black: 0x0a0a0f,
  white: 0xf4f4f4,
  stone: 0x4a4a5a,
  stoneDark: 0x2a2a38,
  stoneLight: 0x6a6a7a,
  blood: 0x8c1c2c,
  gold: 0xd4af37,
  soulTeal: 0x3ad6c9,
  skin: 0xe0b088,
  hair: 0x3a2a1a,
  leather: 0x5a3a2a,
  bone: 0xe8e0c8,
  ghostGreen: 0x6ad46a,
  wispPurple: 0x9a5ad6,
  fireOrange: 0xff8c3a,
  waterBlue: 0x3a8cff,
};

export const ZONES = [
  { key: 'crypt', name: 'The Crypt', bg: 0x151020, floor: 0x2a2035, accent: 0x4a3a5a },
  { key: 'dungeon', name: 'The Dungeon', bg: 0x100c0c, floor: 0x2f2020, accent: 0x5a2a2a },
  { key: 'tower', name: 'The Tower', bg: 0x0a0f18, floor: 0x1a2535, accent: 0x2a4a5a },
];

export function zoneForRoom(roomIndex, totalRooms) {
  const third = totalRooms / 3;
  if (roomIndex < third) return ZONES[0];
  if (roomIndex < third * 2) return ZONES[1];
  return ZONES[2];
}

export const DIFFICULTY_COLORS = {
  easy: 0x4ad46a,
  medium: 0xd4c23a,
  hard: 0xd4483a,
};

export const SUBWEAPONS = {
  axe: { key: 'axe', name: 'Axe', color: 0xb0b0c0, arc: true, damage: 3 },
  holyWater: { key: 'holyWater', name: 'Holy Water', color: 0x3a8cff, ground: true, damage: 2 },
  cross: { key: 'cross', name: 'Cross', color: 0xd4af37, boomerang: true, damage: 4 },
  dagger: { key: 'dagger', name: 'Dagger', color: 0xd0d0d0, straight: true, damage: 2 },
};
