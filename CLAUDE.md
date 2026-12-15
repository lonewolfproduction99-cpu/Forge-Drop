# Forge Drop

Portrait idle/clicker game for mobile and web. Molten metal pours from a smelter onto zig-zag conveyors, passes machines that raise its value, and drops into a cash-out bin. Inspired by Coin Bounce (drop → bounce → upgrade loop), reskinned as a forge. Solo indie project; first release on web portals (Playgama, then CrazyGames), Steam later.

## Tech

- **Phaser 3.80.1**, bundled in `lib/phaser.min.js` (no CDN: Playgama rule 1.2.5). No build step, no bundler yet.
- `index.html` is a small boot page: it loads `lib/playgama-bridge.js` first, runs `bridge.initialize()`, then loads Phaser and `js/game.js` (one scene class `Forge`, ~1050 lines).
- `playgama-bridge-config.json` (next to index.html) lists the ad placements: interstitial `level_completed`, `reforge`, `forge_moved`, `welcome_back`; rewarded `cash_boost`, `offline_double`.
- Run locally with any static server from this folder, e.g. `python -m http.server 8080` or `npx serve .`, then open on a phone over LAN to test touch.
- Play area is 720×1280, `Phaser.Scale.EXPAND`: the canvas fills any window and the camera keeps the play area centred (`centre()` in create, re-run on scale `resize`, sized from `scale.baseSize`). Backgrounds, the panel strip and modal dims extend `PAD` (2880) past the play area, so nothing important may sit outside 0..720 × 0..1280, and anything parked off-screen there would now show. Font: Pixelify Sans, bundled in `fonts/` (`@font-face` in index.html); the game waits for it before starting.
- Real assets load from `assets/` (list in `ASSETS`, see `assets/README.md`); missing images fall back to generated textures (`makeTextures()`); there is no synth any more, a missing sound is silent.
- UI boxes are 9-slices drawn by `this.nine(x, y, w, h, key, tint)` (9 images, works on Canvas and WebGL; `.paint(color)` re-tints). Invisible rectangles on top take the taps. Belt items (`blob`, `slab`, `ingot`) and the smelter (`smelter`, `smelter_fill`: the fill's top rows ride on the metal level, cropped at the window bottom) are the developer's own drawings (brightened copies; `*_original.png` untouched). `pixelArt: true` is on.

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
- Orders pay 15% of the current level goal (`BAL.orderReward`, times the type's `mult`); piece counts grow with level so a fast smelter can't farm them. 'Earn' orders are sized from the live sales rate (~60 s, order/offline/daily cash excluded), streak orders (x3) only appear when ≥50% of the last 20 pieces were gold ingots.
- Balance targets (bot play-tests, cheapest-upgrade buyer; casual = catches ~half the strikes):

  | Forge | Casual, straight in | Casual, reforged first | Idle, straight in |
  | --- | --- | --- | --- |
  | Iron Works (fresh save) | ~18 min | n/a | ~31 min |
  | Copper Canyon (1 mastered, 0 stars) | 28–31 min | ~13 min (13 stars) | not run |
  | Starmetal (2 mastered, 0 stars) | ~40 min | ~10 min (30 stars) | ~67 min |

  Known: the last level of Copper/Starmetal has 2–3 min stretches with nothing to buy (more for idle). A superhuman bot (every strike perfect, every piece tapped 3×) masters Iron Works in ~3 min. Max level 8 = forge mastered (+25% value everywhere, unlocks next forge).
- 3 forges in `FORGES` (Iron Works ×1, Copper Canyon ×12, Starmetal Foundry ×150), each with its own belts, quench position, machine list, palette.
- Reforge from LV 5: reset run for Forge Stars (+10% each; formula above).
- Orders card: endless, random from `ORDERS` (ship pieces / gold ingots / gems / folded / engraved / polished / plated, earn $, tap metal, hand-strike, streak), only types the player can do now, never the same twice in a row, ±20% amounts, every 5th a BIG ORDER (x2 size, x3 reward). The `i` button shows a tip and a free NEW ORDER swap.
- How-to-play: first launch shows a one-page QUICK START (`showHelp(0, true)`, `S.seenHelp`); the `?` button next to sound opens the full 5-page guide.
- Fast opening: a fresh run (LV 1, nothing earned) starts with the belts already full (`prefillLine`, also after a reforge), each piece carrying the steps of the open machines it has passed, so the first coins land in ~1 s. LV 1 goal is half (`BAL.firstGoal`). Until the player's first upgrade ever (`S.stats.upgrades`), the cheapest affordable card pulses green with BUY! (`buildBuyNudge`). Bot timings: casual LV 2 at 0.5 min, idle 1.0 min (were 0.9 / 1.9).
- Upgrade prices scale with permanent bonuses: `upgCost` × `bonusMult()` ^ `BAL.costBonus` (0.6), so stars, mastered forges and trophies raise prices (×10 cash bonus → ×4 prices). Bot, 13 stars: levels as fast as before, next reforge 34 stars instead of 61.
- Card wiggle/bump tweens use explicit `from` values and reset to `c.homeX` (cards, bins, tapped metal): relative tweens restarted mid-tween used to walk the upgrade cards out of place.
- `create()` nulls references to the previous scene's objects (`muteIcon`, `nudge`, `helpC`, `hint`): scene.restart (moving to a new forge) used to crash in `applyAudio` on the old sound icon.
- daily reward 7-day streak (day 7 = star), offline earnings (25% rate, 2 h cap) with 2× ad option, 2× cash boost (60 s, 2 min cooldown), 14 trophies at +2% each.
- Save: Playgama Bridge storage (`bridge.storage`), key `forgedrop_v2` (bumped from v1 to give a fresh start with the refinery/orders/tutorial update), object `S` as JSON. Read once before the game starts (`readSave()`), merged over defaults in `load()`. Written by `save()` on meaningful changes, every 30 s, and on hide/pause; skipped when nothing changed. Never use localStorage directly. Keep old saves loading when adding fields.

## Playgama Bridge (in js/game.js)

- `BR` = `window.bridge`. Loading progress goes to `bridge.setGameLoadingProgress` (boot 10–28, asset loader 30–95, 100 on first frame), then `game_ready` is sent once.
- Audio: `applyAudio()` mutes when the player muted (`S.muted`, button top left), the platform disables audio (`AUDIO_STATE_CHANGED`), or the platform pauses (`PAUSE_STATE_CHANGED`, which also pauses the scene and saves).
- Rewarded: `showRewarded(placement, onReward)`; the reward is given only on the `rewarded` state. The 2× cash button and the offline 2× option are hidden when `isRewardedSupported` is false.
- Interstitials: `interstitial(placement)` at level up (LV 3+), reforge, moving forge, collecting offline earnings. No own cooldown: the platform handles frequency.
- `level_completed` message is sent on every level up.

## Where things are in js/game.js

- `ASSETS`: image/audio paths under `assets/` (see `assets/README.md`). `preload()` tries each; `FROM_FILE` holds the ones that loaded. `makeTextures()` only generates what's missing, `texScale(key)` gives the file's scale, and `this.snd(key, opts)` plays a sound file (silent if it didn't load or the game is muted).
- Top constants: `MAX_LV`, `REFORGE_LV`, `FORGES` (layouts), `KIND` (machine look/sound/speed), `UPG`, `ACH`.
- Tuning functions: `pourInterval`, `cycleFor`, `baseValue`, `beltSpeed`, `upgCost`, `levelGoal`, `starsOnReforge`.
- Scene: `create` → build functions (`buildSmelter`, `buildStation`, `buildQuench`, `buildBin`, `buildHUD`, `buildOrderCard`, `buildActionButtons`, `buildPanel`); `update` moves items; `impact` applies machine effects; `cashOut`, orders, `levelUp`, `reforge`, `tryNextForge`, `showRewarded`, `dailyReward`, `offlineEarnings`, `checkAch`, `modal`, juice helpers.
- Layout rules that keep machines from overlapping: belts at y 410 / 650 / 870, refinery belt 1010; HUD above y 130; order card top-right (455–705, 136–240); action buttons in a row at y 1089 on top of the upgrade panel; upgrade cards y 1191 (168×148). Station gantry heights: belt 1 ≤ 212, belt 2 ≤ 150, belt 3 ≤ 145, and labels must clear the quench tank.

## Next tasks (in priority order)

1. **Swap in real assets.** Load them in a `preload()` from `assets/` and replace generated textures/shapes and `beep()` calls. Keep code tinting: belt items are drawn light gray so one sprite per shape is tinted per metal state (`ITEM_LOOK`). Use `pixelArt: true` in the game config. See `CREDITS.md` for every chosen asset and its license.
2. **Split into files**: started (boot page + `js/game.js`). Further split (scene, data/config, save, ui) is optional; a small Vite setup is fine.
3. **Playgama**: draft game "Forge Drop" id `cmxnnp3ao08hoih0hjlrlw5q4`; 3 covers uploaded; archive `forge-drop-1.0.1` (id cmxns06ek02kwhh0hq5amqhri, EXPAND scaling) uploaded 2026-12-14, build check PASSED (Bridge 2.5.2). Zip = git-tracked index.html, playgama-bridge-config.json, js, lib, fonts, assets minus *_original.* and music_8bit.*. Square-window fill (1.6.8) fixed with EXPAND scaling. Form filled (category idle, changed from management at the developer's request, portrait, EN, desktop/Android/iOS). Trailer (landscape, no TikTok end text) and 3 screenshots uploaded. Archive `forge-drop-1.0.2` (id cmxnw786c0c3tjt0hjhszuenm: fast opening, quick start, restart fix) uploaded 2026-12-14. Archive `forge-drop-1.0.3` (id cmxp11gsm019rpo0ho0q9d779: card drift fix, bonus-scaled prices) uploaded 2026-12-15. Published for qualification 2026-12-14 with 1.0.1, then 1.0.2; 1.0.3 published 2026-12-15 (content check PASSED): https://playgama.ai/play/rk6nkdfyw74fqh (temporary link; content check was WAITING). Certification in the QA tool is optional and only the developer can do it.
   **Playgama Bridge SDK**: done (storage, ads, audio/pause, loading progress, game_ready). Still to do: run the build through Playgama's QA tool;
4. Balance pass: done for all three forges (see targets above). Open: long final levels in later forges; whether to reward reforging before moving forge.
5. First-time tutorial (3 steps: tap hammer, tap metal, buy upgrade).
6. Settings: mute is done (one button for all sound). Still open: separate music/sfx, reset save (gear icon is in assets/art/ui).

## Conventions

- GitHub repo name: `Forge-Drop` (one repo per game, named after the game).
- Only use human-made assets with licenses that allow commercial use; record each in `CREDITS.md`.
- Art the developer draws (Pixilart): native size = in-game size ÷ 3, anti-aliasing off, transparent PNG.
- Test on a real phone in portrait after every visual change.
