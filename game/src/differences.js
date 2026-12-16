// Level catalogue. Each scene painter (scenes.js) draws the left picture with
// no differences and the right picture with a chosen set switched on; every
// difference below names the element that changes and where it sits in the
// 600x450 scene space, which is also its click target.
export const SCENE_W = 600, SCENE_H = 450;

export const SCENES = {
  harbor: {
    name: 'Harbor at Dawn', tagline: 'Gulls, sails and first light',
    differences: [
      { id: 'sun',        x: 492, y: 74,  r: 40, label: 'the sun changed colour' },
      { id: 'flag',       x: 104, y: 96,  r: 30, label: 'the lighthouse flag' },
      { id: 'bands',      x: 88,  y: 216, r: 38, label: 'the lighthouse stripes' },
      { id: 'gull',       x: 392, y: 92,  r: 34, label: 'a gull went missing' },
      { id: 'sail',       x: 302, y: 262, r: 44, label: 'the big sail' },
      { id: 'cabin',      x: 452, y: 322, r: 34, label: 'the cabin window light' },
      { id: 'crates',     x: 176, y: 392, r: 40, label: 'a crate vanished' },
      { id: 'buoy',       x: 528, y: 386, r: 34, label: 'the buoy is gone' },
    ],
  },
  garden: {
    name: 'Cottage Garden', tagline: 'Apples, smoke, one smug cat',
    differences: [
      { id: 'smoke',     x: 428, y: 66,  r: 38, label: 'the chimney smoke' },
      { id: 'roof',      x: 330, y: 132, r: 46, label: 'the roof tiles' },
      { id: 'apples',    x: 108, y: 176, r: 48, label: 'apples on the tree' },
      { id: 'butterfly', x: 512, y: 176, r: 32, label: 'the butterfly' },
      { id: 'door',      x: 330, y: 272, r: 38, label: 'the cottage door' },
      { id: 'cat',       x: 478, y: 330, r: 38, label: 'the cat changed colour' },
      { id: 'flowers',   x: 140, y: 382, r: 46, label: 'the front flower bed' },
      { id: 'can',       x: 540, y: 402, r: 32, label: 'the watering can' },
    ],
  },
  market: {
    name: 'Lantern Market', tagline: 'A night bazaar, crescent moon',
    differences: [
      { id: 'moon',    x: 516, y: 66,  r: 38, label: 'the moon flipped' },
      { id: 'lantern', x: 300, y: 124, r: 36, label: 'one lantern changed colour' },
      { id: 'banner',  x: 128, y: 128, r: 36, label: 'a banner flag is missing' },
      { id: 'awning',  x: 168, y: 232, r: 48, label: 'the striped awning' },
      { id: 'sign',    x: 452, y: 214, r: 38, label: 'the shop sign' },
      { id: 'window',  x: 540, y: 268, r: 34, label: 'a lit window went dark' },
      { id: 'fruit',   x: 300, y: 348, r: 46, label: 'the fruit pile' },
      { id: 'marketcat', x: 92, y: 396, r: 36, label: 'the market cat vanished' },
    ],
  },
  alpine: {
    name: 'Alpine Observatory', tagline: 'Aurora over the snow line',
    differences: [
      { id: 'aurora',    x: 300, y: 70,  r: 52, label: 'the aurora changed colour' },
      { id: 'star',      x: 96,  y: 76,  r: 32, label: 'the brightest star' },
      { id: 'dome',      x: 428, y: 176, r: 44, label: 'the observatory dome' },
      { id: 'telescope', x: 492, y: 138, r: 38, label: 'the telescope' },
      { id: 'pine',      x: 150, y: 286, r: 42, label: 'a pine tree is missing' },
      { id: 'cabinwin',  x: 292, y: 344, r: 36, label: 'the cabin window' },
      { id: 'sled',      x: 452, y: 396, r: 40, label: 'the sled changed colour' },
      { id: 'fox',       x: 104, y: 404, r: 36, label: 'the fox slipped away' },
    ],
  },
};

// Eight levels: each scene twice. The return visit hides more differences,
// gives less time, and picks a different subset, so no two hunts repeat.
export const LEVELS = [
  { scene: 'harbor', count: 5, time: 150, title: 'First Light' },
  { scene: 'garden', count: 5, time: 150, title: 'Garden Gate' },
  { scene: 'market', count: 6, time: 145, title: 'Lantern Row' },
  { scene: 'alpine', count: 6, time: 145, title: 'Snow Line' },
  { scene: 'harbor', count: 7, time: 135, title: 'Harbor, Again' },
  { scene: 'garden', count: 7, time: 130, title: 'Deeper in the Garden' },
  { scene: 'market', count: 8, time: 130, title: 'The Whole Bazaar' },
  { scene: 'alpine', count: 8, time: 125, title: 'Under the Aurora' },
];

// Deterministic subset pick: seeded shuffle so a level is the same hunt
// every visit, but the second visit to a scene hides a different set.
export function pickDifferences(sceneKey, count, seed) {
  const all = [...SCENES[sceneKey].differences];
  let s = (seed * 2654435761) >>> 0 || 1;
  const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, count);
}
