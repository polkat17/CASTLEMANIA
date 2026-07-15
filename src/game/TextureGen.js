import { PALETTE } from './Constants.js';

// Builds small "pixel art" textures procedurally from ASCII-grid sprite
// definitions (one character = one pixel) drawn onto a canvas, plus a
// handful of simple shape-based icons via Phaser Graphics. No external
// art files.

function pixelTex(scene, key, rows, palette) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (!ch || ch === '.' || !palette[ch]) continue;
      ctx.fillStyle = palette[ch];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas);
}

function shapeTex(scene, key, w, h, draw) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

function fillRect(g, x, y, w, h, color) {
  g.fillStyle(color, 1);
  g.fillRect(x, y, w, h);
}

export function generateAllTextures(scene) {
  generatePlayer(scene);
  generateBat(scene);
  generateSkeleton(scene);
  generateSkull(scene);
  generateZombie(scene);
  generateKnight(scene);
  generateWisp(scene);
  generateProjectiles(scene);
  generatePickups(scene);
  generateParticles(scene);
}

// ---------------------------------------------------------------------
// Player — cloaked vampire hunter. Cape trails on the back side and the
// eye is offset toward the front, so flipX turning reads clearly.
// ---------------------------------------------------------------------
const PLAYER_PALETTE = {
  H: PALETTE.hair, S: PALETTE.skin, E: '#140d08', C: '#9a2838', D: '#5a1e2a',
  T: PALETTE.leather, B: PALETTE.gold, P: '#3a2a38', K: '#161010', W: '#d4b060', G: '#e8c090',
};

function playerFrame(legPose, armExtra = ["", "", ""], pad = true) {
  const rows = [];
  rows.push("................");
  rows.push(".......HHH......");
  rows.push("......HHHHH.....");
  rows.push("......HSSSH.....");
  rows.push("......HSSSH.....");
  rows.push("......HSSEH.....");
  rows.push("......HSSSH.....");
  rows.push(".......HHH......");
  rows.push("......DTTTT.....");
  rows.push(".....CDTTTT.G...");
  rows.push(".....CDTTTT.G" + armExtra[0]);
  rows.push(".....CDTBTTT" + armExtra[1]);
  rows.push(".....CDTTTTT" + armExtra[2]);
  rows.push("....CCDTTTTT.....");
  rows.push("....CC.TTTTT.....");
  rows.push("....CC.PPPPP.....");
  rows.push("....C..PPPPP.....");
  if (legPose === 0) {
    rows.push("......PP.PP.....");
    rows.push("......PP.PP.....");
    rows.push("......PP.PP.....");
    rows.push(".....KK...KK....");
    rows.push(".....KK...KK....");
  } else if (legPose > 0) {
    rows.push("......PP..PP....");
    rows.push(".......P...PP...");
    rows.push(".......P....PP..");
    rows.push(".......K.....KK.");
    rows.push("................");
  } else {
    rows.push("....PP..PP......");
    rows.push("...PP...P.......");
    rows.push("..PP....P.......");
    rows.push(".KK.....K.......");
    rows.push("................");
  }
  rows.push("................");
  return pad ? rows.map((r) => (r + "................").slice(0, 16)) : rows;
}

function generatePlayer(scene) {
  pixelTex(scene, 'p_idle', playerFrame(0), PLAYER_PALETTE);
  pixelTex(scene, 'p_walk1', playerFrame(1), PLAYER_PALETTE);
  pixelTex(scene, 'p_walk2', playerFrame(-1), PLAYER_PALETTE);
  pixelTex(scene, 'p_attack1', playerFrame(0, ["", "WWW", ""], false), PLAYER_PALETTE);
  pixelTex(scene, 'p_attack2', playerFrame(0, ["WW", "WWWWWW", "WW"], false), PLAYER_PALETTE);
  pixelTex(scene, 'p_jump', playerFrame(1), PLAYER_PALETTE);
  const hurtRows = playerFrame(0).map((r) => r.replace(/T/g, 'C').replace(/D/g, 'C'));
  pixelTex(scene, 'p_hurt', hurtRows, PLAYER_PALETTE);
}

// ---------------------------------------------------------------------
// Bat
// ---------------------------------------------------------------------
const BAT_PALETTE = { m: '#3a2a4a', w: '#2a1a3a', r: '#d4483a' };
function generateBat(scene) {
  pixelTex(scene, 'e_bat1', [
    "..w....w..",
    ".ww.mm.ww.",
    "www.mm.www",
    ".w.mrrm.w.",
    "...mmmm...",
    "....mm....",
  ], BAT_PALETTE);
  pixelTex(scene, 'e_bat2', [
    "..........",
    "..w....w..",
    ".ww.mm.ww.",
    "www.mm.www",
    ".w.mrrm.w.",
    "...mmmm...",
  ], BAT_PALETTE);
}

// ---------------------------------------------------------------------
// Skeleton (Rattlebone)
// ---------------------------------------------------------------------
const SKEL_PALETTE = { b: PALETTE.bone, d: '#a8a088', k: '#141210' };
function generateSkeleton(scene) {
  pixelTex(scene, 'e_skel1', [
    "............",
    "....bbbb....",
    "...bkbbkb...",
    "...bbddbb...",
    "....bddb....",
    "...bbbbbb...",
    "..d.bbbb.d..",
    "..d.bddb.d..",
    "....bddb....",
    "...bbddbb...",
    "....bddb....",
    "....bddb....",
    "...dd..dd...",
    "...dd..dd...",
    "...bb..bb...",
    "...bb..bb...",
    "..bbb..bbb..",
    "............",
  ], SKEL_PALETTE);
  pixelTex(scene, 'e_skel2', [
    "............",
    "....bbbb....",
    "...bkbbkb...",
    "...bbddbb...",
    "....bddb....",
    "...bbbbbb...",
    "..d.bbbb.d..",
    "..d.bddb.d..",
    "....bddb....",
    "...bbddbb...",
    "....bddb....",
    "....bddb....",
    "..dd....dd..",
    "..dd....dd..",
    "..bb....bb..",
    "..bb....bb..",
    ".bbb....bbb.",
    "............",
  ], SKEL_PALETTE);
}

// ---------------------------------------------------------------------
// Wailing Skull
// ---------------------------------------------------------------------
const SKULL_PALETTE = { b: PALETTE.bone, g: PALETTE.ghostGreen, k: '#141210', d: '#8a8268' };
function generateSkull(scene) {
  pixelTex(scene, 'e_skull1', [
    "..bbbbbb..",
    ".bbbbbbbb.",
    "gbbkbbkbbg",
    "gbb.bb.bbg",
    ".bbbbbbbb.",
    "..bdddbb..",
    "...bddb...",
  ], SKULL_PALETTE);
  pixelTex(scene, 'e_skull2', [
    ".bbbbbb..",
    "bbbbbbbb.",
    "bbkbbkbbg",
    "bb.bb.bbg",
    "bbbbbbbb.",
    ".bdddbb..",
    "..bddb...",
  ], SKULL_PALETTE);
}

// ---------------------------------------------------------------------
// Zombie (Crypt Crawler)
// ---------------------------------------------------------------------
const ZOMBIE_PALETTE = { g: '#5a6a3a', s: '#8a9a5a', r: '#d4483a', w: '#8a7a5a', k: '#141210' };
function generateZombie(scene) {
  pixelTex(scene, 'e_zombie1', [
    "................",
    "...www..........",
    "..wgggw.........",
    ".wgsssgw........",
    ".wgsrsgw........",
    ".wgsssgw........",
    "..wgggw.........",
    "...www..........",
    "..wgggggw.......",
    ".wwgggggws......",
    ".wgggggggws.....",
    "..gggggggw......",
    ".wgggggggw......",
    ".wgggggggw......",
    "..ggggggg.......",
    "...ggggg........",
    "...ggggg........",
    "...gg.gg........",
    "...gg.gg........",
    "..gg...gg.......",
    "..kk...kk.......",
  ], ZOMBIE_PALETTE);
  pixelTex(scene, 'e_zombie2', [
    "................",
    "...www..........",
    "..wgggw.........",
    ".wgsssgw........",
    ".wgsrsgw........",
    ".wgsssgw........",
    "..wgggw.........",
    "...www..........",
    "..wgggggw.......",
    ".wwgggggws......",
    ".wgggggggws.....",
    "..gggggggw......",
    ".wgggggggw......",
    ".wgggggggw......",
    "..ggggggg.......",
    "...ggggg........",
    "..ggggg.........",
    "..gg.gg.........",
    ".gg...gg........",
    "gg.....gg.......",
    "kk......kk......",
  ], ZOMBIE_PALETTE);
}

// ---------------------------------------------------------------------
// Iron Warden (knight)
// ---------------------------------------------------------------------
const KNIGHT_PALETTE = { a: '#6a6a7a', n: '#3a3a4a', p: PALETTE.gold, v: '#1a1a24' };
function generateKnight(scene) {
  pixelTex(scene, 'e_knight1', [
    ".....pppp.......",
    ".....pppp.......",
    "....aaaaaa......",
    "....avvvva......",
    "....aannna......",
    "....aaaaaa......",
    "...a......a.....",
    "..aaaaaaaaaa....",
    ".aannnnnnnnaa...",
    ".aannnnnnnnaa...",
    ".aannnnnnnnaa...",
    "..annnnnnnaa....",
    "..aannnnnaa.....",
    "..aannnnnaa.....",
    "...nnnnnn.......",
    "...ann.nna......",
    "...ann.nna......",
    "...nnn.nnn......",
    "..nnn...nnn.....",
    "..nnn...nnn.....",
    ".nn.......nn....",
  ], KNIGHT_PALETTE);
  pixelTex(scene, 'e_knight2', [
    ".....pppp.......",
    ".....pppp.......",
    "....aaaaaa......",
    "....avvvva......",
    "....aannna......",
    "....aaaaaa......",
    "...a......a.....",
    "..aaaaaaaaaa....",
    ".aannnnnnnnaa...",
    ".aannnnnnnnaa...",
    ".aannnnnnnnaa...",
    "..annnnnnnaa....",
    "..aannnnnaa.....",
    "..aannnnnaa.....",
    "...ann.nna......",
    "..ann...nna.....",
    ".ann.....nna....",
    "nnn.......nnn...",
    "nn.........nn...",
    "................",
    "................",
  ], KNIGHT_PALETTE);
}

// ---------------------------------------------------------------------
// Specter Wisp
// ---------------------------------------------------------------------
const WISP_PALETTE = { p: PALETTE.wispPurple, h: '#c9a2ff' };
function generateWisp(scene) {
  pixelTex(scene, 'e_wisp1', [
    "...pppp...",
    ".pppppppp.",
    "ppppppppppp",
    "pphhpppphhp",
    "ppppppppppp",
    ".pppppppp.",
    "...pppp...",
  ], WISP_PALETTE);
  pixelTex(scene, 'e_wisp2', [
    "..........",
    "...pppp...",
    ".pppppppp.",
    "ppphhpphhpp",
    ".pppppppp.",
    "...pppp...",
    "..........",
  ], WISP_PALETTE);
}

// ---------------------------------------------------------------------
// Projectiles / pickups / particles — simple shape icons
// ---------------------------------------------------------------------
function generateProjectiles(scene) {
  shapeTex(scene, 'w_whip', 10, 3, (g) => fillRect(g, 0, 0, 10, 3, 0xc9a24a));
  shapeTex(scene, 'sw_axe', 8, 8, (g) => {
    fillRect(g, 2, 0, 4, 4, 0xb0b0c0);
    fillRect(g, 3, 4, 2, 4, 0x8a5a2a);
  });
  shapeTex(scene, 'sw_holyWater', 6, 8, (g) => {
    fillRect(g, 1, 0, 4, 6, 0x3a8cff);
    fillRect(g, 2, -1, 2, 2, 0xffffff);
  });
  shapeTex(scene, 'sw_cross', 8, 8, (g) => {
    fillRect(g, 3, 0, 2, 8, 0xd4af37);
    fillRect(g, 0, 3, 8, 2, 0xd4af37);
  });
  shapeTex(scene, 'sw_dagger', 8, 3, (g) => fillRect(g, 0, 0, 8, 3, 0xd0d0d0));
  shapeTex(scene, 'ep_bone', 8, 4, (g) => {
    fillRect(g, 1, 1, 6, 2, 0xe8e0c8);
    fillRect(g, 0, 0, 2, 4, 0xe8e0c8);
    fillRect(g, 6, 0, 2, 4, 0xe8e0c8);
  });
  shapeTex(scene, 'ep_bolt', 7, 7, (g) => {
    g.fillStyle(0x9a5ad6, 0.9);
    g.fillCircle(3, 3, 3);
  });
}

function generatePickups(scene) {
  shapeTex(scene, 'pk_heart', 8, 8, (g) => {
    fillRect(g, 1, 1, 3, 3, 0xd4483a);
    fillRect(g, 4, 1, 3, 3, 0xd4483a);
    fillRect(g, 1, 4, 6, 2, 0xd4483a);
    fillRect(g, 2, 6, 4, 1, 0xd4483a);
  });
  shapeTex(scene, 'pk_soul', 8, 8, (g) => {
    g.fillStyle(PALETTE.soulTeal, 0.9);
    g.fillCircle(4, 4, 4);
  });
}

function generateParticles(scene) {
  shapeTex(scene, 'pt_spark', 3, 3, (g) => fillRect(g, 0, 0, 3, 3, 0xffffff));
}
