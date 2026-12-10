# Forge Drop

Portrait idle/clicker game for mobile and web. Molten metal pours from a smelter onto zig-zag conveyors, passes machines that raise its value, and drops into a cash-out bin. Inspired by Coin Bounce (drop → bounce → upgrade loop), reskinned as a forge. Solo indie project; first release on web portals (Playgama, then CrazyGames), Steam later.

## Tech

- **Phaser 3.80.1** loaded from cdnjs. No build step, no bundler yet.
- Everything is in `index.html` (~860 lines): one scene class `Forge`.
- Run locally with any static server from this folder, e.g. `python -m http.server 8080` or `npx serve .`, then open on a phone over LAN to test touch.
- Canvas is 720×1280, `Phaser.Scale.FIT`. Font: Pixelify Sans from Google Fonts; the game waits for it before starting.
- Real assets load from `assets/` (list in `ASSETS`, see `assets/README.md`); anything missing falls back to generated textures (`makeTextures()`) or the `beep()` synth. Belt items (`blob`, `slab`, `ingot`) are the developer's own drawings (brightened copies; `*_original.png` untouched). `pixelArt: true` is on.

## How the game works

Item pipeline (value multipliers stack on `item.mult`):

| Step | Machine | Effect |
| --- | --- | --- |
| Pour | Smelter (tap to fill faster) | spawns `liquid` |
| Belt 1 | Hammer (timer, tap to slam) | `liquid` → `slab` ×2 |
| Belt 1 | Fold hammer (forges 2–3) | `slab` folded ×1.5 |
| Belt 2 | Quench tank (passive) | `slab` → `bar` ×1.5, `liquid` → `lump` ×1 |
| Belt 2 | Gem setter (unlocks LV 3) | `bar`/`lump` + gem ×2 |
| Belt 3 | Stamp press | `bar` → `ingot` ×3, `lump` → `slug` ×2 |
| Belt 3 | Engraver (forge 3, LV 4) | `ingot`/`slug` ×1.5 |
| Any | Tap the item | ×1.25, max 3 taps |
| Bin | Cash out | × base value × perfect combo (+10% per gold ingot in a row, max ×3) × 2× boost |

Progression and retention:
- Upgrades: Smelter (max Lv 12), Machines (max 14), Conveyor (max 21): cost ×1.35 per level; at max they show MAX. Metal Grade: +10% worth per level (compounding), cost ×1.22, no cap. All scaled by forge multiplier.
- Forge level goal: goalBase × goalGrowth^(level−1) × forge mult, per forge: Iron Works 500 × 5.3, Copper Canyon 1500 × 6.0, Starmetal 2500 × 6.6. Metal worth ×1.5 per level. All balance knobs are in `BAL` near the top of index.html.
- Forge Stars on reforge: floor(sqrt(runEarned / (100000 × forge mult × goalBase/500))) → about 12 / 17 / 22 stars when reforging at mastery.
- Orders pay 15% of the current level goal (`BAL.orderReward`); piece counts grow with level so a fast smelter can't farm them.
- Balance targets (bot play-tests, cheapest-upgrade buyer; casual = catches ~half the strikes):

  | Forge | Casual, straight in | Casual, reforged first | Idle, straight in |
  | --- | --- | --- | --- |
  | Iron Works (fresh save) | ~18 min | n/a | ~31 min |
  | Copper Canyon (1 mastered, 0 stars) | 28–31 min | ~13 min (13 stars) | not run |
  | Starmetal (2 mastered, 0 stars) | ~40 min | ~10 min (30 stars) | ~67 min |

  Known: the last level of Copper/Starmetal has 2–3 min stretches with nothing to buy (more for idle). A superhuman bot (every strike perfect, every piece tapped 3×) masters Iron Works in ~3 min. Max level 8 = forge mastered (+25% value everywhere, unlocks next forge).
- 3 forges in `FORGES` (Iron Works ×1, Copper Canyon ×12, Starmetal Foundry ×150), each with its own belts, quench position, machine list, palette.
- Reforge from LV 5: reset run for Forge Stars (+10% each). Stars = floor(sqrt(runEarned / (2000 × forge mult))).
- Orders card (ship N pieces / ingots / gems, or hit a streak), daily reward 7-day streak (day 7 = star), offline earnings (25% rate, 2 h cap) with 2× ad option, 2× cash boost (60 s, 2 min cooldown), 14 trophies at +2% each.
- Save: `localStorage` key `forgedrop_v1`, object `S`. Keep old saves loading when adding fields (merge defaults in `load()`).

## Where things are in index.html

- `ASSETS`: image/audio paths under `assets/` (see `assets/README.md`). `preload()` tries each; `FROM_FILE` holds the ones that loaded. `makeTextures()` only generates what's missing, `texScale(key)` gives ×3 for file art, and `this.snd(key, fallback)` plays a file or runs the `beep()` fallback.
- Top constants: `MAX_LV`, `REFORGE_LV`, `FORGES` (layouts), `KIND` (machine look/sound/speed), `UPG`, `ACH`.
- Tuning functions: `pourInterval`, `cycleFor`, `baseValue`, `beltSpeed`, `upgCost`, `levelGoal`, `starsOnReforge`.
- Scene: `create` → build functions (`buildSmelter`, `buildStation`, `buildQuench`, `buildBin`, `buildHUD`, `buildOrderCard`, `buildActionButtons`, `buildPanel`); `update` moves items; `impact` applies machine effects; `cashOut`, orders, `levelUp`, `reforge`, `tryNextForge`, `showRewarded` (ad stub), `dailyReward`, `offlineEarnings`, `checkAch`, `modal`, juice helpers.
- Layout rules that keep machines from overlapping: belts at y 410 / 670 / 930; HUD above y 130; order card top-right (455–705, 136–240); bottom action buttons y 1018; upgrade panel y 1064+. Station gantry heights: belt 1 ≤ 212, belt 2 ≤ 150, belt 3 ≤ 180, and labels must clear the quench tank.

## Next tasks (in priority order)

1. **Swap in real assets.** Load them in a `preload()` from `assets/` and replace generated textures/shapes and `beep()` calls. Keep code tinting: belt items are drawn light gray so one sprite per shape is tinted per metal state (`ITEM_LOOK`). Use `pixelArt: true` in the game config. See `CREDITS.md` for every chosen asset and its license.
2. **Split into files** (scene, data/config, save, ui) once assets are in; a small Vite setup is fine.
3. **Playgama Bridge SDK**: real rewarded ads in `showRewarded` (currently a placeholder modal; event names in the stub are unverified), platform storage for saves, `gameReady` signal, pause audio on ad. Check the SDK docs before wiring.
4. Balance pass: done for all three forges (see targets above). Open: long final levels in later forges; whether to reward reforging before moving forge.
5. First-time tutorial (3 steps: tap hammer, tap metal, buy upgrade).
6. Settings: mute music/sfx, reset save.

## Conventions

- GitHub repo name: `Forge-Drop` (one repo per game, named after the game).
- Only use human-made assets with licenses that allow commercial use; record each in `CREDITS.md`.
- Art the developer draws (ibisPaint): native size = in-game size ÷ 3, anti-aliasing off, transparent PNG.
- Test on a real phone in portrait after every visual change.
