# Asset plan & credits

Live tracker: https://claude.ai/artifact/6b2bvHqYJNMeXGi6mBiG4k
Put files in the folder shown. Update the Status column when an asset is in the game.

## Found (free, human-made)

| Asset | Folder | Source | License | Credit | Status |
| --- | --- | --- | --- | --- | --- |
| Crucibles, bars/ingots, sparks, workshop tiles | art/items, art/fx, art/bg | Blacksmith assets, kanmandev: https://kanmandev.itch.io/blacksmith | Free; commercial + edits OK; no reselling | Not required (page has no AI statement) | Not used: slab/bar is now the developer's own art. Only the free BlacksmithDemo.zip was available (Full pack is paid) |
| Conveyor belt, side view, 8 frames | art/machines | Simple Conveyor Belt, VinnNo.0: https://opengameart.org/content/simple-conveyor-belt | CC0 | No | In: `machines/belt.png` = `Conveyor Middle.png`, `machines/belt_end.png` = `Conveyor Right.png` (flipped for the left end); 8 frames of 16×16, animated |
| Gems, coins, stars | art/items | Coins & Gems & Chests & More, greatdocbrown: https://greatdocbrown.itch.io/coins-gems-etc | CC0 | No | In: `items/gem.png` = small cyan gem, converted to gray for tinting |
| Ingot icons (backup) | art/items | CC0 Ingot Icons, AntumDeluge: https://opengameart.org/content/cc0-ingot-icons | CC0 | No | Not used: ingot is now the developer's own art |
| UI panels & buttons | art/ui | Pixel UI Pack, Kenney (OpenGameArt mirror): https://opengameart.org/content/pixel-ui-pack | CC0 | No | In: `ui/panel.png` = 9-Slice/Ancient/brown.png, `ui/button.png` = 9-Slice/Colored/grey.png (48×48, 16 px corners, tinted in code) |
| UI icons, brick tile | art/ui, art/bg | 1-Bit Pack, Kenney (OpenGameArt mirror): https://opengameart.org/content/1-bit-pack | CC0 | No | In: `ui/ad.png`, `trophy.png`, `slot.png`, `gear.png`, `sound_on.png`, `sound_off.png`, `bg/bricks.png` (single 16×16 tiles cut from the sheet, white, tinted in code) |
| Star, coin, lock icons | art/ui | Coins & Gems & Chests & More, greatdocbrown: https://greatdocbrown.itch.io/coins-gems-etc | CC0 | No | In: `ui/star.png`, `ui/coin.png`, `ui/lock.png` |
| Font | fonts/ | Pixelify Sans, The Pixelify Sans Project Authors (Stefie Justprince): https://github.com/google/fonts/tree/main/ofl/pixelifysans | SIL OFL 1.1 | Keep `fonts/OFL.txt` next to the font | In: `fonts/PixelifySans.ttf` (bundled; no Google Fonts request) |
| Hammer strike | audio/sfx | Hammer on Anvil, themightyglider: https://opengameart.org/node/108999 | CC0 | No | In: `sfx/hammer` = forger_0.ogg, trimmed to 0.9 s |
| Hammer strike alt | audio/sfx | Anvil #1, BigSoundBank: https://bigsoundbank.com/anvil-1-s3589.html | CC0 | No | Not used |
| Press / metal clanks | audio/sfx | Metal Impact Sounds, BMacZero: https://opengameart.org/content/metal-impact-sounds | CC0 | No | In: `sfx/press` = thud2, `sfx/miss` = thud3, `sfx/gem` = clink3, `sfx/tap` = clink2 |
| Quench sizzle | audio/sfx | Quenching / Cooling #5, BigSoundBank: https://bigsoundbank.com/quenching-cooling-5-s1698.html | Check page (site marks sounds CC0) | No if CC0 | In: `sfx/quench` (page states CC0) |
| Steam hiss alt | audio/sfx | Steam Release Sounds, bart: https://opengameart.org/content/steam-release-sounds | CC0 | Appreciated | Not used |
| Cash-out coin | audio/sfx | 10 8bit Coin Sounds, Luke.RUSTLTD: https://opengameart.org/content/10-8bit-coin-sounds | CC0 | No | In: `sfx/coin` = coin1 |
| Level up / order complete | audio/sfx | Level up, power up, Coin get, wobbleboxx: https://opengameart.org/content/level-up-power-up-coin-get-13-sounds | CC0 | Optional: "WobbleBoxx Workshop" | In: `sfx/levelup` = Rise03, `sfx/order` = Rise02, `sfx/reforge` = Rise07 |
| UI clicks | audio/sfx | Interface Sounds, Kenney (OpenGameArt mirror): https://opengameart.org/content/interface-sounds | CC0 | No | In: `sfx/click` = click_001, `sfx/error` = error_004 |
| Smelter pour | audio/sfx | 40 CC0 water / splash / slime SFX, rubberduck: https://opengameart.org/content/40-cc0-water-splash-slime-sfx | CC0 | No | In: `sfx/pour` = slime_02 |
| Music | audio/music | 8 Bit Concentration Loop, cosmac: https://opengameart.org/node/174038 | CC0 | No | In: `music/music` = game_3.mp3 |
| Music alt | audio/music | Flowerbed Fields [Loop], Zane Little: https://opengameart.org/content/flowerbed-fields-loop | CC0 | No | Not used |

Refinery (added later), placeholders drawn in code until the developer's art arrives:
- lever: code-drawn stand-in (grey arm, gold knob, dark base). Art keys `lever_base` and `lever_handle`.
- Polisher head: reuses the developer's fold-hammer head (`fold_head`) until `polish_head` exists.
- Gold Plater plate: reuses the developer's stamp-press plate (`press_plate`) until `plater_plate` exists.
- refined bin: the developer's cash-out bin, tinted, until `refined_bin` exists.

Still generated in code: apart from the lever stand-in above, no art. Only plain fills remain (solid background colour, the dark overlay behind pop-ups) and code fallbacks that show only if an art file is missing. No sound is synthesized any more.

## Code libraries (bundled in `lib/`, no CDN)

| Library | File | License |
| --- | --- | --- |
| Phaser 3.80.1 | lib/phaser.min.js | MIT |
| Playgama Bridge 2.5.2 (npm `@playgama/bridge`) | lib/playgama-bridge.js | LGPL-3.0-or-later, text in `lib/playgama-bridge.LICENSE.txt`; shipped unmodified as a separate file |

## Developer's own art (in game)

`assets/art/items/blob.png`, `slab.png`, `ingot.png`: brightened copies so tints read true; `*_original.png` are the untouched drawings.

Last code-drawn pieces replaced: `fx/pour.png` (pour stream, 4×8), `ui/bar_fill.png` (6×3), `ui/toast.png` (15×15 9-slice), `fx/glow.png` (smelter glow, 107×107), `ui/panel_strip.png` (24×72).

## To draw (Pixilart, size = in-game ÷ 3, anti-aliasing off, transparent PNG)

Sizes are measured from the shapes the game draws now. "Light gray" means the game tints it, so one drawing covers several colors.
Parts whose height changes per forge (gantry posts, press column, quench tank) are drawn as short pieces the game repeats.

### 1. Machines (biggest visual win, do first)

| # | Asset | File | Size (art px) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Smelter body (DONE, in game) | machines/smelter.png | ~55×50 | Pot plus rim and spout. Leave the inside empty (transparent or dark): the game fills it |
| 2 | Smelter molten fill (DONE, in game) | machines/smelter_fill.png | 40×32 | Molten surface with bubbles; the game crops it to the fill level |
| 3 | Smelter chimney pipe (DONE, in game) | machines/pipe.png | 4×17 | Repeats upward |
| 4 | Gantry crossbar (DONE, in game) | machines/gantry_bar.png | 58×6 | Shared by all machines |
| 5 | Gantry post (DONE, in game) | machines/gantry_post.png | 4×10 | Repeats down; heights differ per machine |
| 6 | Hammer head (DONE, in game) | machines/hammer_head.png | 34×14 | Iron face along the bottom |
| 7 | Hammer handle (DONE, in game) | machines/hammer_handle.png | 5×10 | Wood; repeats |
| 8 | Fold hammer head (DONE, in game) | machines/fold_head.png | 34×14 | Blue steel |
| 9 | Stamp press plate (DONE, in game) | machines/press_plate.png | 37×10 | Gold stamping face along the bottom (30×2) |
| 10 | Press column (DONE, in game) | machines/press_column.png | 9×10 | Repeats; shared with the engraver |
| 11 | Engraver plate (DONE, in game) | machines/engrave_plate.png | 37×10 | Purple; same shape as the press plate |
| 12 | Gem setter hopper (DONE, in game) | machines/gem_hopper.png | 26×20 | Hopper with nozzle; the game draws two gems in it |
| 13 | Quench tank, ends + middle (DONE, in game) | machines/quench_end.png, quench_mid.png | end 6×30, middle 8×30 | Tank widths differ per forge (136–176 px in game), so the middle repeats |
| 14 | Quench water front (DONE, in game) | machines/quench_water.png | 8×19 | See-through; repeats; sits in front of the metal |
| 15 | Cash-out bin (DONE, in game) | machines/bin.png | 40×24 | The game writes "CASH OUT" on it |
| 16 | Belt end caps (not needed: covered by the CC0 conveyor pack) | machines/belt_cap.png | 8×16 | Optional; covers the belt ends (now code circles) |

### 2. Background

| # | Asset | File | Size | Notes |
| --- | --- | --- | --- | --- |
| 17 | Brick wall tile (stand-in in) | bg/bricks.png | 16×16 | Repeats; light gray so each forge tints it (iron red-brown, copper teal, starmetal purple), or draw 3 versions |

### 3. Items and effects

| # | Asset | File | Size | Notes |
| --- | --- | --- | --- | --- |
| 18 | Molten blob, 2nd frame | items/blob_2.png | 12×12 | Optional wobble frame for your blob |
| 19 | Spark (DONE, in game; also used for steam) | fx/spark.png | 3×3 | White; tinted |
| 20 | Steam puff | fx/steam.png | 5×5 | For the quench (currently reuses the spark) |
| 21 | Pour stream (DONE, in game) | fx/pour.png | 4×8 | Repeats down from the spout, scrolls |

### 4. Icons and UI (Playgama rule 4.3.2: no emoji-style icons, no default-template look)

Done with CC0 stand-ins: the ★ ✔ ○ symbols and plain boxes are gone (Kenney Pixel UI + 1-Bit Pack, greatdocbrown icons; see "Found"). Rows marked "stand-in" can be redrawn by you later in the same file name; drawing is optional for them.

| # | Asset | File | Size | Notes |
| --- | --- | --- | --- | --- |
| 22 | Forge Star (stand-in in) | ui/star.png | 10×10 | HUD, reforge button, day 7 of the daily reward |
| 23 | Trophy (stand-in in) | ui/trophy.png | 10×10 | Trophies button and toast |
| 24 | Empty slot (stand-in in) | ui/slot.png | 7×7 | Trophy list (earned rows use the trophy) |
| 25 | Cash / coin (file in, not shown yet) | ui/coin.png | 8×8 | Money, prices, order reward |
| 26 | Upgrade icons ×4 | ui/upg_smelter.png, upg_machines.png, upg_grade.png, upg_conveyor.png | 12×12 each | On the 4 upgrade cards |
| 27 | Ad / video (stand-in in) | ui/ad.png | 10×8 | On the 2× cash buttons (rule 2.2.1: say clearly it's an ad) |
| 28 | Lock (stand-in in) | ui/lock.png | 8×10 | "Unlocks at LV" machines |
| 29 | Sound on / off (stand-in in) | ui/sound_on.png, ui/sound_off.png | 10×10 | Mute button, top left |
| 30 | Gear (file in, not shown yet) | ui/gear.png | 10×10 | Settings (task 6) |
| 31 | Panel 9-slice (stand-in in) | ui/panel.png | 48×48, 16 px corners | Order card, pop-ups, upgrade cards |
| 32 | Button 9-slice (stand-in in) | ui/button.png | 48×48, 16 px corners | Light gray; tinted green/purple/teal/orange |
| 33 | Upgrade card | ui/card.png | 16×16 9-slice | Or reuse the panel |
| 34 | Daily-reward coin slot (DONE, in game) | ui/day.png | 17×17 | Light gray; tinted for past/today/future |
| 35 | Progress bar frame + fill (DONE, in game) | ui/bar.png, ui/bar_fill.png | 8×5 each, 9-slice | Level goal, order, machine timers |
| 36 | Game logo "FORGE DROP" (DONE) | cover/logo.png (+ logo_text.png, transparent) | 120×40 | Store covers |

### 5. Store art for Playgama (not ÷3: draw at ¼ size and scale ×4, nearest-neighbor)

| # | Asset | Final size | Draw at |
| --- | --- | --- | --- |
| 37 | Square cover / icon (DONE, store/) | 800×800 PNG or JPEG | 200×200 |
| 38 | Portrait cover (DONE, store/) | 1080×1920 | 270×480 |
| 39 | Landscape cover (DONE, store/) | 1920×1080 | 480×270 |

Covers are real gameplay: `tools/covers/capture.js` records the game (perfect taps, staged so several machines hit at once), and `tools/covers/make_covers.py store/shots/ store/ assets/art` adds the developer's logo and a tagline in Pixelify Sans. Frames used: `store/shots/iw27.png`, `cc07.png`, `sm24.png`. Added by code: the logo's outline and glow, edge fades, frame borders. `store/` is not part of the game build: leave it out of the upload zip.

### Sounds

All sounds are files now (Playgama rule 3.3.2). The `beep()` synth was removed.

### Done

| Asset | File |
| --- | --- |
| Molten blob, slab, ingot | items/blob.png, slab.png, ingot.png (`*_original.png` untouched) |
| Smelter body + molten fill | machines/smelter.png (55×53, window x 8–46, y 8–39), machines/smelter_fill.png (40×32) |
| Gantry beam, gem hopper, cash-out bin | machines/gantry_bar.png (58×6, timer slot x 6–51, y 2–3), gem_hopper.png (26×20, gem window x 5–20, y 4–9), bin.png (40×24, text slot x 8–31, y 11–16) |
| Chimney pipe, gantry post, hammer handle, hammer head, fold hammer head | machines/pipe.png (4×17), gantry_post.png (4×10), hammer_handle.png (5×10), hammer_head.png (34×14), fold_head.png (34×14); pipe, posts and handle repeat |
| Press plate, engraver plate, press column | machines/press_plate.png (37×10), engrave_plate.png (37×10), press_column.png (9×10, repeats; shared by press and engraver) |
| Quench tank and water | machines/quench_end.png (6×30, flipped for the right end), quench_mid.png (8×30, repeats), quench_water.png (8×19, repeats; drawn at 55% opacity so metal shows through) |
| Spark | fx/spark.png (3×3 plus, light gray; tinted per effect; also the steam puff) |
| Daily-reward slot, progress bar frame | ui/day.png (17×17, tinted), ui/bar.png (8×5, stretched; level goal and order bars) |
