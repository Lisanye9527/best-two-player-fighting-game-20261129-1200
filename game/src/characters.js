// characters.js — the four original fighters of Twin Fist Arena.
// Each entry is one fighter's identity: looks, speed, reach and damage.
// Numbers are tuned so every match-up plays differently: Kira is quick
// but light, Rook is slow but hits hardest, Zara out-ranges everyone,
// Mira sits in the middle with the fastest special.

export const ROSTER = [
  {
    id: 'kira',
    name: 'Kira',
    title: 'Ember Fist',
    tag: 'Fast striker, blazing dash punch',
    // Look: slim build, flame orange.
    color: '#ff7a1a',
    dark: '#c24e00',
    skin: '#f2c89b',
    accent: '#ffd23e',
    height: 118,
    width: 46,
    hp: 100,
    walk: 4.6,
    jump: 15.5,
    light: { name: 'Ember Jab', range: 62, damage: 6, startup: 4, active: 3, recovery: 8, knock: 2.5, hitstun: 12 },
    heavy: { name: 'Flame Kick', range: 96, damage: 12, startup: 9, active: 4, recovery: 16, knock: 6, hitstun: 18 },
    special: { name: 'Blaze Dash', range: 190, damage: 22, startup: 12, active: 6, recovery: 22, knock: 11, hitstun: 26 },
  },
  {
    id: 'rook',
    name: 'Rook',
    title: 'Boulder Guard',
    tag: 'Slow heavyweight, hammer fists',
    // Look: huge build, stone grey-blue.
    color: '#5b7fa6',
    dark: '#33506e',
    skin: '#d9b48f',
    accent: '#9fb6cc',
    height: 138,
    width: 62,
    hp: 125,
    walk: 3.2,
    jump: 13.5,
    light: { name: 'Stone Jab', range: 66, damage: 8, startup: 6, active: 3, recovery: 11, knock: 3.5, hitstun: 13 },
    heavy: { name: 'Hammer Fist', range: 92, damage: 16, startup: 12, active: 5, recovery: 20, knock: 8, hitstun: 22 },
    special: { name: 'Quake Slam', range: 150, damage: 26, startup: 16, active: 6, recovery: 26, knock: 13, hitstun: 30 },
  },
  {
    id: 'zara',
    name: 'Zara',
    title: 'Volt Dancer',
    tag: 'Longest reach, lightning kicks',
    // Look: tall and lean, violet with yellow lightning.
    color: '#8b5cf6',
    dark: '#5b21b6',
    skin: '#e8b98a',
    accent: '#fde047',
    height: 128,
    width: 44,
    hp: 95,
    walk: 4.2,
    jump: 15.0,
    light: { name: 'Spark Jab', range: 70, damage: 6, startup: 4, active: 3, recovery: 8, knock: 2.5, hitstun: 12 },
    heavy: { name: 'Volt Kick', range: 118, damage: 13, startup: 10, active: 4, recovery: 17, knock: 6.5, hitstun: 19 },
    special: { name: 'Storm Sweep', range: 210, damage: 21, startup: 13, active: 6, recovery: 23, knock: 11, hitstun: 26 },
  },
  {
    id: 'mira',
    name: 'Mira',
    title: 'Moon Blade',
    tag: 'Balanced blade dancer, crescent slash',
    // Look: balanced build, teal with silver blade.
    color: '#14b8a6',
    dark: '#0f766e',
    skin: '#f0c297',
    accent: '#e2e8f0',
    height: 122,
    width: 46,
    hp: 105,
    walk: 4.3,
    jump: 15.2,
    light: { name: 'Moon Jab', range: 64, damage: 7, startup: 4, active: 3, recovery: 8, knock: 2.5, hitstun: 12 },
    heavy: { name: 'Crescent Kick', range: 100, damage: 12, startup: 9, active: 4, recovery: 15, knock: 6, hitstun: 18 },
    special: { name: 'Lunar Slash', range: 180, damage: 23, startup: 11, active: 6, recovery: 21, knock: 11, hitstun: 27 },
  },
];

export function fighterById(id) {
  return ROSTER.find((c) => c.id === id) ?? ROSTER[0];
}
