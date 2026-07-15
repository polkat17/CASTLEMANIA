import { PALETTE } from './Constants.js';

// Builds small, blocky "NES-style" textures procedurally from rectangle/shape
// primitives using a Phaser Graphics object. No external art files.

function tex(scene, key, w, h, draw) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

function outline(g, x, y, w, h, color) {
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

function generatePlayer(scene) {
  const skin = PALETTE.skin, leather = PALETTE.leather, hair = PALETTE.hair, boot = 0x2a1a10, whipCol = 0xc9a24a;
  const draw = (armOffset, legOffset, whipOut) => (g) => {
    // legs
    outline(g, 4, 16 + legOffset, 3, 6, boot);
    outline(g, 9, 16 - legOffset, 3, 6, boot);
    // body/cloak
    outline(g, 3, 8, 10, 9, leather);
    outline(g, 3, 8, 10, 2, 0x3a2818);
    // head
    outline(g, 4, 2, 8, 6, skin);
    outline(g, 3, 1, 10, 3, hair);
    // arm + whip
    outline(g, 12 + armOffset, 9, 3, 3, skin);
    if (whipOut) {
      outline(g, 15 + armOffset, 10, 8, 2, whipCol);
    }
  };
  tex(scene, 'p_idle', 22, 24, draw(0, 0, false));
  tex(scene, 'p_walk1', 22, 24, draw(0, 2, false));
  tex(scene, 'p_walk2', 22, 24, draw(0, -2, false));
  tex(scene, 'p_attack1', 26, 24, draw(1, 0, true));
  tex(scene, 'p_attack2', 26, 24, draw(3, 0, true));
  tex(scene, 'p_jump', 22, 24, draw(0, 0, false));
  tex(scene, 'p_hurt', 22, 24, (g) => {
    outline(g, 3, 8, 10, 9, 0xd4483a);
    outline(g, 4, 2, 8, 6, skin);
  });
}

function generateBat(scene) {
  const body = 0x3a2a4a, wing = 0x2a1a3a, eye = 0xd4483a;
  const draw = (wingUp) => (g) => {
    outline(g, 5, 3, 4, 4, body);
    outline(g, 6, 3, 1, 1, eye);
    outline(g, 8, 3, 1, 1, eye);
    if (wingUp) {
      outline(g, 0, 0, 5, 3, wing);
      outline(g, 9, 0, 5, 3, wing);
    } else {
      outline(g, 0, 4, 5, 3, wing);
      outline(g, 9, 4, 5, 3, wing);
    }
  };
  tex(scene, 'e_bat1', 14, 8, draw(true));
  tex(scene, 'e_bat2', 14, 8, draw(false));
}

function generateSkeleton(scene) {
  const bone = PALETTE.bone, dark = 0x8a8268;
  const draw = (legOffset) => (g) => {
    outline(g, 3, 14 + legOffset, 2, 5, dark);
    outline(g, 7, 14 - legOffset, 2, 5, dark);
    outline(g, 2, 7, 8, 8, bone);
    outline(g, 5, 9, 2, 4, dark);
    outline(g, 3, 1, 6, 6, bone);
    outline(g, 4, 3, 1, 1, 0x1a1a1a);
    outline(g, 7, 3, 1, 1, 0x1a1a1a);
    outline(g, 0, 8, 2, 2, bone);
    outline(g, 10, 8, 2, 2, bone);
  };
  tex(scene, 'e_skel1', 12, 19, draw(1));
  tex(scene, 'e_skel2', 12, 19, draw(-1));
}

function generateSkull(scene) {
  const bone = PALETTE.bone, glow = PALETTE.ghostGreen;
  const draw = (t) => (g) => {
    outline(g, 2, 2, 8, 7, bone);
    outline(g, 3, 4 + t, 2, 2, glow);
    outline(g, 7, 4 + t, 2, 2, glow);
    outline(g, 4, 8, 4, 2, 0x8a8268);
    outline(g, 0, 3, 2, 3, 0x6ad46a);
    outline(g, 10, 3, 2, 3, 0x6ad46a);
  };
  tex(scene, 'e_skull1', 12, 12, draw(0));
  tex(scene, 'e_skull2', 12, 12, draw(1));
}

function generateZombie(scene) {
  const rot = 0x5a6a3a, skinRot = 0x8a9a5a;
  const draw = (legOffset, armOffset) => (g) => {
    outline(g, 4, 15 + legOffset, 3, 5, 0x2a2a1a);
    outline(g, 8, 15 - legOffset, 3, 5, 0x2a2a1a);
    outline(g, 3, 7, 10, 9, rot);
    outline(g, 4, 2, 8, 6, skinRot);
    outline(g, 5, 4, 1, 1, 0xd4483a);
    outline(g, 8, 4, 1, 1, 0xd4483a);
    outline(g, 1, 8 + armOffset, 3, 3, skinRot);
    outline(g, 13, 8 - armOffset, 3, 3, skinRot);
  };
  tex(scene, 'e_zombie1', 16, 20, draw(1, 1));
  tex(scene, 'e_zombie2', 16, 20, draw(-1, -1));
}

function generateKnight(scene) {
  const armor = 0x6a6a7a, dark = 0x3a3a4a, plume = 0xd4483a;
  const draw = (legOffset) => (g) => {
    outline(g, 4, 16 + legOffset, 3, 5, dark);
    outline(g, 9, 16 - legOffset, 3, 5, dark);
    outline(g, 2, 7, 12, 10, armor);
    outline(g, 4, 9, 8, 6, dark);
    outline(g, 4, 1, 8, 7, armor);
    outline(g, 6, 3, 4, 2, 0x1a1a1a);
    outline(g, 7, -2, 2, 4, plume);
    outline(g, -1, 9, 3, 5, armor);
    outline(g, 14, 9, 3, 5, armor);
  };
  tex(scene, 'e_knight1', 18, 22, draw(1));
  tex(scene, 'e_knight2', 18, 22, draw(-1));
}

function generateWisp(scene) {
  const purple = PALETTE.wispPurple, glow = 0xc9a2ff;
  const draw = (t) => (g) => {
    g.fillStyle(purple, 0.85);
    g.fillCircle(7, 7 + t, 6);
    g.fillStyle(glow, 0.9);
    g.fillCircle(7, 7 + t, 2);
  };
  tex(scene, 'e_wisp1', 14, 16, draw(0));
  tex(scene, 'e_wisp2', 14, 16, draw(2));
}

function generateProjectiles(scene) {
  tex(scene, 'w_whip', 10, 3, (g) => outline(g, 0, 0, 10, 3, 0xc9a24a));
  tex(scene, 'sw_axe', 8, 8, (g) => {
    outline(g, 2, 0, 4, 4, 0xb0b0c0);
    outline(g, 3, 4, 2, 4, 0x8a5a2a);
  });
  tex(scene, 'sw_holyWater', 6, 8, (g) => {
    outline(g, 1, 0, 4, 6, 0x3a8cff);
    outline(g, 2, -1, 2, 2, 0xffffff);
  });
  tex(scene, 'sw_cross', 8, 8, (g) => {
    outline(g, 3, 0, 2, 8, 0xd4af37);
    outline(g, 0, 3, 8, 2, 0xd4af37);
  });
  tex(scene, 'sw_dagger', 8, 3, (g) => outline(g, 0, 0, 8, 3, 0xd0d0d0));
  tex(scene, 'ep_bone', 8, 4, (g) => {
    outline(g, 1, 1, 6, 2, 0xe8e0c8);
    outline(g, 0, 0, 2, 4, 0xe8e0c8);
    outline(g, 6, 0, 2, 4, 0xe8e0c8);
  });
  tex(scene, 'ep_bolt', 7, 7, (g) => {
    g.fillStyle(0x9a5ad6, 0.9);
    g.fillCircle(3, 3, 3);
  });
}

function generatePickups(scene) {
  tex(scene, 'pk_heart', 8, 8, (g) => {
    outline(g, 1, 1, 3, 3, 0xd4483a);
    outline(g, 4, 1, 3, 3, 0xd4483a);
    outline(g, 1, 4, 6, 2, 0xd4483a);
    outline(g, 2, 6, 4, 1, 0xd4483a);
  });
  tex(scene, 'pk_soul', 8, 8, (g) => {
    g.fillStyle(PALETTE.soulTeal, 0.9);
    g.fillCircle(4, 4, 4);
  });
}

function generateParticles(scene) {
  tex(scene, 'pt_spark', 3, 3, (g) => outline(g, 0, 0, 3, 3, 0xffffff));
}
