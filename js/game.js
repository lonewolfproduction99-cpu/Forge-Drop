{
const W = 720, H = 1280;
const MAX_LV = 8, REFORGE_LV = 5, MAXCOMBO = 20;
const SMELT = { x: 110, y: 250 };
const BIN = { x: 660, y: 1000 };       // cash-out bin (end of the last main belt, lever on 'cash')
const REFBIN = { x: 75, y: 1000 };     // refined bin (end of the refinery belt)
const REF = { y: 1010, end: 150, unlock: 5, gh: 95 };   // refinery belt under the last belt; unlocks at forge LV 5

// ---------- forge layouts ----------
const STD_BELTS = [
  { y: 410, x0: 100, x1: 640, dir: 1 },
  { y: 650, x0: 640, x1: 80, dir: -1 },
  { y: 870, x0: 80, x1: 640, dir: 1 },
];
const FORGES = [
  { name: 'IRON WORKS', short: 'Iron Works', mult: 1, intro: 'Hammer, quench, gem, press.',
    pal: { bg: 0x1a1210, brick: 0x241814, glow: 0xff6a10, accent: '#ffcf8a' },
    belts: STD_BELTS, quench: [260, 420], combo: [580, 310],
    stations: [
      { kind: 'hammer', x: 340, belt: 0, gh: 212 },
      { kind: 'gem', x: 170, belt: 1, gh: 150, unlock: 3 },
      { kind: 'press', x: 480, belt: 2, gh: 145 },
    ] },
  { name: 'COPPER CANYON', short: 'Copper Canyon', mult: 12, intro: 'Adds the FOLD HAMMER: strike hot slabs again to fold them (×1.5). Shorter last belt.',
    pal: { bg: 0x10161a, brick: 0x1b2a2c, glow: 0x2ad0b0, accent: '#9ff0d8' },
    belts: [STD_BELTS[0], STD_BELTS[1], { y: 870, x0: 80, x1: 560, dir: 1 }], quench: [380, 540], combo: [520, 545],
    stations: [
      { kind: 'hammer', x: 280, belt: 0, gh: 212 },
      { kind: 'fold', x: 500, belt: 0, gh: 120, unlock: 2 },
      { kind: 'gem', x: 200, belt: 1, gh: 150, unlock: 3 },
      { kind: 'press', x: 250, belt: 2, gh: 145 },
    ] },
  { name: 'STARMETAL FOUNDRY', short: 'Starmetal Foundry', mult: 150, intro: 'Fold hammer plus the ENGRAVER: stamp finished ingots again for ×1.5.',
    pal: { bg: 0x140f1e, brick: 0x221a32, glow: 0xa05aff, accent: '#d8b8ff' },
    belts: STD_BELTS, quench: [500, 620], combo: [560, 545],
    stations: [
      { kind: 'hammer', x: 280, belt: 0, gh: 212 },
      { kind: 'fold', x: 490, belt: 0, gh: 120, unlock: 2 },
      { kind: 'gem', x: 330, belt: 1, gh: 150, unlock: 3 },
      { kind: 'press', x: 250, belt: 2, gh: 145 },
      { kind: 'engrave', x: 490, belt: 2, gh: 140, unlock: 4 },
    ] },
];
const KIND = {
  hammer:  { name: 'HAMMER',      bar: 0xff8a2a, fx: 0xffa040, txt: 'SHAPED ×2',     col: '#ffb060', snd: 140,  sfx: 'hammer', speed: 1 },
  fold:    { name: 'FOLD HAMMER', bar: 0x6ad0ff, fx: 0x9fe0ff, txt: 'FOLDED ×1.5',   col: '#9fe0ff', snd: 180,  sfx: 'hammer', speed: 1.1 },
  gem:     { name: 'GEM SETTER',  bar: 0x3ef0ff, fx: 0x3ef0ff, txt: 'GEM SET ×2',    col: '#9ff6ff', snd: 1200, sfx: 'gem',    speed: 1.35 },
  press:   { name: 'STAMP PRESS', bar: 0xffd24a, fx: 0xffe08a, txt: 'STAMPED ×3',    col: '#ffe08a', snd: 330,  sfx: 'press',  speed: 1.15 },
  engrave: { name: 'ENGRAVER',    bar: 0xc07aff, fx: 0xd8b8ff, txt: 'ENGRAVED ×1.5', col: '#e0c8ff', snd: 520,  sfx: 'press',  speed: 1.25 },
  // Refinery (4th belt, behind the lever): only gold ingots can be refined.
  polish:  { name: 'POLISHER',    bar: 0xd8dce6, fx: 0xffffff, txt: 'POLISHED ×1.5', col: '#f0f4ff', snd: 700,  sfx: 'gem',    speed: 1.2 },
  plate:   { name: 'GOLD PLATER', bar: 0xffd24a, fx: 0xffe08a, txt: 'PLATED ×2',     col: '#ffe08a', snd: 400,  sfx: 'press',  speed: 1.3 },
};
const UPG = [
  // max = the level where the effect hits its limit (see pourInterval, cycleFor, beltSpeed). Grade has no cap.
  { id: 'smelt',  name: 'SMELTER',     desc: 'Pour faster',   base: 5,  max: 12 },
  { id: 'hammer', name: 'MACHINES',    desc: 'Strike faster', base: 20, max: 23 },
  { id: 'grade',  name: 'METAL GRADE', desc: '+10% worth',    base: 40 },
  { id: 'belt',   name: 'CONVEYOR',    desc: 'Move faster',   base: 30, max: 21 },
];
const ACH = [
  ['first', 'First Ingot', 'Ship a gold ingot', s => s.ingots >= 1],
  ['ing100', 'Foreman', 'Ship 100 gold ingots', s => s.ingots >= 100],
  ['ing1k', 'Ingot Empire', 'Ship 1,000 gold ingots', s => s.ingots >= 1000],
  ['c10', 'In the Zone', 'Hit a ×10 perfect streak', s => s.bestCombo >= 10],
  ['c20', 'Flawless', 'Hit a ×20 perfect streak', s => s.bestCombo >= 20],
  ['gem50', 'Jeweler', 'Ship 50 gem pieces', s => s.gems >= 50],
  ['tap500', 'Busy Hands', 'Tap 500 times', s => s.taps >= 500],
  ['ord10', 'Reliable Supplier', 'Complete 10 orders', s => s.orders >= 10],
  ['upg25', 'Tinkerer', 'Buy 25 upgrades', s => s.upgrades >= 25],
  ['ref1', 'Born Again', 'Reforge once', s => s.reforges >= 1],
  ['f2', 'Copper Country', 'Reach Copper Canyon', () => S.forge >= 1],
  ['f3', 'Starmetal', 'Reach Starmetal Foundry', () => S.forge >= 2],
  ['cash1m', 'Millionaire', 'Hold $1M at once', () => S.cash >= 1e6],
  ['day7', 'Regular', 'Reach a 7-day login streak', () => S.streak >= 7],
];

// ---------- save data ----------
const KEY = 'forgedrop_v2';   // v2: fresh start for the refinery / orders / tutorial update
// Orders: an endless stream, picked at random from the types the player can do right now.
// need(lv) is the base amount; each order varies it by -20%..+25%. Every 5th order is a BIG ORDER (x2 amount, x3 reward).
const ORDERS = {
  any:     { w: 3, need: lv => 16 + lv * 8, desc: n => 'Ship ' + n + ' pieces',
             hint: 'Every piece that lands in a bin counts, whatever shape it is in. Just keep the forge running: buy SMELTER and CONVEYOR upgrades to ship faster.' },
  earn:    { w: 2, need: () => 0, desc: n => 'Earn $' + fmt(n) + ' in sales',
             hint: 'Cash from pieces landing in the bins counts (not order rewards). More value = faster: METAL GRADE, tapping glowing metal, gems and the refinery all help.' },
  ingot:   { w: 2, need: lv => 6 + lv * 3, desc: n => 'Ship ' + n + ' gold ingots',
             hint: 'A gold ingot is metal that got EVERY step: hammered, cooled in the QUENCH, then stamped by the STAMP PRESS. If machines miss pieces, tap them to strike, or upgrade MACHINES so they keep up.' },
  combo:   { w: 1, need: () => 3, desc: n => 'Hit a x' + n + ' PERFECT streak', mult: 1.3, ok: sc => sc.ingotShare() >= 0.5,
             hint: 'Ship gold ingots back to back: any other piece resets the streak. Tap each machine right as metal passes under it so nothing slips by unfinished. Slowing down helps: fewer pieces, all perfect.' },
  glow:    { w: 2, need: lv => 10 + lv * 3, desc: n => 'Tap glowing metal ' + n + ' times',
             hint: 'Tap the metal pieces riding on the belts. Each tap adds +25% to that piece (up to 3 taps per piece).' },
  strike:  { w: 2, need: lv => 10 + lv * 3, desc: n => 'Hand-strike machines ' + n + ' times',
             hint: 'Tap any machine (hammer, press...) to make it strike right away. Only strikes while the machine is ready count, so tap again once it lifts back up.' },
  gem:     { w: 2, need: lv => 4 + lv * 2, desc: n => 'Ship ' + n + ' gem pieces', ok: sc => sc.hasMachine('gem'),
             hint: 'The GEM SETTER drops gems into cooled metal under it. Tap it when cooled (grey) metal is right below. Gem pieces x2 value.' },
  fold:    { w: 2, need: lv => 5 + lv * 2, desc: n => 'Ship ' + n + ' folded pieces', ok: sc => sc.hasMachine('fold'),
             hint: 'The FOLD HAMMER folds hot slabs (already hammered flat, still orange). Tap it when a slab passes under it.' },
  engrave: { w: 2, need: lv => 4 + lv * 2, desc: n => 'Ship ' + n + ' engraved pieces', ok: sc => sc.hasMachine('engrave'),
             hint: 'The ENGRAVER marks pieces that were already stamped. Tap it as stamped pieces pass under it.' },
  refine:  { w: 2, need: lv => 3 + lv, desc: n => 'Ship ' + n + ' polished ingots', ok: sc => sc.refOpen, mult: 1.2,
             hint: 'Flip the LEVER (end of the bottom belt) to REFINE. Gold ingots then drop to the refinery belt; the POLISHER buffs them. Only gold ingots: anything else gets scrapped!' },
  plated:  { w: 1, need: lv => 2 + Math.floor(lv / 2), desc: n => 'Ship ' + n + ' gold-plated ingots', ok: sc => sc.refOpen, mult: 1.4,
             hint: 'Send gold ingots to the refinery with the LEVER. They need both the POLISHER and then the GOLD PLATER: tap them as ingots pass, or upgrade MACHINES.' },
};
const freshUpg = () => ({ smelt: 0, hammer: 0, grade: 0, belt: 0, sort: 0 });   // sort = Auto-Sorter bought (0/1)
const freshStats = () => ({ ingots: 0, gems: 0, taps: 0, bestCombo: 0, orders: 0, upgrades: 0, reforges: 0 });
let S = { cash: 0, level: 1, levelEarned: 0, runEarned: 0, upg: freshUpg(), last: Date.now(), rate: 0,
          stars: 0, boostEnd: 0, boostReady: 0, lastDay: '', streak: 0, order: null,
          forge: 0, mastered: 0, stats: freshStats(), ach: [], muted: false, lever: 'cash', autoOn: true, seenHelp: false };
// Saves go through Playgama Bridge storage (the platform picks local or cloud), never localStorage.
// SAVED holds what bridge.storage returned at startup; load() merges it over the defaults.
const BR = window.bridge || null;
let SAVED = null, lastWritten = '';
function readSave() {
  if (!BR || !BR.storage) return Promise.resolve();
  return BR.storage.get([KEY]).then(v => { SAVED = Array.isArray(v) ? v[0] : v; }, e => console.warn('save read failed', e));
}
function load() {
  try {
    const d = typeof SAVED === 'string' ? JSON.parse(SAVED) : SAVED;
    if (d && typeof d === 'object') {
      S = Object.assign(S, d);
      S.upg = Object.assign(freshUpg(), d.upg || {});
      S.stats = Object.assign(freshStats(), d.stats || {});
      S.ach = Array.isArray(d.ach) ? d.ach : [];
      S.forge = Math.min(S.forge || 0, FORGES.length - 1);
    }
  } catch (e) {}
}
// Called on meaningful changes (level up, purchase, order, reforge...), every 30 s, and when the game is hidden or paused.
// Writes only when something changed since the last write.
function save() {
  if (!BR || !BR.storage) return;
  try {
    S.last = Date.now();
    const j = JSON.stringify(Object.assign({}, S, { last: 0 }));
    if (j === lastWritten) return;
    lastWritten = j;
    BR.storage.set([KEY], [JSON.stringify(S)]).catch(e => console.warn('save failed', e));
  } catch (e) {}
}
const dayStr = t => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

// ---------- tuning ----------
// Balance knobs, tuned with bot play-tests (Iron Works, fresh save, buying the cheapest upgrade):
// casual player (catches ~half the strikes) masters it in ~18 min, idle player in ~31 min, reforge opens at ~4 / ~9 min.
// pourStart: seconds per pour at Smelter Lv 0. costGrowth: price ×N per level for Smelter/Machines/Conveyor.
// gradeGrowth / gradeMult: Metal Grade price ×N and metal worth ×N per level. goalBase / goalGrowth: level goals.
// goalBase / goalGrowth are per forge (Iron Works, Copper Canyon, Starmetal), before the forge's value multiplier. orderReward: an order pays this share of the level goal.
// starDiv: Forge Stars on reforge = floor(sqrt(run earnings / (starDiv × forge mult × goalBase / 500))): ~13 / 17 / 22 stars at mastery.
const BAL = { pourStart: 1.6, costGrowth: 1.35, gradeGrowth: 1.22, gradeMult: 1.1, goalBase: [500, 1500, 2500], goalGrowth: [5.3, 6.0, 6.6], orderReward: 0.15, starDiv: 200000,
  machGrowth: 2.6,   // extra price growth for Machines levels past 14 (the 'keep up with the belt' levels)
  refGoal: 1.6,      // goals grow this much more per level from the refinery level (LV5) on
  firstGoal: 0.5,    // LV 1 goal share: the first level-up comes in well under a minute
  costBonus: 0.6 };  // upgrade prices follow permanent bonuses to this power: ×10 cash bonus = ×4 prices
let L = FORGES[0];
const isMaxed      = u => u.max != null && S.upg[u.id] >= u.max;
const pourInterval = () => Math.max(0.35, BAL.pourStart * Math.pow(0.88, S.upg.smelt));
// Machines Lv 0-14 work exactly as before (recharge 2.4 s -> 0.55 s, then a 0.31 s slam).
// Lv 15-23 are the 'keep up' levels: recharge keeps dropping and the slam gets quicker, so at Lv 23
// even the slowest machine (gem setter) strikes every piece at top Conveyor + Smelter speed.
const MACH_KEEP = 14;
const cycleFor     = k => (S.upg.hammer <= MACH_KEEP ? 2.4 * Math.pow(0.9, S.upg.hammer)
                          : Math.max(0.13, 2.4 * Math.pow(0.9, MACH_KEEP) * Math.pow(0.852, S.upg.hammer - MACH_KEEP))) * KIND[k].speed;
const strikeAnim   = () => 1 - 0.6 * Math.min(1, Math.max(0, S.upg.hammer - MACH_KEEP) / 9);   // 1 = full slam, 0.4 at Lv 23
const bonusMult    = () => (1 + 0.1 * S.stars) * (1 + 0.25 * S.mastered) * (1 + 0.02 * S.ach.length);
const gradeValue   = () => Math.pow(BAL.gradeMult, S.upg.grade);
const baseValue    = () => gradeValue() * Math.pow(1.5, S.level - 1) * L.mult * bonusMult();
const beltSpeed    = () => Math.min(300, 95 * (1 + 0.1 * S.upg.belt));
// Upgrades cost more as permanent bonuses (stars, mastered forges, trophies) grow: × bonusMult ^ costBonus.
const upgCost      = u => Math.floor(u.base * Math.pow(u.id === 'grade' ? BAL.gradeGrowth : BAL.costGrowth, S.upg[u.id])
  * (u.id === 'hammer' ? Math.pow(BAL.machGrowth, Math.max(0, S.upg.hammer - MACH_KEEP)) : 1) * L.mult * Math.pow(bonusMult(), BAL.costBonus));
const levelGoal    = () => Math.floor(BAL.goalBase[S.forge] * (S.level === 1 ? BAL.firstGoal : 1) * Math.pow(BAL.goalGrowth[S.forge], S.level - 1) * Math.pow(BAL.refGoal, Math.max(0, S.level - REF.unlock + 1)) * L.mult);
const starsOnReforge = () => Math.floor(Math.sqrt(S.runEarned / (BAL.starDiv * L.mult * BAL.goalBase[S.forge] / 500)));
const boosted      = () => Date.now() < S.boostEnd;
const canNextForge = () => S.mastered > S.forge && S.forge < FORGES.length - 1;
const refineOpen   = () => S.level >= REF.unlock;
// Auto-Sorter: one-time buy per run, about half the LV 5 goal.
const sortCost     = () => Math.ceil(BAL.goalBase[S.forge] * Math.pow(BAL.goalGrowth[S.forge], REF.unlock - 1) * L.mult * 0.5);

function fmt(n) {
  if (n < 10) return n.toFixed(1).replace(/\.0$/, '');
  if (n < 1000) return Math.floor(n) + '';
  const u = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp']; let i = -1;
  while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i];
}
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

// ---------- platform (Playgama Bridge) ----------
// Sound is on only when the player hasn't muted it AND the platform allows audio. Pause also silences it.
const PLAT = { audio: true, paused: false, hidden: false };
const ADS = {
  rewarded: () => !!(BR && BR.advertisement && BR.advertisement.isRewardedSupported),
  interstitial: () => !!(BR && BR.advertisement && BR.advertisement.isInterstitialSupported),
};
function platformMsg(m) {
  if (!BR || !BR.platform) return;
  try { Promise.resolve(BR.platform.sendMessage(m)).catch(() => {}); } catch (e) {}
}
function interstitial(placement) {
  if (!ADS.interstitial()) return;
  try { Promise.resolve(BR.advertisement.showInterstitial(placement)).catch(() => {}); } catch (e) {}
}

// ---------- real assets (optional) ----------
// null = not in yet: nothing is requested; images fall back to a generated texture, sounds stay silent.
// To add one, put the file at its path and replace null. See assets/README.md and CREDITS.md.
// Images: item sprites are light gray (tinted per metal state). scale = in-game size ÷ file size.
// Audio: assets/audio/sfx/<key>.mp3 (+ optional .ogg).
const ASSETS = {
  images: {
    blob:  { file: 'assets/art/items/blob.png',     scale: 3 },  // developer's own art (brightened; *_original.png untouched)
    slab:  { file: 'assets/art/items/slab.png',     scale: 3 },  // developer's own art
    ingot: { file: 'assets/art/items/ingot.png',    scale: 3 },  // developer's own art
    gem:   { file: 'assets/art/items/gem.png',      scale: 2 },  // greatdocbrown CC0, made gray
    spark: { file: 'assets/art/fx/spark.png', scale: 3 },
    pour_fx: { file: 'assets/art/fx/pour.png', scale: 3 },          // developer's own art, 4x8 molten stream tile (repeats downward)
    bar_fill: { file: 'assets/art/ui/bar_fill.png', scale: 3 },  // developer's own art, 6x3 light gray (tinted per bar)
    toast: { file: 'assets/art/ui/toast.png', scale: 3 },        // developer's own art, 15x15 9-slice, 5 px corners
    glow: { file: 'assets/art/fx/glow.png', scale: 3 },          // developer's own art, white dither glow (tinted per forge)
    panel_strip: { file: 'assets/art/ui/panel_strip.png', scale: 3 },  // developer's own art, 24x72, repeats across the upgrade panel  // developer's own art, 3x3 plus, light gray (tinted per effect)
    // UI (Kenney Pixel UI Pack + 1-Bit Pack, greatdocbrown icons; all CC0). White icons are tinted in code.
    panel:     { file: 'assets/art/ui/panel.png',     scale: 2 },  // 48x48 9-slice, 16 px corners
    button:    { file: 'assets/art/ui/button.png',    scale: 2 },  // 48x48 9-slice, 16 px corners
    bricks:    { file: 'assets/art/bg/bricks.png',    scale: 3 },
    star:      { file: 'assets/art/ui/star.png',      scale: 2 },
    coin:      { file: 'assets/art/ui/coin.png',      scale: 2 },
    lock:      { file: 'assets/art/ui/lock.png',      scale: 3 },
    trophy:    { file: 'assets/art/ui/trophy.png',    scale: 2 },
    slot:      { file: 'assets/art/ui/slot.png',      scale: 2 },
    ad:        { file: 'assets/art/ui/ad.png',        scale: 2 },
    sound_on:  { file: 'assets/art/ui/sound_on.png',  scale: 2 },
    sound_off: { file: 'assets/art/ui/sound_off.png', scale: 2 },
    belt:  { file: 'assets/art/machines/belt.png',  scale: 2, frame: 16 },  // VinnNo.0 CC0, 8 frames
    belt_end: { file: 'assets/art/machines/belt_end.png', scale: 2, frame: 16 },  // same pack, "Conveyor Right", 8 frames; flipped for the left end
    smelter:      { file: 'assets/art/machines/smelter.png',      scale: 3 },  // developer's own art, 55x53; window x8-46, y8-39
    smelter_fill: { file: 'assets/art/machines/smelter_fill.png', scale: 3 },  // developer's own art, 40x32; surface on top
    gantry_bar:   { file: 'assets/art/machines/gantry_bar.png',   scale: 3 },  // developer's own art, 58x6; timer slot x6-51, y2-3
    pipe:          { file: 'assets/art/machines/pipe.png',          scale: 3 },  // developer's own art, 4x17, repeats upward
    gantry_post:   { file: 'assets/art/machines/gantry_post.png',   scale: 3 },  // developer's own art, 4x10, repeats downward
    hammer_handle: { file: 'assets/art/machines/hammer_handle.png', scale: 3 },  // developer's own art, 5x10, repeats
    hammer_head:   { file: 'assets/art/machines/hammer_head.png',   scale: 3 },  // developer's own art, 34x14, face on the bottom rows
    fold_head:     { file: 'assets/art/machines/fold_head.png',     scale: 3 },  // developer's own art, 34x14
    press_column:  { file: 'assets/art/machines/press_column.png',  scale: 3 },  // developer's own art, 9x10, repeats (press + engraver)
    press_plate:   { file: 'assets/art/machines/press_plate.png',   scale: 3 },  // developer's own art, 37x10
    engrave_plate: { file: 'assets/art/machines/engrave_plate.png', scale: 3 },  // developer's own art, 37x10
    polish_head:   { file: 'assets/art/machines/polish_head.png',   scale: 3 },  // developer's own art, 34x14
    plater_plate:  { file: 'assets/art/machines/plater_plate.png',  scale: 3 },  // developer's own art, 37x10
    lever_handle:  { file: 'assets/art/machines/lever_handle.png',  scale: 3 },  // developer's own art, 5x16, pivots at bottom centre
    lever_base:    { file: 'assets/art/machines/lever_base.png',    scale: 3 },  // developer's own art, 18x6, pin centred on art px (9, 2.5)
    quench_end:    { file: 'assets/art/machines/quench_end.png',    scale: 3 },  // developer's own art, 6x30, dark edge on the left (flipped for the right end)
    quench_mid:    { file: 'assets/art/machines/quench_mid.png',    scale: 3 },  // developer's own art, 8x30, repeats sideways
    quench_water:  { file: 'assets/art/machines/quench_water.png',  scale: 3 },  // developer's own art, 8x19, repeats sideways; shown see-through
    bin:          { file: 'assets/art/machines/bin.png',          scale: 3 },  // developer's own art, 40x24; text slot x8-31, y11-16
    gem_hopper:   { file: 'assets/art/machines/gem_hopper.png',   scale: 3 },  // developer's own art, 26x20; gem window x5-20, y4-9
    day:          { file: 'assets/art/ui/day.png',                scale: 3 },  // developer's own art, 17x17, light gray (tinted)
    bar:          { file: 'assets/art/ui/bar.png',                scale: 3 },  // developer's own art, 8x5 frame, 1 px border (stretched)
  },
  sfx: {
    pour:    0.35,  // smelter pour + smelter tap (rubberduck CC0)
    hammer:  0.7,   // hammer + fold hammer hit
    press:   0.8,   // stamp press + engraver hit
    gem:     0.5,   // gem setter hit
    miss:    0.35,  // machine strikes nothing
    quench:  0.6,   // sizzle
    tap:     0.45,  // tap glowing metal
    coin:    0.5,   // cash-out (pitch rises with perfect streak)
    levelup: 0.6,   // forge level up
    order:   0.6,   // order complete, trophy
    reforge: 0.6,
    click:   0.5,   // UI buttons, buying upgrades (Kenney Interface Sounds)
    error:   0.45,  // can't afford / not ready (Kenney Interface Sounds)
  },
  music: { file: 'music', vol: 0.3 },   // Calm Track (pmiller, CC0), ambient loop
};
const FROM_FILE = new Set(); // keys that loaded from a real file
const FAILED = new Set();    // keys whose file is missing: don't re-request on scene restart
// MP3 first: every current browser plays it, and some hosts only accept MP3/WAV. .ogg is a backup.
const audioFiles = k => ['mp3', 'ogg'].map(e => 'assets/audio/' + (k === 'music' ? 'music/' : 'sfx/') + k + '.' + e);
// Extra world drawn past the 720x1280 play area, so wide, square and tall windows show no empty bars.
// A multiple of the brick (48) and panel strip (72) tile widths keeps their pattern in step.
const PAD = 2880;
const texScale = k => (FROM_FILE.has(k) && ASSETS.images[k] ? ASSETS.images[k].scale : 1);

const FONT = '"Pixelify Sans", Arial Black, Arial, sans-serif';
const ITEM_LOOK = {
  liquid: ['blob', 0xff7a1a, 1],
  slab:   ['slab', 0xff9a3c, 1],
  lump:   ['blob', 0x8a8f99, 0.9],
  bar:    ['slab', 0xc9d2dc, 1],
  ingot:  ['ingot', 0xffd24a, 1],
  slug:   ['ingot', 0xb08a5a, 0.9],
};

class Forge extends Phaser.Scene {
  constructor() { super('forge'); }

  preload() {
    this.load.on('filecomplete', key => FROM_FILE.add(key));
    this.load.on('loaderror', file => FAILED.add(file.key));
    this.load.on('progress', p => window.FD_PROGRESS && FD_PROGRESS(30 + p * 65));
    const want = k => !FAILED.has(k) && !FROM_FILE.has(k);
    for (const [k, a] of Object.entries(ASSETS.images)) {
      if (!a || !want(k)) continue;
      if (a.frame) this.load.spritesheet(k, a.file, { frameWidth: a.frame, frameHeight: a.frame });
      else this.load.image(k, a.file);
    }
    for (const [k, v] of Object.entries(ASSETS.sfx)) if (v != null && want(k)) this.load.audio(k, audioFiles(k));
    if (ASSETS.music && want('music')) this.load.audio('music', audioFiles('music'));
  }

  // Play a sound file if it loaded (opts can override its volume from ASSETS.sfx).
  snd(key, opts) {
    if (!FROM_FILE.has(key) || this.sound.mute) return;
    try { this.sound.play(key, Object.assign({ volume: ASSETS.sfx[key] || 0.6 }, opts)); } catch (e) {}
  }

  applyAudio() {
    this.sound.mute = S.muted || !PLAT.audio || PLAT.paused || PLAT.hidden;
    if (this.muteIcon) this.muteIcon.setTexture(S.muted ? 'sound_off' : 'sound_on');
  }

  startMusic() {
    if (!FROM_FILE.has('music')) return;
    const m = this.sound.get('music');
    if (m && m.isPlaying) return;
    (m || this.sound.add('music', { loop: true, volume: ASSETS.music.vol })).play();
  }

  create() {
    if (!loaded) { load(); loaded = true; }
    L = FORGES[S.forge];
    // A scene restart (reforge, new forge) keeps this object: drop references to the old scene's objects.
    this.muteIcon = this.nudge = this.nudgeTag = this.helpC = this.hint = null;
    this.items = []; this.combo = 0; this.fill = 0; this.recent = []; this.taps = 0;
    this.modalOpen = false; this.modalQ = []; this.toastQ = []; this.toasting = false;
    this.boostPulse = null; this.forgePulse = null;
    this.makeTextures();
    this.applyAudio();
    this.startMusic();
    this.drawBackground();
    // EXPAND scaling: the canvas fills the window; keep the 720x1280 play area centred in it.
    // In EXPAND mode the scale manager's baseSize is the expanded view, and the camera does not follow it on its own.
    const centre = () => {
      const c = this.cameras.main, v = this.scale.baseSize;
      c.setSize(v.width, v.height);
      c.setScroll(Math.round((W - v.width) / 2), Math.round((H - v.height) / 2));
    };
    centre();
    this.scale.on('resize', centre);
    this.events.once('shutdown', () => this.scale.off('resize', centre));
    this.cameras.main.fadeIn(300, 0, 0, 0);

    // Main belts + the refinery belt (index 3), which starts under the lever at the end of the last belt.
    const last = L.belts[L.belts.length - 1];
    this.refStart = last.x1 - 80;
    this.belts = L.belts.concat([{ y: REF.y, x0: this.refStart, x1: REF.end, dir: -1, refine: true }]);
    this.beltSprites = this.belts.map(b => {
      let x = Math.min(b.x0, b.x1) - 20, w = Math.abs(b.x1 - b.x0) + 40;
      const bs = texScale('belt'), bh = FROM_FILE.has('belt') ? ASSETS.images.belt.frame * bs : 26;
      const ends = FROM_FILE.has('belt_end') && FROM_FILE.has('belt');
      if (ends) { const cw = bh, w2 = Math.round(w / cw) * cw; x += (w - w2) / 2; w = w2; }  // whole tiles, same centre
      const t = this.add.tileSprite(x + w / 2, b.y + bh / 2, w, bh, 'belt', 0).setDepth(3).setTileScale(bs);
      if (ends) {
        // Rounded end pieces from the same pack, animated in step with the belt (see update()).
        // Each end piece covers the first / last tile of the belt exactly.
        t.ends = [this.add.sprite(x + bh / 2, b.y + bh / 2, 'belt_end', 0).setScale(bs).setFlipX(true).setDepth(3),
                  this.add.sprite(x + w - bh / 2, b.y + bh / 2, 'belt_end', 0).setScale(bs).setDepth(3)];
      } else {
        const r = this.add.graphics().setDepth(3);
        r.fillStyle(0x55555f, 1); r.fillCircle(x, b.y + bh / 2, bh / 2 + 1); r.fillCircle(x + w, b.y + bh / 2, bh / 2 + 1);
        r.fillStyle(0x2a2a30, 1); r.fillCircle(x, b.y + bh / 2, 5); r.fillCircle(x + w, b.y + bh / 2, 5);
      }
      t.parts = [t].concat(t.ends || []);
      return t;
    });

    this.buildSmelter();
    this.buildQuench();
    this.stations = L.stations.concat([
      { kind: 'polish', x: this.refStart - 110, belt: 3, gh: REF.gh, unlock: REF.unlock, ref: true },
      { kind: 'plate',  x: this.refStart - 280, belt: 3, gh: REF.gh, unlock: REF.unlock, ref: true },
    ]).map(d => this.buildStation(d));
    this.buildBin();
    this.buildRefinery();
    this.buildHUD();
    this.buildOrderCard();
    this.buildActionButtons();
    this.buildPanel();
    this.applyLocks();
    if (S.level === 1 && S.runEarned === 0) this.prefillLine();
    this.buildBuyNudge();

    if (S.stats.taps < 20) {
      this.hint = this.add.text(480, 545, 'Tap machines to time strikes\nTap glowing metal: +25%', {
        fontFamily: FONT, fontSize: '18px', color: L.pal.accent, align: 'center', fontStyle: 'bold'
      }).setOrigin(0.5).setDepth(20);
    }

    if (!S.order) this.newOrder(); else this.refreshOrder();
    this.time.addEvent({ delay: 30000, loop: true, callback: save });
    this.time.addEvent({ delay: 500, loop: true, callback: () => this.tick() });
    if (!window.__fdSaveHook) { window.__fdSaveHook = true; document.addEventListener('visibilitychange', () => { if (document.hidden) save(); }); }
    if (!S.seenHelp) this.showHelp(0, true);
    this.offlineEarnings();
    this.dailyReward();
    this.refreshHUD();
    this.tick();
    // First playable frame is on screen: tell the platform once.
    this.game.events.once('postrender', () => {
      if (window.FD_PROGRESS) FD_PROGRESS(100);
      if (!window.__fdReady) { window.__fdReady = true; platformMsg('game_ready'); }
    });
  }

  // 9-slice box made of 9 images (works on Canvas and WebGL). Falls back to a plain rectangle.
  // .paint(color) re-tints it. Corners keep their pixel size; edges and middle stretch.
  nine(x, y, w, h, key, tint, k = 16) {
    if (!FROM_FILE.has(key)) {
      const r = this.add.rectangle(x, y, w, h, tint).setStrokeStyle(3, 0xffffff);
      r.paint = col => r.setFillStyle(col); return r;
    }
    const tex = this.textures.get(key), src = tex.getSourceImage(), sw = src.width, sh = src.height;
    const kh = Math.min(k, Math.floor((sh - 1) / 2));
    if (!tex.has('n0')) {
      const xs = [0, k, sw - k], ws = [k, sw - 2 * k, k], ys = [0, kh, sh - kh], hs = [kh, sh - 2 * kh, kh];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) tex.add('n' + (j * 3 + i), 0, xs[i], ys[j], ws[i], hs[j]);
    }
    const sc = ASSETS.images[key].scale, cs = Math.min(k * sc, w / 2), ch = Math.min(kh * sc, h / 2);
    const dx = [-w / 2, -w / 2 + cs, w / 2 - cs], dw = [cs, w - 2 * cs, cs];
    const dy = [-h / 2, -h / 2 + ch, h / 2 - ch], dh = [ch, h - 2 * ch, ch];
    const c = this.add.container(x, y);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      c.add(this.add.image(dx[i], dy[j], key, 'n' + (j * 3 + i)).setOrigin(0).setDisplaySize(dw[i], dh[j]).setTint(tint));
    }
    c.setSize(w, h);
    c.paint = col => c.list.forEach(im => im.setTint(col));
    return c;
  }

  // Invisible hit area on top of a 9-slice box.
  // Progress fill: the developer's bar_fill tile (tinted) when present, else a flat rectangle.
  fillBar(x, y, w, h, col, oy = 0.5) {
    if (!FROM_FILE.has('bar_fill')) return this.add.rectangle(x, y, w, h, col).setOrigin(0, oy);
    const t = this.add.tileSprite(x, y, w, h, 'bar_fill').setOrigin(0, oy).setTileScale(3).setTint(col);
    t.fullW = w; return t;
  }
  setFill(b, v) {
    if (b.fullW) { b.setVisible(v > 0); if (v > 0) b.setSize(Math.max(1, b.fullW * v), b.height); }
    else b.scaleX = v;
  }

  hit(x, y, w, h, cb) {
    return this.add.rectangle(x, y, w, h, 0x000000, 0).setInteractive({ useHandCursor: true }).on('pointerdown', cb);
  }

  // Generated fallbacks: only made for keys that didn't load from assets/.
  makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const mk = (key, w, h, draw) => { if (this.textures.exists(key)) return; g.clear(); draw(); g.generateTexture(key, w, h); };
    mk('blob', 36, 36, () => {
      g.fillStyle(0xffffff, 1); g.fillCircle(18, 18, 18);
      g.fillStyle(0x000000, 0.12); g.fillCircle(22, 24, 9);
    });
    mk('slab', 52, 22, () => {
      g.fillStyle(0xffffff, 1); g.fillRoundedRect(0, 0, 52, 22, 6);
      g.fillStyle(0x000000, 0.15); g.fillRect(4, 15, 44, 5);
    });
    mk('ingot', 54, 26, () => {
      g.fillStyle(0xffffff, 1); g.beginPath(); g.moveTo(8, 0); g.lineTo(46, 0); g.lineTo(54, 26); g.lineTo(0, 26); g.closePath(); g.fillPath();
      g.fillStyle(0x000000, 0.18); g.fillRect(16, 9, 22, 4);
    });
    mk('spark', 8, 8, () => { g.fillStyle(0xffffff, 1); g.fillCircle(4, 4, 4); });
    mk('gem', 14, 14, () => {
      g.fillStyle(0xffffff, 1); g.fillTriangle(7, 0, 14, 7, 7, 14); g.fillTriangle(7, 0, 0, 7, 7, 14);
      g.fillStyle(0x000000, 0.2); g.fillTriangle(7, 7, 14, 7, 7, 14);
    });
    mk('belt', 40, 26, () => {
      g.fillStyle(0x2b2b30, 1); g.fillRect(0, 0, 40, 26); g.fillStyle(0x3d3d44, 1); g.fillRect(0, 0, 20, 26);
      g.fillStyle(0x111114, 1); g.fillRect(0, 0, 40, 3); g.fillRect(0, 23, 40, 3);
    });
    g.destroy();
  }

  drawBackground() {
    const bg = this.add.graphics();
    bg.fillStyle(L.pal.bg, 1); bg.fillRect(-PAD, -PAD, W + 2 * PAD, H + 2 * PAD);
    if (FROM_FILE.has('bricks')) {
      const s = texScale('bricks');
      this.add.tileSprite(W / 2, 600, W + 2 * PAD, 920, 'bricks').setTileScale(s).setTint(L.pal.glow).setAlpha(0.09);
    } else {
      bg.fillStyle(L.pal.brick, 1);
      for (let y = 140; y < 1060; y += 40) {
        const off = ((y / 40) % 2) * 30 - 30;
        for (let x = off - PAD; x < W + PAD; x += 60) bg.fillRect(x + 2, y + 2, 56, 36);
      }
    }
    const glow = FROM_FILE.has('glow')
      ? this.add.image(SMELT.x, SMELT.y, 'glow').setScale(3).setTint(L.pal.glow).setAlpha(0.08)
      : this.add.circle(SMELT.x, SMELT.y, 160, L.pal.glow, 0.08);
    this.tweens.add({ targets: glow, alpha: 0.16, duration: 900, yoyo: true, repeat: -1 });
    this.cameras.main.setBackgroundColor(L.pal.bg);
  }

  buildSmelter() {
    const { x, y } = SMELT;
    const g = this.add.graphics().setDepth(2);
    if (FROM_FILE.has('pipe')) this.add.tileSprite(x - 6, 130, 12, 50, 'pipe').setOrigin(0).setTileScale(3).setDepth(2);
    else { g.fillStyle(0x3a3a40); g.fillRect(x - 6, 130, 12, 50); }
    if (FROM_FILE.has('smelter')) {
      // Sprite's top-left sits at (x - 82, y - 80); its window (art x 8-46, y 8-39) is where the fill shows.
      this.add.image(x - 82, y - 80, 'smelter').setOrigin(0).setScale(texScale('smelter')).setDepth(2);
    } else {
      g.fillStyle(0x4a4a52); g.fillRoundedRect(x - 75, y - 70, 150, 122, 26);
      g.fillStyle(0x1a1214); g.fillRect(x - 62, y - 57, 124, 99);
      g.fillStyle(0x2a2a30); g.fillRect(x - 82, y - 80, 164, 16);
      g.fillStyle(0x4a4a52); g.fillTriangle(x - 14, y + 50, x + 14, y + 50, x, y + 78);
    }
    this.smFill = this.add.graphics().setDepth(2);
    if (FROM_FILE.has('smelter') && FROM_FILE.has('smelter_fill')) {
      this.smFillImg = this.add.image(x - 82 + 8 * 3, 0, 'smelter_fill').setOrigin(0).setScale(texScale('smelter_fill')).setDepth(2);
    }
    this.add.text(x, y - 98, 'SMELTER', { fontFamily: FONT, fontSize: '20px', color: L.pal.accent }).setOrigin(0.5).setDepth(2);
    const z = this.add.zone(x, y - 5, 180, 170).setInteractive({ useHandCursor: true });
    z.on('pointerdown', () => {
      this.fill = Math.min(1, this.fill + 0.2);
      this.burst(x, y - 50, 0xff8a2a, 5, true);
      this.snd('pour', { rate: 0.9 + this.fill * 0.4 });
      this.tapped();
    });
  }

  buildStation(d) {
    const { kind, x, gh } = d, K = KIND[kind];
    const by = this.belts[d.belt].y;
    const g = this.add.graphics().setDepth(2), parts = [];
    if (FROM_FILE.has('gantry_post')) {
      for (const px of [x - 80, x + 68]) parts.push(this.add.tileSprite(px, by - gh, 12, gh, 'gantry_post').setOrigin(0).setTileScale(3).setDepth(2));
    } else { g.fillStyle(0x3a3a42); g.fillRect(x - 80, by - gh, 12, gh); g.fillRect(x + 68, by - gh, 12, gh); }
    // Refinery machines sit right under the last belt, so their name goes under their own belt.
    const label = this.add.text(x, d.ref ? by + 42 : by - gh - 32, K.name, { fontFamily: FONT, fontSize: '20px', color: K.col, stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(8);
    let bar;
    if (FROM_FILE.has('gantry_bar')) {
      // Beam art (58x6) centred on the machine; the timer fills its dark slot (art x 6-51, y 2-3).
      const bx = x - 87, byy = by - gh - 13;
      g.setDepth(2); parts.push(this.add.image(bx, byy, 'gantry_bar').setOrigin(0).setScale(3).setDepth(2));
      bar = this.fillBar(bx + 6 * 3, byy + 2 * 3, 46 * 3, 2 * 3, K.bar, 0).setDepth(3);
    } else {
      g.fillRect(x - 86, by - gh - 12, 172, 16);
      this.add.rectangle(x, by - gh - 4, 140, 7, 0x111111).setDepth(3);
      bar = this.add.rectangle(x - 70, by - gh - 4, 140, 7, K.bar).setOrigin(0, 0.5).setDepth(3);
    }
    const rest = d.ref ? by - 90 : by - Math.min(150, gh - 25), hl = d.ref ? 30 : Math.max(40, gh - 100);
    const c = this.add.container(x, rest).setDepth(7);
    let slamY = by - 60;
    if (kind === 'hammer' || kind === 'fold' || kind === 'polish') {
      if (FROM_FILE.has('hammer_handle')) c.add(this.add.tileSprite(0, -hl / 2, 15, hl, 'hammer_handle').setTileScale(3));
      else c.add(this.add.rectangle(0, -hl / 2, 14, hl, 0x7a4e2c));
      const hk = kind === 'polish' ? (FROM_FILE.has('polish_head') ? 'polish_head' : 'fold_head') : kind === 'fold' ? 'fold_head' : 'hammer_head';
      if (FROM_FILE.has(hk)) c.add(this.add.image(0, 0, hk).setOrigin(0.5, 0).setScale(3));
      else {
        c.add(this.add.rectangle(0, 20, 100, 40, kind === 'fold' ? 0x3a5a7a : 0x55555e));
        c.add(this.add.rectangle(0, 4, 100, 8, kind === 'fold' ? 0x6ad0ff : 0x7a7a84));
      }
    } else if (kind === 'press' || kind === 'engrave' || kind === 'plate') {
      if (FROM_FILE.has('press_column')) c.add(this.add.tileSprite(0, -hl / 2, 27, hl, 'press_column').setTileScale(3));
      else c.add(this.add.rectangle(0, -hl / 2, 26, hl, 0x8a8a94));
      const pk = kind === 'plate' ? (FROM_FILE.has('plater_plate') ? 'plater_plate' : 'press_plate') : kind === 'engrave' ? 'engrave_plate' : 'press_plate';
      if (FROM_FILE.has(pk)) c.add(this.add.image(0, 0, pk).setOrigin(0.5, 0).setScale(3));
      else {
        c.add(this.add.rectangle(0, 15, 110, 30, kind === 'engrave' ? 0x4a2a6a : 0x6a5a3a));
        c.add(this.add.rectangle(0, 28, 90, 6, K.bar));
      }
      slamY = by - 53;
    } else {
      if (FROM_FILE.has('gem_hopper')) {
        // Art 26x20; its gem window (x 5-20, y 4-9) is centred on the two gems at (±14, -14).
        c.add(this.add.image(-39, -35, 'gem_hopper').setOrigin(0).setScale(3));
      } else {
        c.add(this.add.rectangle(0, -14, 76, 40, 0x2a5a6a).setStrokeStyle(3, 0x3ef0ff));
        c.add(this.add.triangle(0, 14, -16, 0, 16, 0, 0, 18, 0x3ef0ff));
      }
      c.add(this.add.image(-14, -14, 'gem').setTint(0x3ef0ff).setScale(texScale('gem')));
      c.add(this.add.image(14, -14, 'gem').setTint(0xff5ad8).setScale(texScale('gem')));
    }
    const lockTxt = this.add.text(x, by - 70, 'UNLOCKS\nAT LV ' + (d.unlock || 1), { fontFamily: FONT, fontSize: '18px', color: '#ffffff', align: 'center', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setDepth(8).setVisible(false);
    const lockIcon = this.add.image(x, by - 128, 'lock').setScale(texScale('lock') * 2).setDepth(8).setVisible(false);
    if (d.ref) { lockTxt.setVisible(false); lockIcon.setVisible(false); }
    const st = { kind, x, belt: d.belt, unlock: d.unlock || 1, ref: !!d.ref, c, bar, rest, slamY, timer: 0, busy: false, locked: false, g, label, lockTxt, lockIcon, parts };
    const z = this.add.zone(x, by - gh / 2 - 20, 180, gh + 10).setInteractive({ useHandCursor: true });
    z.on('pointerdown', () => { if (!st.locked) { this.strike(st, true); this.tapped(); } });
    return st;
  }

  applyLocks() {
    for (const st of this.stations) {
      const was = st.locked;
      st.locked = S.level < st.unlock;
      const a = st.locked ? 0.3 : 1;
      st.c.setAlpha(a); st.g.setAlpha(a); st.label.setAlpha(a); st.bar.setAlpha(a);
      if (st.ref) { st.parts.forEach(o => o.setAlpha(a)); if (was && !st.locked) this.burst(st.x, this.belts[st.belt].y - 60, KIND[st.kind].fx, 20); continue; }
      st.lockTxt.setVisible(st.locked); st.lockIcon.setVisible(st.locked && this.textures.exists('lock'));
      if (was && !st.locked) {
        this.burst(st.x, this.belts[st.belt].y - 100, KIND[st.kind].fx, 24);
        this.modal('NEW MACHINE!', KIND[st.kind].name + ' unlocked.\n' + this.kindHelp(st.kind) + '\nTap it to time the strike.', [{ label: 'NICE!' }]);
      }
    }
    // Refinery belt, lever and refined bin follow the forge level too.
    const open = refineOpen(), wasOpen = this.refOpen;
    this.refOpen = open;
    const a = open ? 1 : 0.3;
    this.beltSprites[3].parts.forEach(o => o.setAlpha(a));
    this.refParts.forEach(o => o.setAlpha(a));
    this.refLock.setVisible(!open);
    this.setLever(open ? S.lever : 'cash', true);
    if (this.sortBtn) this.layoutButtons();
    if (wasOpen === false && open) {
      this.burst(this.lever.x, this.lever.y - 30, 0xffd24a, 24);
      this.modal('REFINERY UNLOCKED!', 'Flip the LEVER at the end of the last belt.\n' +
        'Pointing left: metal goes to the refinery,\nwhere the POLISHER (×1.5) and GOLD PLATER (×2)\nmake gold ingots worth up to ×3.\n' +
        'Only gold ingots can be refined:\nanything else sent there is SCRAPPED.\nPointing right: cash out as before.', [{ label: 'GOT IT' }], null, { size: 20 });
    }
  }

  kindHelp(k) {
    return { gem: 'Drops gems into cooled metal: ×2.', fold: 'Strikes hot slabs again to fold them: ×1.5.', engrave: 'Engraves finished ingots: ×1.5.', hammer: '', press: '', polish: 'Polishes refined gold ingots: ×1.5.', plate: 'Gold-plates polished ingots: ×2.' }[k];
  }

  buildQuench() {
    const by = L.belts[1].y, [q0, q1] = L.quench;
    this.quenchX = (q0 + q1) / 2;
    const g = this.add.graphics().setDepth(2);
    const tx = q0 - 8, tw = q1 - q0 + 16, ty = by - 34;
    if (FROM_FILE.has('quench_end') && FROM_FILE.has('quench_mid')) {
      // Ends are 18 px wide in game; the middle repeats between them (tank widths differ per forge).
      this.add.image(tx, ty, 'quench_end').setOrigin(0).setScale(3).setDepth(2);
      this.add.tileSprite(tx + 18, ty, tw - 36, 90, 'quench_mid').setOrigin(0).setTileScale(3).setDepth(2);
      this.add.image(tx + tw, ty, 'quench_end').setOrigin(1, 0).setScale(3).setFlipX(true).setDepth(2);
    } else { g.fillStyle(0x1c2e44); g.fillRect(tx, ty, tw, 90); }
    if (FROM_FILE.has('quench_water')) {
      // In front of the metal, so it is drawn see-through.
      this.add.tileSprite(this.quenchX, by - 4, q1 - q0, 57, 'quench_water').setTileScale(3).setAlpha(0.55).setDepth(6);
    } else this.add.rectangle(this.quenchX, by - 4, q1 - q0, 56, 0x3a8ad0, 0.45).setDepth(6);
    this.add.text(this.quenchX, by - 60, 'QUENCH', { fontFamily: FONT, fontSize: '20px', color: '#9fd0ff' }).setOrigin(0.5).setDepth(2);
  }

  buildBin() {
    this.binC = this.add.container(BIN.x, BIN.y).setDepth(8);
    let ty = 10;
    if (FROM_FILE.has('bin')) {
      // Art 40x24 centred on the bin; "CASH OUT" sits in its dark slot (art x 8-31, y 11-16).
      this.binC.add(this.add.image(0, 0, 'bin').setScale(3));
      ty = -36 + 14 * 3;
    } else {
      const g = this.add.graphics();
      g.fillStyle(0x5a4a2a); g.fillRect(-60, -35, 120, 70);
      g.fillStyle(0x2a1f10); g.fillRect(-52, -35, 104, 14);
      g.fillStyle(0xffd24a); g.fillRect(-60, -35, 120, 5);
      this.binC.add(g);
    }
    this.binC.add(this.add.text(0, ty, 'CASH OUT', { fontFamily: FONT, fontSize: '16px', color: '#ffd24a' }).setOrigin(0.5));
  }

  buildHUD() {
    this.cashText = this.add.text(W / 2, 46, '', { fontFamily: FONT, fontSize: '52px', color: '#ffd24a', stroke: '#2a1200', strokeThickness: 8 }).setOrigin(0.5).setDepth(20);
    this.lvlText = this.add.text(W / 2, 96, '', { fontFamily: FONT, fontStyle: 'bold', fontSize: '20px', color: L.pal.accent }).setOrigin(0.5).setDepth(20);
    if (FROM_FILE.has('bar')) {
      this.nine(W / 2, 124, 504, 15, 'bar', 0xffffff, 2).setDepth(20);
      this.goalBar = this.fillBar(W / 2 - 249, 124, 498, 9, L.pal.glow).setDepth(20);
    } else {
      this.add.rectangle(W / 2, 124, 500, 14, 0x2a1a10).setDepth(20);
      this.goalBar = this.add.rectangle(W / 2 - 250, 124, 500, 14, L.pal.glow).setOrigin(0, 0.5).setDepth(20);
    }
    this.starIcon = this.add.image(28, 26, 'star').setScale(texScale('star')).setDepth(20);
    this.starText = this.add.text(46, 14, '', { fontFamily: FONT, fontSize: '18px', color: '#9ff6ff' }).setDepth(20);
    // Trophies button: panel box + trophy icon + count.
    this.nine(78, 66, 140, 40, 'button', 0x6a3a1a).setDepth(20);
    this.add.image(26, 66, 'trophy').setScale(texScale('trophy')).setTint(0xffd24a).setDepth(20);
    this.trophyBtn = this.add.text(44, 66, '', { fontFamily: FONT, fontSize: '16px', color: '#ffd24a' }).setOrigin(0, 0.5).setDepth(20);
    this.hit(78, 66, 140, 40, () => { this.snd('click'); this.showTrophies(); }).setDepth(21);
    // Sound on/off (saved). The platform can also mute: see applyAudio().
    this.nine(34, 112, 52, 44, 'button', 0x4a4a52).setDepth(20);
    this.muteIcon = this.add.image(34, 112, S.muted ? 'sound_off' : 'sound_on').setScale(texScale('sound_on')).setDepth(20);
    this.hit(34, 112, 52, 44, () => { S.muted = !S.muted; this.applyAudio(); if (!S.muted) { this.startMusic(); this.snd('click'); } save(); }).setDepth(21);
    // Help: brings the how-to-play panel back any time.
    this.nine(94, 112, 52, 44, 'button', 0x2a6a9a).setDepth(20);
    this.add.text(94, 112, '?', { fontFamily: FONT, fontSize: '28px', color: '#ffffff', stroke: '#0a1a2a', strokeThickness: 4 }).setOrigin(0.5).setDepth(20);
    this.hit(94, 112, 52, 44, () => { this.snd('click'); this.showHelp(); }).setDepth(21);
    this.rateText = this.add.text(W - 16, 14, '', { fontFamily: FONT, fontStyle: 'bold', fontSize: '20px', color: '#d8c0a0' }).setOrigin(1, 0).setDepth(20);
    this.boostTag = this.add.text(W - 16, 42, '', { fontFamily: FONT, fontSize: '18px', color: '#ff7ae0' }).setOrigin(1, 0).setDepth(20);
    this.comboText = this.add.text(L.combo[0], L.combo[1], '', { fontFamily: FONT, fontSize: '26px', color: '#ffd24a', align: 'center', stroke: '#2a1200', strokeThickness: 6 }).setOrigin(0.5).setDepth(20);
  }

  buildOrderCard() {
    const c = this.add.container(580, 188).setDepth(19);
    const bg = this.nine(0, 0, 250, 104, 'panel', 0x8a8070);
    const title = this.orderTitle = this.add.text(-112, -44, 'ORDER', { fontFamily: FONT, fontSize: '16px', color: '#ffd24a' });
    this.orderDesc = this.add.text(-112, -22, '', { fontFamily: FONT, fontStyle: 'bold', fontSize: '16px', color: '#f0e0c8', wordWrap: { width: 225 } });
    const framed = FROM_FILE.has('bar');
    const barBg = framed ? this.nine(0, 20, 228, 15, 'bar', 0xffffff, 2) : this.add.rectangle(-112, 20, 224, 12, 0x1a0f08).setOrigin(0, 0.5);
    this.orderBar = framed ? this.fillBar(-111, 20, 222, 9, 0x7dff8a) : this.add.rectangle(-112, 20, 224, 12, 0x7dff8a).setOrigin(0, 0.5);
    this.orderReward = this.add.text(-112, 30, '', { fontFamily: FONT, fontStyle: 'bold', fontSize: '15px', color: '#7dff8a' });
    // Little "i" button: tip on how to finish this order.
    const ib = this.nine(104, -34, 30, 30, 'button', 0x2a6a9a, 6);
    const it = this.add.text(104, -34, 'i', { fontFamily: FONT, fontSize: '20px', color: '#ffffff', stroke: '#0a1a2a', strokeThickness: 3 }).setOrigin(0.5);
    const ih = this.add.rectangle(104, -34, 48, 48, 0x000000, 0).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.showOrderHint());
    c.add([bg, title, this.orderDesc, barBg, this.orderBar, this.orderReward, ib, it, ih]);
    this.orderCard = c;
  }

  buildActionButtons() {
    // One row along the top of the upgrade panel, in the same columns as the cards.
    const mk = (color, cb) => {
      const c = this.add.container(0, 1089).setDepth(19);
      const bg = this.nine(0, 0, 168, 42, 'button', color);
      const t = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '16px', color: '#ffffff', align: 'center', stroke: '#1a0a00', strokeThickness: 3 }).setOrigin(0.5);
      const h = this.add.rectangle(0, 0, 168, 42, 0x000000, 0).setInteractive({ useHandCursor: true }).on('pointerdown', cb);
      c.add([bg, t, h]);
      return { c, bg, t };
    };
    this.boostBtn = mk(0x9a3aaa, () => this.tryBoost());
    this.boostBtn.t.setX(12);
    this.boostBtn.c.add(this.add.image(-64, 0, 'ad').setScale(texScale('ad') * 0.8).setTint(0xffd0f4));
    this.reforgeBtn = mk(0x2a7a8a, () => this.tryReforge());
    this.forgeBtn = mk(0xaa5a20, () => this.tryNextForge());
    this.sortBtn = mk(0x6a6a7a, () => this.trySort());
    // No rewarded ads on this platform: hide the boost button (and the offline 2× option).
    this.boostBtn.c.setVisible(ADS.rewarded());
    this.layoutButtons();
  }

  layoutButtons() {
    this.sortBtn.c.setVisible(!!this.refOpen);
    const vis = [this.boostBtn, this.reforgeBtn, this.forgeBtn, this.sortBtn].filter(b => b.c.visible);
    vis.forEach((b, i) => b.c.setX(W / 2 + (i - (vis.length - 1) / 2) * 176));
  }

  // Auto-Sorter: buy once, then tap to switch it on/off.
  trySort() {
    if (!S.upg.sort) {
      const c = sortCost();
      if (S.cash < c) { this.snd('error'); this.toast('Auto-Sorter costs $' + fmt(c)); return; }
      S.cash -= c; S.upg.sort = 1; S.autoOn = true;
      this.burst(this.sortBtn.c.x, this.sortBtn.c.y, 0x7dff8a, 14);
      this.toast('Auto-Sorter: gold ingots refine, the rest cash out');
    } else {
      S.autoOn = !S.autoOn;
      this.toast(S.autoOn ? 'Auto-Sorter ON' : 'Auto-Sorter OFF: lever is yours');
    }
    this.snd('click', { rate: 1.1 }); this.refreshHUD(); save();
  }

  buildPanel() {
    if (FROM_FILE.has('panel_strip')) this.add.tileSprite(-PAD, 1064, W + 2 * PAD, 216 + PAD, 'panel_strip').setOrigin(0).setTileScale(3).setDepth(10);
    else this.add.rectangle(W / 2, 1064 + (216 + PAD) / 2, W + 2 * PAD, 216 + PAD, 0x0e0908).setDepth(10);
    this.btns = UPG.map((u, i) => {
      const c = this.add.container(12 + i * 176 + 84, 1191).setDepth(11);
      c.homeX = c.x;
      const bg = this.nine(0, 0, 168, 148, 'panel', 0x909090);
      const name = this.add.text(0, -54, u.name, { fontFamily: FONT, fontSize: '17px', color: L.pal.accent }).setOrigin(0.5);
      const desc = this.add.text(0, -30, u.desc, { fontFamily: FONT, fontSize: '16px', color: '#c8b090' }).setOrigin(0.5);
      const lvl = this.add.text(0, -4, '', { fontFamily: FONT, fontStyle: 'bold', fontSize: '18px', color: '#ffffff' }).setOrigin(0.5);
      const cost = this.add.text(0, 38, '', { fontFamily: FONT, fontSize: '26px', color: '#7dff8a' }).setOrigin(0.5);
      const h = this.add.rectangle(0, 0, 168, 148, 0x000000, 0).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.buy(u, c));
      c.add([bg, name, desc, lvl, cost, h]);
      return { u, c, bg, lvl, cost };
    });
  }

  // ---------- main loop ----------
  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.1);
    this.gameT = (this.gameT || 0) + dt;
    this.fill += dt / pourInterval();
    if (this.fill >= 1) { this.fill -= 1; this.pour(); }
    this.drawFill(time);

    const sp = beltSpeed();
    if (FROM_FILE.has('belt')) {
      // Animated sheet: step frames instead of sliding, so the rollers turn in place (tread moves 1 art px per frame).
      this.beltPhase = (this.beltPhase || 0) + sp * dt / texScale('belt');
      const n = this.textures.get('belt').frameTotal - 1;
      this.beltSprites.forEach((t, i) => {
        const f = ((Math.floor(this.beltPhase) * this.belts[i].dir) % n + n) % n;
        t.setFrame(f);
        // The left end is mirrored, so it steps through its frames backwards to turn the same way.
        if (t.ends) { t.ends[0].setFrame((n - f) % n); t.ends[1].setFrame(f); }
      });
    } else this.beltSprites.forEach((t, i) => { t.tilePositionX -= sp * dt * this.belts[i].dir; });

    for (const st of this.stations) {
      if (st.locked) { this.setFill(st.bar, 0); continue; }
      const cyc = cycleFor(st.kind);
      if (!st.busy) { st.timer += dt; if (st.timer >= cyc) this.strike(st, false); }
      this.setFill(st.bar, Math.min(1, st.timer / cyc));
    }

    for (const it of this.items.slice()) {
      if (it.mode === 'belt') {
        const b = this.belts[it.belt];
        const prevX = it.x;
        it.x += sp * dt * b.dir;
        it.y = b.y - this.halfH(it);
        if (it.belt === 1 && prevX > this.quenchX && it.x <= this.quenchX) this.quench(it);
        if ((b.dir > 0 && it.x >= b.x1) || (b.dir < 0 && it.x <= b.x1)) { it.x = b.x1; this.dropNext(it); }
      }
      if (it.gemSprite) it.gemSprite.setPosition(it.x, it.y - 2);
    }
  }

  drawFill(time) {
    const { x, y } = SMELT, f = this.smFill, h = 95 * this.fill;
    f.clear();
    if (this.smFillImg) {
      // Fill art: the surface (top rows) rides on the metal level; it's cut off at the window bottom (art row 39).
      const rows = Math.round(32 * this.fill), bottom = y - 80 + 40 * 3;
      this.smFillImg.setVisible(rows > 0).setY(bottom - rows * 3).setCrop(0, 0, 39, rows);
      return;
    }
    f.fillStyle(0xff6a10, 1); f.fillRect(x - 60, y + 40 - h, 120, h);
    if (h > 4) {
      f.fillStyle(0xffc060, 0.9); f.fillRect(x - 60, y + 40 - h, 120, 5);
      f.fillStyle(0xffe0a0, 0.8);
      for (let i = 0; i < 3; i++) {
        const bx = x - 40 + i * 40 + Math.sin(time / 200 + i) * 8;
        f.fillCircle(bx, y + 40 - h + 8 + ((time / 8 + i * 30) % Math.max(10, h - 10)), 3);
      }
    }
  }

  halfH(it) { return it.height * it.baseScale / 2; }

  setItemState(it, st) {
    const v = ITEM_LOOK[st];
    const sc = v[2] * texScale(v[0]);
    it.state = st; it.setTexture(v[0]); it.setTint(v[1]); it.baseScale = sc; it.setScale(sc);
    if (it.input) it.input.hitArea.setTo(it.width / 2, it.height / 2, 30 / sc);
  }

  makeItem(x, y) {
    const sp = this.add.sprite(x, y, 'blob').setDepth(5);
    sp.belt = 0; sp.taps = 0; sp.mult = 1; sp.mode = 'fall'; sp.gem = false; sp.folded = false; sp.engraved = false;
    sp.setInteractive(new Phaser.Geom.Circle(18, 18, 30), Phaser.Geom.Circle.Contains);
    this.setItemState(sp, 'liquid');
    sp.on('pointerdown', () => this.tapItem(sp));
    this.items.push(sp);
    return sp;
  }

  // A fresh run starts with the line already full, as if the forge had been running:
  // the first coins land within seconds instead of after the ~20 s trip down all the belts.
  // Each piece gets the steps of the open machines it has already passed.
  prefillLine() {
    const gap = beltSpeed() * pourInterval();
    const open = this.stations.filter(st => !st.locked && !st.ref);
    this.belts.slice(0, L.belts.length).forEach((b, bi) => {
      const len = Math.abs(b.x1 - b.x0);
      for (let d = 30 + (bi % 2) * gap / 2; d < len - 30; d += gap) {
        const x = b.x0 + d * b.dir, it = this.makeItem(x, b.y);
        it.belt = bi; it.mode = 'belt';
        const passed = (st, sb) => sb < bi || (sb === bi && (x - st.x) * b.dir > 46);
        // Walk the line in order: belt by belt, machines and the quench in belt order.
        for (let k = 0; k <= bi; k++) {
          const B = this.belts[k], steps = open.filter(st => st.belt === k).map(st => ({ x: st.x, st }));
          if (k === 1 && this.quenchX != null) steps.push({ x: this.quenchX, quench: true });
          steps.sort((p, q) => (p.x - q.x) * B.dir);
          for (const sp of steps) {
            if (sp.quench) { if (k < bi || (x - sp.x) * b.dir > 0) this.quenchQuiet(it); }
            else if (passed(sp.st, k)) this.applyStrike(sp.st, it);
          }
        }
        it.y = b.y - this.halfH(it);
      }
    });
  }

  pour() {
    const sp = this.makeItem(SMELT.x, SMELT.y + 80);
    const stream = FROM_FILE.has('pour_fx')
      ? this.add.tileSprite(SMELT.x, SMELT.y + 70, 12, 72, 'pour_fx').setOrigin(0.5, 0).setTileScale(3).setDepth(4)
      : this.add.rectangle(SMELT.x, SMELT.y + 70, 10, 70, 0xff8a2a).setOrigin(0.5, 0).setDepth(4);
    this.tweens.add({ targets: stream, scaleY: 0, alpha: 0, duration: 260, onComplete: () => stream.destroy() });
    if (stream.tilePositionY !== undefined) this.tweens.add({ targets: stream, tilePositionY: -24, duration: 260 });   // metal flows down
    this.tweens.add({ targets: sp, y: L.belts[0].y - 18, duration: 200, ease: 'Quad.easeIn',
      onComplete: () => { if (sp.active) { sp.mode = 'belt'; this.burst(sp.x, L.belts[0].y - 6, 0xff7a1a, 5); } } });
    this.snd('pour', { volume: 0.15 });
  }

  dropNext(it) {
    it.mode = 'fall';
    const lastMain = L.belts.length - 1;
    if (it.belt < lastMain) {
      it.belt++;
      this.tweens.add({ targets: it, y: this.belts[it.belt].y - this.halfH(it), duration: 300, ease: 'Quad.easeIn',
        onComplete: () => { if (it.active) it.mode = 'belt'; } });
    } else if (it.belt === lastMain && this.refOpen && this.leverFor(it) === 'refine') {
      // Lever points left: down onto the refinery belt. Only gold ingots can be refined.
      it.belt = lastMain + 1;
      if (it.state !== 'ingot') {
        it.scrap = true; it.mult *= 0.1; it.setTint(0x5a5a5a);
        if (it.gemSprite) it.gemSprite.setAlpha(0.4);
        this.floatText(this.refStart, REF.y - 70, 'SCRAP!', '#ff6a5a', 22);
        this.snd('miss');
      }
      this.tweens.add({ targets: it, x: this.refStart, y: REF.y - this.halfH(it), duration: 320, ease: 'Quad.easeIn',
        onComplete: () => { if (it.active) it.mode = 'belt'; } });
    } else {
      const B = it.belt > lastMain ? REFBIN : BIN;
      this.tweens.add({ targets: it, x: B.x, y: B.y - 10, duration: 300, ease: 'Quad.easeIn', onComplete: () => this.cashOut(it) });
    }
  }

  // Where the lever sends this piece. With the Auto-Sorter on it flips itself: gold ingots left, the rest right.
  leverFor(it) {
    if (S.upg.sort && S.autoOn) { const d = it.state === 'ingot' ? 'refine' : 'cash'; if (d !== S.lever) { S.lever = d; this.setLever(d); } return d; }
    return S.lever;
  }

  // ---------- refinery: lever + refined bin ----------
  buildRefinery() {
    const last = L.belts[L.belts.length - 1];
    this.refParts = [];
    // Refined bin at the end of the refinery belt (bin art, tinted silver-white).
    const rb = this.add.container(REFBIN.x, REFBIN.y).setDepth(8);
    let ty = 10;
    if (FROM_FILE.has('bin')) { rb.add(this.add.image(0, 0, FROM_FILE.has('refined_bin') ? 'refined_bin' : 'bin').setScale(3).setTint(FROM_FILE.has('refined_bin') ? 0xffffff : 0xe8ecff)); ty = -36 + 14 * 3; }
    else { const g = this.add.graphics(); g.fillStyle(0x4a4a5a); g.fillRect(-60, -35, 120, 70); g.fillStyle(0xd8dce6); g.fillRect(-60, -35, 120, 5); rb.add(g); }
    rb.add(this.add.text(0, ty, 'REFINED', { fontFamily: FONT, fontSize: '15px', color: '#f0f4ff' }).setOrigin(0.5));
    this.refBinC = rb; this.refParts.push(rb);
    // Lever just past the end of the last belt, between the cash bin (right) and the refinery belt (left).
    const lx = last.x1 - 45, ly = 958;
    const lv = this.add.container(lx, ly).setDepth(9);
    if (FROM_FILE.has('lever_base') && FROM_FILE.has('lever_handle')) {
      this.leverArm = this.add.image(0, 0, 'lever_handle').setOrigin(0.5, 1).setScale(3);
      lv.add([this.leverArm, this.add.image(0, 0, 'lever_base').setOrigin(9.5 / 18, 2.5 / 6).setScale(3)]);
      this.leverKnob = null;
    } else {
      // Stand-in until the lever art is drawn.
      this.leverArm = this.add.container(0, 0);
      this.leverArm.add(this.add.rectangle(0, -20, 8, 40, 0x7a7a84).setStrokeStyle(2, 0x2a2a30));
      this.leverKnob = this.add.circle(0, -42, 9, 0xffd24a).setStrokeStyle(2, 0x2a1200);
      this.leverArm.add(this.leverKnob);
      lv.add([this.leverArm, this.add.rectangle(0, 2, 40, 14, 0x3a3a42).setStrokeStyle(2, 0x1a1a20)]);
    }
    this.leverTag = this.add.text(lx - 2, ly + 22, '', { fontFamily: FONT, fontSize: '14px', color: '#ffffff', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(9);
    this.lever = lv; this.refParts.push(lv, this.leverTag);
    this.add.zone(lx, ly - 20, 96, 90).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.flipLever());
    const mid = (this.refStart + REF.end) / 2;
    this.refLock = this.add.text(mid, REF.y - 50, 'REFINERY: UNLOCKS AT LV ' + REF.unlock, { fontFamily: FONT, fontSize: '18px', color: '#ffffff', align: 'center', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setDepth(9);
  }

  setLever(d, instant) {
    const ang = d === 'refine' ? -35 : 35;
    this.tweens.killTweensOf(this.leverArm);
    if (instant) this.leverArm.setAngle(ang); else this.tweens.add({ targets: this.leverArm, angle: ang, duration: 120, ease: 'Back.easeOut' });
    if (this.leverKnob) this.leverKnob.setFillStyle(d === 'refine' ? 0xe8ecff : 0xffd24a);
    this.leverTag.setText(d === 'refine' ? '◀ REFINE' : 'CASH ▶').setColor(d === 'refine' ? '#e8ecff' : '#ffd24a');
  }

  flipLever() {
    if (!this.refOpen) { this.snd('error'); this.toast('Refinery unlocks at LV ' + REF.unlock); return; }
    if (S.upg.sort && S.autoOn) { S.autoOn = false; this.toast('Auto-Sorter OFF: lever is yours'); }
    S.lever = S.lever === 'refine' ? 'cash' : 'refine';
    this.setLever(S.lever); this.snd('click', { rate: S.lever === 'refine' ? 1.3 : 0.9 }); this.tapped();
    this.refreshHUD(); save();
  }

  strike(st, manual) {
    if (st.busy) return;
    st.busy = true; st.timer = 0;
    if (manual) this.orderEvent('strike');
    const f = strikeAnim();
    this.tweens.add({ targets: st.c, y: st.slamY, duration: (manual ? 60 : 90) * f, ease: 'Quad.easeIn', onComplete: () => {
      this.impact(st);
      this.tweens.add({ targets: st.c, y: st.rest, duration: 220 * f, ease: 'Quad.easeOut', onComplete: () => { st.busy = false; } });
    } });
  }

  impact(st) {
    const b = this.belts[st.belt], K = KIND[st.kind]; let hit = 0;
    for (const it of this.items) {
      if (it.mode !== 'belt' || it.belt !== st.belt || Math.abs(it.x - st.x) > 46) continue;
      if (this.applyStrike(st, it)) hit++;
    }
    if (st.kind !== 'gem') this.cameras.main.shake(hit ? 90 : 50, hit ? 0.006 : 0.002);
    this.burst(st.x, b.y - 10, K.fx, hit ? 14 : 4);
    if (hit) { this.snd(K.sfx); this.floatText(st.x, b.y - 70, K.txt, K.col, 22); }
    else this.snd('miss');
  }

  // What one strike does to one piece under the machine; true if it changed it.
  applyStrike(st, it) {
    let hit = 0;
    {
      if (st.kind === 'hammer' && it.state === 'liquid') { it.mult *= 2; this.setItemState(it, 'slab'); hit++; }
      else if (st.kind === 'fold' && it.state === 'slab' && !it.folded) { it.folded = true; it.mult *= 1.5; it.setTint(0xffd070); hit++; }
      else if (st.kind === 'press' && it.state === 'bar') { it.mult *= 3; this.setItemState(it, 'ingot'); hit++; }
      else if (st.kind === 'press' && it.state === 'lump') { it.mult *= 2; this.setItemState(it, 'slug'); hit++; }
      else if (st.kind === 'polish' && it.state === 'ingot' && !it.scrap && !it.polished) { it.polished = true; it.mult *= 1.5; it.setTint(0xfffbe8); hit++; }
      else if (st.kind === 'plate' && it.polished && !it.plated) { it.plated = true; it.mult *= 2; it.setTint(0xffe24a); hit++; }
      else if (st.kind === 'engrave' && (it.state === 'ingot' || it.state === 'slug') && !it.engraved) { it.engraved = true; it.mult *= 1.5; it.setTint(it.state === 'ingot' ? 0xfff2b0 : 0xd0a070); hit++; }
      else if (st.kind === 'gem' && !it.gem && (it.state === 'bar' || it.state === 'lump')) {
        it.gem = true; it.mult *= 2;
        it.gemSprite = this.add.image(it.x, it.y, 'gem').setScale(texScale('gem')).setTint(Phaser.Utils.Array.GetRandom([0x3ef0ff, 0xff5ad8, 0x7dff8a])).setDepth(5.5);
        hit++;
      }
    }
    return hit > 0;
  }

  quenchQuiet(it) {
    if (it.state === 'liquid') this.setItemState(it, 'lump');
    else if (it.state === 'slab') { it.mult *= 1.5; this.setItemState(it, 'bar'); }
  }

  quench(it) {
    if (it.state === 'liquid') this.setItemState(it, 'lump');
    else if (it.state === 'slab') { it.mult *= 1.5; this.setItemState(it, 'bar'); this.floatText(it.x, L.belts[1].y - 50, 'TEMPERED ×1.5', '#9fd0ff', 18); }
    const e = this.add.particles(it.x, L.belts[1].y - 20, 'spark', {
      speed: { min: 30, max: 90 }, angle: { min: 250, max: 290 }, lifespan: 700, gravityY: -80,
      scale: { start: FROM_FILE.has('spark') ? 5 : 2, end: 0 }, alpha: { start: 0.6, end: 0 }, tint: 0xdde6ee, emitting: false
    }).setDepth(9);
    e.explode(10); this.time.delayedCall(900, () => e.destroy());
    this.snd('quench');
  }

  tapItem(it) {
    this.tapped();
    if (it.taps >= 3) { this.burst(it.x, it.y, 0x888888, 3); return; }
    it.taps++; it.mult *= 1.25; this.orderEvent('glow');
    this.burst(it.x, it.y, 0xfff0c0, 6);
    this.floatText(it.x, it.y - 30, it.taps === 3 ? 'MAX!' : '+25%', '#fff0c0', 18);
    this.tweens.add({ targets: it, scaleX: { from: it.baseScale, to: it.baseScale * 1.35 }, scaleY: { from: it.baseScale, to: it.baseScale * 0.7 }, duration: 60, yoyo: true });
    this.snd('tap', { rate: 1 + it.taps * 0.15 });
  }

  removeItem(it) {
    const i = this.items.indexOf(it); if (i >= 0) this.items.splice(i, 1);
    this.tweens.killTweensOf(it);
    if (it.gemSprite) it.gemSprite.destroy();
    it.destroy();
  }

  cashOut(it) {
    if (!it.active) return;
    const perfect = it.state === 'ingot', gem = it.gem, B = it.belt > L.belts.length - 1 ? REFBIN : BIN;
    this.combo = perfect ? this.combo + 1 : 0;
    if (perfect) S.stats.ingots++;
    if (gem) S.stats.gems++;
    S.stats.bestCombo = Math.max(S.stats.bestCombo, this.combo);
    const cm = 1 + 0.1 * Math.min(this.combo, MAXCOMBO);
    const v = baseValue() * it.mult * cm * (boosted() ? 2 : 1);
    this.removeItem(it);
    this.floatText(B === BIN ? B.x - 30 : B.x + 40, B.y - 50, '+$' + fmt(v), it.plated ? '#fff6c8' : gem ? '#9ff6ff' : perfect ? '#ffd24a' : '#d8d8d8', it.plated ? 32 : perfect ? 30 : 24);
    this.burst(B.x, B.y - 30, it.plated ? 0xfff0a8 : gem ? 0x3ef0ff : 0xffd24a, it.plated ? 16 : perfect ? 12 : 5);
    this.tweens.add({ targets: B === BIN ? this.binC : this.refBinC, scaleY: { from: 1, to: 0.9 }, duration: 60, yoyo: true });
    this.snd('coin',
      { rate: perfect ? 1 + Math.min(this.combo, MAXCOMBO) * 0.03 : 0.8, volume: perfect ? 0.6 : 0.4 });
    this.updateCombo(cm);
    this.addCash(v);
    (this.shipLog = this.shipLog || []).push(it.state === 'ingot'); if (this.shipLog.length > 20) this.shipLog.shift();
    this.orderEvent('ship', it);
    this.orderEvent('earn', null, v);
  }

  updateCombo(cm) {
    if (this.combo > 1) {
      this.comboText.setText('PERFECT ×' + this.combo + '\ncash ×' + cm.toFixed(1));
      this.comboText.setScale(1.25);
      this.tweens.add({ targets: this.comboText, scale: 1, duration: 150 });
    } else this.comboText.setText('');
  }

  addCash(v, sale = true) {
    S.cash += v; S.levelEarned += v; S.runEarned += v;
    this.recent.push([this.time.now, v]);
    if (sale) { const a = this.sales = this.sales || [], now = this.gameT || 0; a.push([now, v]); while (a.length && now - a[0][0] > 20) a.shift(); }
    if (S.level < MAX_LV && S.levelEarned >= levelGoal()) this.levelUp();
    this.refreshHUD();
  }

  // ---------- orders ----------
  // Sales per second over the last 20 s of game time (piece cash only), used to size 'earn' orders.
  salesRate() { const a = this.sales || [], now = this.gameT || 0; const w = Math.min(20, Math.max(5, now)); return a.filter(r => now - r[0] < w).reduce((x, r) => x + r[1], 0) / w; }

  // Share of gold ingots among the last 20 shipped pieces (streak orders are only offered when a streak is realistic).
  ingotShare() { const a = this.shipLog || []; return a.length < 10 ? 0 : a.filter(Boolean).length / a.length; }

  hasMachine(k) { return this.stations.some(st => st.kind === k && !st.locked); }

  newOrder() {
    const lv = S.level, last = S.order && S.order.type;
    const pool = [];
    for (const [k, t] of Object.entries(ORDERS)) if (k !== last && (!t.ok || t.ok(this))) for (let i = 0; i < t.w; i++) pool.push(k);
    const num = S.stats.orders + 1, big = num % 5 === 0;
    const type = num === 1 ? 'any' : Phaser.Utils.Array.GetRandom(pool), T = ORDERS[type];   // first ever order: the easy one
    // 'earn' is sized from what the forge makes right now (about 1-2 minutes of sales), so it is always reachable.
    let need = type === 'earn' ? Math.min(levelGoal() * 0.25, this.salesRate() > 0 ? this.salesRate() * 60 : levelGoal() * 0.05) : T.need(lv);
    if (type !== 'combo') need = need * Phaser.Math.FloatBetween(0.8, 1.25) * (big ? 2 : 1);
    need = type === 'earn' ? Math.ceil(need) : Math.max(2, Math.round(need));
    const reward = Math.ceil(levelGoal() * BAL.orderReward * (T.mult || 1) * (big ? 3 : 1));
    S.order = { type, need, have: 0, reward, big, num };
    this.refreshOrder();
  }

  // ev: 'ship' (a piece landed in a bin), 'earn' (cash from it), 'glow' (tapped metal), 'strike' (hand-struck machine).
  orderEvent(ev, it, v) {
    const o = S.order; if (!o || !ORDERS[o.type]) return;
    const ship = ev === 'ship';
    switch (o.type) {
      case 'any':     if (ship) o.have++; break;
      case 'ingot':   if (ship && it.state === 'ingot') o.have++; break;
      case 'gem':     if (ship && it.gem) o.have++; break;
      case 'fold':    if (ship && it.folded) o.have++; break;
      case 'engrave': if (ship && it.engraved) o.have++; break;
      case 'refine':  if (ship && it.polished) o.have++; break;
      case 'plated':  if (ship && it.plated) o.have++; break;
      case 'combo':   if (ship) o.have = Math.max(o.have, this.combo); break;
      case 'glow':    if (ev === 'glow') o.have++; break;
      case 'strike':  if (ev === 'strike') o.have++; break;
      case 'earn':    if (ev === 'earn') o.have += v; break;
    }
    if (o.have >= o.need) {
      const r = o.reward;
      S.stats.orders++;
      S.order = null;
      this.addCash(r, false);
      this.bigText((o.big ? 'BIG ORDER DONE!' : 'ORDER COMPLETE!') + '\n+$' + fmt(r), '#7dff8a');
      this.snd('order');
      this.burst(this.orderCard.x, this.orderCard.y, 0x7dff8a, o.big ? 36 : 20);
      this.newOrder(); save();
    }
    this.refreshOrder();
  }

  refreshOrder() {
    const o = S.order; if (!this.orderDesc) return;
    if (!o || !ORDERS[o.type]) { this.newOrder(); return; }
    const f = n => o.type === 'earn' ? '$' + fmt(n) : n;
    this.orderTitle.setText((o.big ? 'BIG ORDER #' : 'ORDER #') + (o.num || S.stats.orders + 1)).setColor(o.big ? '#ff9a3a' : '#ffd24a');
    this.orderDesc.setText(ORDERS[o.type].desc(o.need) + '  (' + f(Math.min(o.have, o.need)) + '/' + f(o.need) + ')');
    this.setFill(this.orderBar, Math.min(1, o.have / o.need));
    this.orderReward.setText('Reward $' + fmt(o.reward));
  }

  showOrderHint() {
    const o = S.order; if (!o || !ORDERS[o.type]) return;
    this.snd('click');
    this.modal('ORDER TIP', ORDERS[o.type].desc(o.need) + '\n\n' + ORDERS[o.type].hint + '\n\nEvery finished order gives a new one. Every 5th is a BIG ORDER: double size, triple reward.\nNot your thing? Tap NEW ORDER to swap it.', [{ label: 'GOT IT' }, { label: 'NEW ORDER', color: 0x8a5a2a, cb: () => { this.newOrder(); this.toast('New order!'); save(); } }], null, { size: 22 });
  }

  // ---------- progression ----------
  levelUp() {
    S.level++; S.levelEarned = 0;
    this.cameras.main.flash(300, 255, 200, 80);
    this.snd('levelup');
    if (S.level >= MAX_LV) {
      this.bigText(L.name + '\nMASTERED!', '#ffd24a');
      if (S.mastered <= S.forge) {
        S.mastered = S.forge + 1;
        const next = FORGES[S.forge + 1];
        this.modal('FORGE MASTERED!', L.short + ' is maxed out.\nMastery bonus: +25% value in every forge, forever.' +
          (next ? '\n\nNEW FORGE unlocked: ' + next.short + '!' : '\n\nEvery forge mastered. Keep reforging for stars!'),
          next ? [{ label: 'LATER', color: 0x5a4a3a }, { label: 'GO THERE', color: 0x8a4a1a, cb: () => this.tryNextForge() }] : [{ label: 'LEGEND' }]);
      }
    } else this.bigText('FORGE LEVEL ' + S.level + '!\nMetal worth ×1.5', '#ffd24a');
    this.applyLocks();
    platformMsg('level_completed');
    if (S.level >= 3) interstitial('level_completed');
    if (S.level === REFORGE_LV && S.stats.reforges === 0 && S.forge === 0) {
      this.modal('REFORGE UNLOCKED', 'Reset this forge to earn Forge Stars.\nEvery star = +10% value, forever.', [{ label: 'GOT IT' }]);
    }
    save();
  }

  tryReforge() {
    const gain = starsOnReforge();
    if (S.level < REFORGE_LV || gain < 1) {
      this.modal('REFORGE', 'Reach forge level ' + REFORGE_LV + ' to reforge.\nYou reset cash, level and upgrades\nbut earn Forge Stars: +10% value each.', [{ label: 'OK' }]);
      return;
    }
    this.modal('REFORGE?', 'Reset cash, level and upgrades\nin ' + L.short + '.\nGain ' + gain + ' Forge Star' + (gain > 1 ? 's' : '') + ' (+' + gain * 10 + '% value forever).',
      [{ label: 'NOT YET', color: 0x5a4a3a }, { label: 'REFORGE', color: 0x1f7a8a, cb: () => this.reforge(gain) }]);
  }

  resetRun() {
    S.cash = 0; S.level = 1; S.levelEarned = 0; S.runEarned = 0; S.upg = freshUpg(); S.order = null;
  }

  reforge(gain) {
    S.stars += gain; S.stats.reforges++;
    this.resetRun();
    this.items.slice().forEach(it => this.removeItem(it));
    this.combo = 0; this.updateCombo(1); this.fill = 0;
    this.applyLocks(); this.prefillLine(); this.newOrder();
    this.cameras.main.flash(500, 120, 240, 255);
    this.bigText('REFORGED!\n' + S.stars + ' STARS  (+' + S.stars * 10 + '%)', '#9ff6ff');
    this.snd('reforge');
    this.refreshHUD(); save();
    interstitial('reforge');
  }

  tryNextForge() {
    const next = FORGES[S.forge + 1];
    if (!next) { this.modal('ALL FORGES', 'You\'ve reached the final forge.\nMore forges coming soon!', [{ label: 'OK' }]); return; }
    if (!canNextForge()) {
      this.modal('NEW FORGE', 'Master ' + L.short + ' (reach LV ' + MAX_LV + ')\nto unlock ' + next.short + '.', [{ label: 'OK' }]);
      return;
    }
    this.modal('MOVE TO\n' + next.name + '?', 'New layout. Metal worth ×' + next.mult + '.\n' + next.intro + '\n\nKeeps stars, trophies & mastery.\nResets cash, level & upgrades.',
      [{ label: 'STAY', color: 0x5a4a3a }, { label: 'MOVE', color: 0x8a4a1a, cb: () => {
        S.forge++; this.resetRun(); save();
        interstitial('forge_moved');
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.time.delayedCall(420, () => this.scene.restart());
      } }]);
  }

  // ---------- boost / rewarded ad ----------
  tryBoost() {
    if (boosted()) return;
    if (Date.now() < S.boostReady) { this.snd('error'); return; }
    this.showRewarded('cash_boost', () => {
      S.boostEnd = Date.now() + 60000; S.boostReady = S.boostEnd + 120000;
      this.bigText('2× CASH FOR 60s!', '#ff7ae0'); save(); this.tick();
    });
  }

  // Rewarded ad through the Bridge. The reward is given only on the 'rewarded' state (see platformHooks).
  showRewarded(placement, onReward) {
    if (!ADS.rewarded() || PLAT.pendingReward) { this.snd('error'); return; }
    PLAT.pendingReward = onReward;
    try { BR.advertisement.showRewarded(placement); } catch (e) { PLAT.pendingReward = null; }
  }

  // ---------- return hooks ----------
  offlineEarnings() {
    const away = (Date.now() - (S.last || Date.now())) / 1000;
    if (away < 60 || !(S.rate > 0)) return;
    const earn = S.rate * Math.min(away, 7200) * 0.25;
    this.modal('WELCOME BACK', 'Your forge kept working for ' + mmss(Math.min(away, 7200)) + '\nand made $' + fmt(earn),
      [{ label: 'COLLECT', cb: () => { this.addCash(earn, false); interstitial('welcome_back'); } }]
        .concat(ADS.rewarded() ? [{ label: '2× CASH', icon: 'ad', color: 0x9a3aaa, cb: () => this.showRewarded('offline_double', () => this.addCash(earn * 2, false)) }] : []));
  }

  dailyReward() {
    const today = dayStr(Date.now());
    if (S.lastDay === today) return;
    S.streak = S.lastDay === dayStr(Date.now() - 86400000) ? S.streak + 1 : 1;
    S.lastDay = today;
    const day = ((S.streak - 1) % 7) + 1;
    const cash = Math.max(30 * L.mult, S.rate * 90) * day;
    const star = day === 7;
    this.modal('DAILY REWARD', 'Day ' + day + ' of 7 · streak ' + S.streak + '\n+$' + fmt(cash) + (star ? '  +1 Forge Star!' : '') + '\n\n\nCome back tomorrow for more!',
      [{ label: 'CLAIM', cb: () => { this.addCash(cash, false); if (star) { S.stars++; this.refreshHUD(); } save(); } }],
      c => {
        for (let i = 1; i <= 7; i++) {
          const x = W / 2 + (i - 4) * 70, y = 656;
          const col = i < day ? 0x6ad05a : i === day ? 0xffd24a : i === 7 ? 0x3ef0ff : 0x7a6a5a;
          c.add(this.textures.exists('day') && FROM_FILE.has('day') ? this.add.image(x, y, 'day').setScale(3).setTint(col)
            : this.add.circle(x, y, 26, i < day ? 0x4a8a3a : i === day ? 0xffd24a : 0x3a2a1a).setStrokeStyle(3, i === 7 ? 0x3ef0ff : 0x6a4a2a));
          c.add(i === 7 ? this.add.image(x, y, 'star').setScale(texScale('star') * 1.5)
                        : this.add.text(x, y, String(i), { fontFamily: FONT, fontSize: '20px', color: i === day ? '#2a1200' : '#ffffff' }).setOrigin(0.5));
        }
      });
    save();
  }

  // ---------- trophies ----------
  checkAch() {
    for (const [id, name, , test] of ACH) {
      if (S.ach.includes(id) || !test(S.stats)) continue;
      S.ach.push(id);
      this.toast('TROPHY: ' + name + '  +2%');
      save();
    }
  }

  toast(msg) {
    if (this.toasting) { this.toastQ.push(msg); return; }
    this.toasting = true;
    const c = this.add.container(W / 2, 330).setDepth(60).setAlpha(0);
    const t = this.add.text(0, 0, msg, { fontFamily: FONT, fontSize: '20px', color: '#2a1200' }).setOrigin(0.5);
    c.add([FROM_FILE.has('toast') ? this.nine(0, 0, t.width + 40, 52, 'toast', 0xffffff, 5) : this.add.rectangle(0, 0, t.width + 40, 52, 0xffd24a).setStrokeStyle(3, 0xffffff), t]);
    this.snd('order', { rate: 1.25 });
    this.tweens.add({ targets: c, alpha: 1, y: 300, duration: 200 });
    this.tweens.add({ targets: c, alpha: 0, delay: 2000, duration: 300, onComplete: () => {
      c.destroy(); this.toasting = false; const n = this.toastQ.shift(); if (n) this.toast(n);
    } });
  }

  showTrophies() {
    this.modal('TROPHIES ' + S.ach.length + '/' + ACH.length, '', [{ label: 'CLOSE' }], c => {
      c.add(this.add.text(W / 2, 300, 'Each trophy: +2% value forever\nForges mastered: ' + S.mastered + '/' + FORGES.length + '  ·  Stars: ' + S.stars + '\nTotal bonus: ×' + bonusMult().toFixed(2),
        { fontFamily: FONT, fontStyle: 'bold', fontSize: '20px', color: '#f0e0c8', align: 'center', lineSpacing: 4 }).setOrigin(0.5));
      ACH.forEach(([id, name, desc], i) => {
        const y = 392 + i * 44, got = S.ach.includes(id);
        c.add(this.add.image(92, y, got ? 'trophy' : 'slot').setScale(texScale('trophy')).setTint(got ? 0xffd24a : 0x6a5a4a));
        c.add(this.add.text(122, y, name + ' — ' + desc, { fontFamily: FONT, fontStyle: 'bold', fontSize: '19px', color: got ? '#f0e0c8' : '#8a7a6a' }).setOrigin(0, 0.5));
      });
    }, { tall: true });
  }

  // ---------- UI ----------
  buy(u, c) {
    if (isMaxed(u)) { this.snd('error'); return; }
    const cost = upgCost(u);
    // Card wiggles always start from the card's home spot, so fast taps can't walk it out of place.
    if (c.homeX == null) c.homeX = c.x;
    this.tweens.killTweensOf(c); c.setPosition(c.homeX, c.y).setScale(1);
    if (S.cash < cost) { this.tweens.add({ targets: c, x: { from: c.homeX, to: c.homeX + 6 }, duration: 40, yoyo: true, repeat: 2 }); this.snd('error'); return; }
    S.cash -= cost; S.upg[u.id]++; S.stats.upgrades++;
    this.tweens.add({ targets: c, scale: { from: 1, to: 1.08 }, duration: 70, yoyo: true });
    this.burst(c.x, c.y - 40, 0x7dff8a, 10);
    this.snd('click', { rate: 1.2 });
    this.refreshHUD(); save();
  }

  // Until the first upgrade is bought, the cheapest card you can afford pulses with a green frame.
  buildBuyNudge() {
    if (S.stats.upgrades > 0) return;
    this.nudge = this.add.rectangle(0, 0, 176, 156).setStrokeStyle(5, 0x7dff8a).setFillStyle(0x7dff8a, 0.12).setDepth(12).setVisible(false);
    this.nudgeTag = this.add.text(0, 0, 'BUY!', { fontFamily: FONT, fontSize: '22px', color: '#7dff8a', stroke: '#0a1a0a', strokeThickness: 5 }).setOrigin(0.5).setDepth(13).setVisible(false);
    this.tweens.add({ targets: [this.nudge, this.nudgeTag], alpha: 0.35, duration: 450, yoyo: true, repeat: -1 });
  }

  updateBuyNudge() {
    if (!this.nudge) return;
    if (S.stats.upgrades > 0) { this.nudge.destroy(); this.nudgeTag.destroy(); this.nudge = null; return; }
    const ok = this.btns.filter(b => !isMaxed(b.u) && S.cash >= upgCost(b.u)).sort((a, z) => upgCost(a.u) - upgCost(z.u))[0];
    this.nudge.setVisible(!!ok); this.nudgeTag.setVisible(!!ok);
    if (ok) { this.nudge.setPosition(ok.c.x, ok.c.y); this.nudgeTag.setPosition(ok.c.x + 58, ok.c.y - 62); }
  }

  refreshHUD() {
    const maxed = S.level >= MAX_LV;
    this.cashText.setText('$' + fmt(S.cash));
    this.updateBuyNudge();
    this.lvlText.setText(L.name + '  ·  LV ' + S.level + (maxed ? '  ·  MASTERED' : '  ·  goal $' + fmt(levelGoal())));
    this.setFill(this.goalBar, maxed ? 1 : Math.min(1, S.levelEarned / levelGoal()));
    this.starText.setText(S.stars > 0 ? S.stars + '  +' + S.stars * 10 + '%' : '');
    this.starIcon.setVisible(S.stars > 0);
    this.trophyBtn.setText(S.ach.length + '/' + ACH.length);
    for (const b of this.btns) {
      const cost = upgCost(b.u), maxed = isMaxed(b.u), ok = !maxed && S.cash >= cost;
      b.lvl.setText('Lv ' + S.upg[b.u.id] + (b.u.max != null && !maxed ? ' / ' + b.u.max : ''));
      b.cost.setText(maxed ? 'MAX' : '$' + fmt(cost)).setColor(maxed ? '#ffd24a' : ok ? '#7dff8a' : '#8a6a5a');
      b.bg.paint(ok ? 0xa0a0a0 : 0x5a5a5a);
    }
    const gain = starsOnReforge(), canRe = S.level >= REFORGE_LV && gain > 0;
    this.reforgeBtn.t.setText(canRe ? 'REFORGE +' + gain + (gain > 1 ? ' STARS' : ' STAR') : 'REFORGE LV ' + REFORGE_LV);
    this.reforgeBtn.c.setAlpha(canRe ? 1 : 0.55);
    const nf = canNextForge(), last = S.forge >= FORGES.length - 1;
    this.forgeBtn.t.setText(nf ? 'NEW FORGE!' : last ? 'FORGE ' + (S.forge + 1) + '/' + FORGES.length : 'NEW FORGE LV ' + MAX_LV);
    this.forgeBtn.c.setAlpha(nf ? 1 : 0.55);
    const sc = sortCost();
    this.sortBtn.t.setText(!S.upg.sort ? 'SORTER $' + fmt(sc) : S.autoOn ? 'AUTO-SORT ON' : 'AUTO-SORT OFF');
    this.sortBtn.c.setAlpha(!S.upg.sort ? (S.cash >= sc ? 1 : 0.55) : S.autoOn ? 1 : 0.7);
    this.sortBtn.bg.paint(S.upg.sort && S.autoOn ? 0x3a8a4a : 0x6a6a7a);
    if (nf && !this.forgePulse) this.forgePulse = this.tweens.add({ targets: this.forgeBtn.c, scale: 1.06, duration: 450, yoyo: true, repeat: -1 });
  }

  tick() {
    const now = this.time.now;
    this.recent = this.recent.filter(r => now - r[0] < 10000);
    S.rate = this.recent.reduce((a, r) => a + r[1], 0) / 10;
    this.rateText.setText(S.rate > 0 ? '$' + fmt(S.rate) + '/s' : '');
    const t = Date.now();
    if (boosted()) {
      const left = (S.boostEnd - t) / 1000;
      this.boostBtn.t.setText('2× ' + mmss(left)); this.boostBtn.c.setAlpha(1);
      this.boostTag.setText('2× CASH ' + Math.ceil(left) + 's');
    } else if (t < S.boostReady) {
      this.boostBtn.t.setText('2× in ' + mmss((S.boostReady - t) / 1000)); this.boostBtn.c.setAlpha(0.55);
      this.boostTag.setText('');
    } else {
      this.boostBtn.t.setText('2× CASH 60s'); this.boostBtn.c.setAlpha(1);
      this.boostTag.setText('');
      if (!this.boostPulse) this.boostPulse = this.tweens.add({ targets: this.boostBtn.c, scale: 1.05, duration: 500, yoyo: true, repeat: -1 });
    }
    if ((boosted() || t < S.boostReady) && this.boostPulse) { this.boostPulse.stop(); this.boostPulse = null; this.boostBtn.c.setScale(1); }
    this.checkAch();
  }

  modal(title, body, buttons, extra, opts) {
    if (this.modalOpen) { this.modalQ.push([title, body, buttons, extra, opts]); return; }
    this.modalOpen = true;
    const tall = opts && opts.tall;
    const py = 640, ph = tall ? 960 : 520;
    const ty = py - ph / 2 + (title.includes('\n') ? 70 : 55), by = py + ph / 2 - 70;
    const c = this.add.container(0, 0).setDepth(100);
    const dim = this.add.rectangle(W / 2, H / 2, W + 2 * PAD, H + 2 * PAD, 0x000000, 0.65).setInteractive();
    const panel = this.nine(W / 2, py, 640, ph, 'panel', 0x6a6058);
    const t = this.add.text(W / 2, ty, title, { fontFamily: FONT, fontSize: '36px', color: '#ffd24a', align: 'center' }).setOrigin(0.5);
    const b = this.add.text(W / 2, (ty + by) / 2 + 10, body, { fontFamily: FONT, fontStyle: 'bold', fontSize: ((opts && opts.size) || 23) + 'px', color: '#f0e0c8', align: 'center', wordWrap: { width: 590 }, lineSpacing: 4 }).setOrigin(0.5);
    c.add([dim, panel, t, b]);
    if (extra) extra(c);
    const close = () => { c.destroy(); this.modalOpen = false; const n = this.modalQ.shift(); if (n) this.modal(...n); };
    buttons.forEach((bt, i) => {
      const bx = W / 2 + (i - (buttons.length - 1) / 2) * 260;
      const box = this.nine(bx, by, 240, 80, 'button', bt.color || 0x4a9a3a);
      const tx = this.add.text(bx + (bt.icon ? 16 : 0), by, bt.label, { fontFamily: FONT, fontSize: '22px', color: '#ffffff', align: 'center', stroke: '#1a0a00', strokeThickness: 3 }).setOrigin(0.5);
      const r = this.add.rectangle(bx, by, 240, 80, 0x000000, 0).setInteractive({ useHandCursor: true })
        .on('pointerdown', () => { this.snd('click'); close(); if (bt.cb) bt.cb(); });
      c.add([box, tx, r]);
      if (bt.icon) c.add(this.add.image(bx - 84, by, bt.icon).setScale(texScale(bt.icon)).setTint(0xffd0f4));
    });
    c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, duration: 150 });
  }

  // ---------- how to play ----------
  // Its own pager (not modal()), so other pop-ups wait until the whole guide is closed.
  // First launch gets the one-page QUICK START; the  ?  button opens the full guide.
  showHelp(page = 0, quick = false) {
    if (this.helpC) return;
    const P = quick ? [
      ['WELCOME, SMITH!', 'Molten metal rides the belts down to the CASH OUT bin. Every piece pays.\n\nTAP A MACHINE to strike as metal passes under it.\n\nTAP METAL on the belts for +25%.\n\nBuy UPGRADES at the bottom and fill the LEVEL GOAL bar.\n\nTap  ?  (top left) any time for the full guide.'],
    ] : [
      ['WELCOME, SMITH!', 'The SMELTER (top left) pours molten metal onto the belts.\n\nMachines shape it as it rides down: HAMMER, QUENCH, STAMP PRESS...\n\nEvery piece that drops into the CASH OUT bin earns money.\n\nFill the LEVEL GOAL bar at the top to level up. Reach LV 8 to master the forge and open a new one.'],
      ['WHAT TO TAP', 'MACHINES: they strike on their own, but tap one to strike right now. Time it as metal passes under it.\n\nMETAL: tap pieces riding the belts for +25% value (up to 3 taps each).\n\nGOLD INGOTS: pieces that got every step. Ship them back to back for a PERFECT streak: more cash per piece.'],
      ['UPGRADES', 'Bottom panel, tap a card to buy:\n\nSMELTER: pours metal faster.\nMACHINES: strike faster, so they keep up with the metal.\nMETAL GRADE: every piece is worth +10%.\nCONVEYOR: belts move faster.\n\nKeep MACHINES up with SMELTER and CONVEYOR, or pieces slip by unfinished.'],
      ['ORDERS & BUTTONS', 'ORDER card (top right): finish it for bonus cash. A new one comes right after, forever. Tap the  i  for a tip.\n\nREFORGE (from LV 5): start the forge over for STARS: +10% cash each, forever.\nNEW FORGE: opens after LV 8.\n\nTrophies and sound are top left. Tap  ?  to see this guide again.'],
      ['THE REFINERY', 'Opens at LV 5, on the belt along the bottom.\n\nFlip the LEVER at the end of the last belt:\nLEFT = REFINE: gold ingots get POLISHED (x1.5) and GOLD PLATED (x2).\nRIGHT = CASH OUT as usual.\n\nOnly gold ingots can be refined: anything else is SCRAPPED. The AUTO-SORTER can flip the lever for you.'],
    ];
    const prevOpen = this.modalOpen; this.modalOpen = true;
    const c = this.helpC = this.add.container(0, 0).setDepth(110);
    const dim = this.add.rectangle(W / 2, H / 2, W + 2 * PAD, H + 2 * PAD, 0x000000, 0.7).setInteractive();
    const panel = this.nine(W / 2, 620, 640, 760, 'panel', 0x6a6058);
    const t = this.add.text(W / 2, 300, '', { fontFamily: FONT, fontSize: '38px', color: '#ffd24a', align: 'center' }).setOrigin(0.5);
    const b = this.add.text(W / 2, 350, '', { fontFamily: FONT, fontStyle: 'bold', fontSize: '24px', color: '#f0e0c8', align: 'center', wordWrap: { width: 570 }, lineSpacing: 6 }).setOrigin(0.5, 0);
    const dots = this.add.text(W / 2, 865, '', { fontFamily: FONT, fontSize: '28px', color: '#ffd24a' }).setOrigin(0.5);
    c.add([dim, panel, t, b, dots]);
    const btn = (x, w, label, color, cb) => {
      const box = this.nine(x, 935, w, 76, 'button', color);
      const tx = this.add.text(x, 935, label, { fontFamily: FONT, fontSize: '24px', color: '#ffffff', stroke: '#1a0a00', strokeThickness: 3 }).setOrigin(0.5);
      const r = this.add.rectangle(x, 935, w, 76, 0x000000, 0).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.snd('click'); cb(); });
      c.add([box, tx, r]); return { box, tx, r };
    };
    const close = () => {
      c.destroy(); this.helpC = null; this.modalOpen = prevOpen;
      if (!S.seenHelp) { S.seenHelp = true; save(); }
      if (!this.modalOpen) { const n = this.modalQ.shift(); if (n) this.modal(...n); }
    };
    const back = btn(160, 180, 'BACK', 0x5a5a62, () => show(page - 1));
    const next = btn(W / 2 + 120, 300, '', 0x4a9a3a, () => (page < P.length - 1 ? show(page + 1) : close()));
    const skip = this.add.text(W - 70, 280, 'X', { fontFamily: FONT, fontSize: '34px', color: '#f0e0c8', stroke: '#1a0a00', strokeThickness: 4 }).setOrigin(0.5);
    const skipHit = this.add.rectangle(W - 70, 280, 70, 70, 0x000000, 0).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.snd('click'); close(); });
    c.add([skip, skipHit]);
    const show = i => {
      page = i;
      t.setText(P[i][0]); b.setText(P[i][1]);
      dots.setText(P.length > 1 ? P.map((_, k) => (k === i ? '●' : '○')).join(' ') : '');
      [back.box, back.tx, back.r].forEach(o => o.setVisible(i > 0));
      next.tx.setText(i < P.length - 1 ? 'NEXT' : "LET'S FORGE!");
      if (P.length === 1) [next.box, next.tx, next.r].forEach(o => o.setX(W / 2));
    };
    show(page);
    c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, duration: 150 });
  }

  tapped() {
    this.taps++; S.stats.taps++;
    if (this.hint && this.taps >= 6) { const h = this.hint; this.hint = null; this.tweens.add({ targets: h, alpha: 0, duration: 400, onComplete: () => h.destroy() }); }
  }

  // ---------- juice ----------
  bigText(str, color) {
    const t = this.add.text(W / 2, 560, str, { fontFamily: FONT, fontSize: '42px', color, align: 'center', stroke: '#1a0a00', strokeThickness: 8 }).setOrigin(0.5).setDepth(50).setScale(0.3);
    this.tweens.add({ targets: t, scale: 1, duration: 300, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, y: 500, delay: 1500, duration: 500, onComplete: () => t.destroy() });
  }

  burst(x, y, color, n, up) {
    const e = this.add.particles(x, y, 'spark', {
      speed: { min: 80, max: 260 }, angle: up ? { min: 240, max: 300 } : { min: 200, max: 340 },
      lifespan: 420, gravityY: 600, scale: { start: FROM_FILE.has('spark') ? 3 : 1.2, end: 0 }, tint: color, emitting: false
    }).setDepth(9);
    e.explode(n); this.time.delayedCall(700, () => e.destroy());
  }

  floatText(x, y, str, color, size) {
    const t = this.add.text(x, y, str, { fontFamily: FONT, fontSize: size + 'px', color, stroke: '#1a0a00', strokeThickness: 5 }).setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 800, ease: 'Quad.easeOut', onComplete: () => t.destroy() });
  }
}

let loaded = false;

// Platform events: audio allowed, pause (e.g. during ads or when the tab is hidden), rewarded ad results.
function platformHooks(game) {
  if (!BR) return;
  const E = BR.EVENT_NAME || {};
  const scene = () => game.scene.getScene('forge');
  const refresh = () => { const sc = scene(); if (sc && sc.muteIcon) sc.applyAudio(); };
  try { PLAT.audio = BR.platform.isAudioEnabled !== false; } catch (e) {}
  try {
    BR.platform.on(E.AUDIO_STATE_CHANGED || 'audio_state_changed', on => { PLAT.audio = !!on; refresh(); });
    BR.platform.on(E.PAUSE_STATE_CHANGED || 'pause_state_changed', paused => {
      PLAT.paused = !!paused; refresh();
      if (paused) { save(); game.scene.pause('forge'); } else game.scene.resume('forge');
    });
  } catch (e) {}
  try {
    BR.advertisement.on(E.REWARDED_STATE_CHANGED || 'rewarded_state_changed', state => {
      if (state === 'rewarded' && PLAT.pendingReward) { const f = PLAT.pendingReward; PLAT.pendingReward = null; f(); }
      if (state === 'closed' || state === 'failed') PLAT.pendingReward = null;
    });
  } catch (e) {}
}

let started = false;
const start = () => { if (started) return; started = true;
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', width: W, height: H, backgroundColor: '#1a1210',
    pixelArt: true,
    scale: { mode: Phaser.Scale.EXPAND, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [Forge],
  });
  platformHooks(game);
  // Test/capture tools only: the game handle exists only when the page is opened with ?debug.
  if (/[?&]debug\b/.test(location.search)) { window.__fdGame = game; window.__fdState = () => S; }
};
// Before the game starts: read the save from Bridge storage and wait for the (local) font.
const fontsReady = () => { try { return Promise.all([document.fonts.load('700 20px "Pixelify Sans"'), document.fonts.load('400 20px "Pixelify Sans"')]); } catch (e) { return Promise.resolve(); } };
if (window.FD_PROGRESS) FD_PROGRESS(28);
Promise.all([readSave(), Promise.race([fontsReady().catch(() => {}), new Promise(r => setTimeout(r, 2500))])]).then(start, start);
}
