// Enemy archetypes — classic-Castlevania-inspired silhouettes with original
// names/designs. `threat` weights how much an archetype counts toward the
// end-of-run boss mashup and room difficulty scaling.

export const ENEMY_ARCHETYPES = {
  bat: {
    key: 'bat', name: 'Grave Bat', textures: ['e_bat1', 'e_bat2'],
    w: 14, h: 8, hp: 4, damage: 1, speed: 75, behavior: 'flyer',
    threat: 1, minRoomPct: 0, color: 0x3a2a4a,
  },
  skeleton: {
    key: 'skeleton', name: 'Rattlebone', textures: ['e_skel1', 'e_skel2'],
    w: 12, h: 19, hp: 7, damage: 2, speed: 38, behavior: 'walker', ranged: true,
    threat: 2, minRoomPct: 0, color: 0xe8e0c8,
  },
  skull: {
    key: 'skull', name: 'Wailing Skull', textures: ['e_skull1', 'e_skull2'],
    w: 12, h: 12, hp: 5, damage: 1, speed: 60, behavior: 'floater',
    threat: 2, minRoomPct: 0.1, color: 0xe8e0c8,
  },
  zombie: {
    key: 'zombie', name: 'Crypt Crawler', textures: ['e_zombie1', 'e_zombie2'],
    w: 16, h: 20, hp: 11, damage: 2, speed: 24, behavior: 'walker',
    threat: 2, minRoomPct: 0, color: 0x5a6a3a,
  },
  wisp: {
    key: 'wisp', name: 'Specter Wisp', textures: ['e_wisp1', 'e_wisp2'],
    w: 14, h: 16, hp: 8, damage: 2, speed: 48, behavior: 'floater', ranged: true,
    threat: 3, minRoomPct: 0.3, color: 0x9a5ad6,
  },
  knight: {
    key: 'knight', name: 'Iron Warden', textures: ['e_knight1', 'e_knight2'],
    w: 18, h: 22, hp: 18, damage: 3, speed: 30, behavior: 'walker',
    threat: 4, minRoomPct: 0.5, color: 0x6a6a7a,
  },
};

export function difficultyScore(archetype, hpMult = 1, dmgMult = 1) {
  return archetype.hp * hpMult * (archetype.damage * dmgMult) * archetype.threat;
}

export function archetypesForProgress(progress) {
  // progress: 0..1 through the run
  return Object.values(ENEMY_ARCHETYPES).filter((a) => progress >= a.minRoomPct);
}
