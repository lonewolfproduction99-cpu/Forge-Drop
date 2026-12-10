# Asset plan & credits

Live tracker: https://claude.ai/artifact/6b2bvHqYJNMeXGi6mBiG4k
Put files in the folder shown. Update the Status column when an asset is in the game.

## Found (free, human-made)

| Asset | Folder | Source | License | Credit | Status |
| --- | --- | --- | --- | --- | --- |
| Crucibles, bars/ingots, sparks, workshop tiles | art/items, art/fx, art/bg | Blacksmith assets, kanmandev: https://kanmandev.itch.io/blacksmith | Free; commercial + edits OK; no reselling | Not required (page has no AI statement) | Not used: slab/bar is now the developer's own art. Only the free BlacksmithDemo.zip was available (Full pack is paid) |
| Conveyor belt, side view, 8 frames | art/machines | Simple Conveyor Belt, VinnNo.0: https://opengameart.org/content/simple-conveyor-belt | CC0 | No | In: `machines/belt.png` = `Conveyor Middle.png`, 8 frames of 16×16, animated |
| Gems, coins, stars | art/items | Coins & Gems & Chests & More, greatdocbrown: https://greatdocbrown.itch.io/coins-gems-etc | CC0 | No | In: `items/gem.png` = small cyan gem, converted to gray for tinting |
| Ingot icons (backup) | art/items | CC0 Ingot Icons, AntumDeluge: https://opengameart.org/content/cc0-ingot-icons | CC0 | No | Not used: ingot is now the developer's own art |
| UI panels & buttons | art/ui | Pixel UI pack, Kenney: https://www.kenney.nl/assets/pixel-ui-pack | CC0 | No | Missing: kenney.nl blocks downloads from the cloud session; download by hand |
| Font | (Google Fonts) | Pixelify Sans: https://fonts.google.com/specimen/Pixelify+Sans | OFL | Include license file if bundled | In (Google Fonts CDN) |
| Hammer strike | audio/sfx | Hammer on Anvil, themightyglider: https://opengameart.org/node/108999 | CC0 | No | In: `sfx/hammer` = forger_0.ogg, trimmed to 0.9 s |
| Hammer strike alt | audio/sfx | Anvil #1, BigSoundBank: https://bigsoundbank.com/anvil-1-s3589.html | CC0 | No | Not used |
| Press / metal clanks | audio/sfx | Metal Impact Sounds, BMacZero: https://opengameart.org/content/metal-impact-sounds | CC0 | No | In: `sfx/press` = thud2, `sfx/miss` = thud3, `sfx/gem` = clink3, `sfx/tap` = clink2 |
| Quench sizzle | audio/sfx | Quenching / Cooling #5, BigSoundBank: https://bigsoundbank.com/quenching-cooling-5-s1698.html | Check page (site marks sounds CC0) | No if CC0 | In: `sfx/quench` (page states CC0) |
| Steam hiss alt | audio/sfx | Steam Release Sounds, bart: https://opengameart.org/content/steam-release-sounds | CC0 | Appreciated | Not used |
| Cash-out coin | audio/sfx | 10 8bit Coin Sounds, Luke.RUSTLTD: https://opengameart.org/content/10-8bit-coin-sounds | CC0 | No | In: `sfx/coin` = coin1 |
| Level up / order complete | audio/sfx | Level up, power up, Coin get, wobbleboxx: https://opengameart.org/content/level-up-power-up-coin-get-13-sounds | CC0 | Optional: "WobbleBoxx Workshop" | In: `sfx/levelup` = Rise03, `sfx/order` = Rise02, `sfx/reforge` = Rise07 |
| UI clicks | audio/sfx | Interface Sounds, Kenney: https://kenney.nl/assets/interface-sounds | CC0 | No | Missing: kenney.nl blocks downloads from the cloud session; `click` and `error` still use beep() |
| Music | audio/music | 8 Bit Concentration Loop, cosmac: https://opengameart.org/node/174038 | CC0 | No | In: `music/music` = game_3.mp3 |
| Music alt | audio/music | Flowerbed Fields [Loop], Zane Little: https://opengameart.org/content/flowerbed-fields-loop | CC0 | No | Not used |

Still generated in code: spark, smelter-tap / pour sound (no asset chosen yet).

## Developer's own art (in game)

`assets/art/items/blob.png`, `slab.png`, `ingot.png`: brightened copies so tints read true; `*_original.png` are the untouched drawings.

## To draw (ibisPaint, size = in-game ÷ 3, anti-aliasing off, transparent PNG)

Sizes are measured from the shapes the game draws now. "Light gray" means the game tints it, so one drawing covers several colors.
Parts whose height changes per forge (gantry posts, press column, quench tank) are drawn as short pieces the game repeats.

### 1. Machines (biggest visual win, do first)

| # | Asset | File | Size (art px) | Notes |
| --- | --- | --- | --- | --- |
| 1 | Smelter body | machines/smelter.png | ~55×50 | Pot plus rim and spout. Leave the inside empty (transparent or dark): the game fills it |
| 2 | Smelter molten fill | machines/smelter_fill.png | 41×33 | Molten surface with bubbles; the game crops it to the fill level |
| 3 | Smelter chimney pipe | machines/pipe.png | 4×17 | Repeats upward |
| 4 | Gantry crossbar | machines/gantry_bar.png | 58×6 | Shared by all machines |
| 5 | Gantry post | machines/gantry_post.png | 4×10 | Repeats down; heights differ per machine |
| 6 | Hammer head | machines/hammer_head.png | 34×14 | Iron face along the bottom |
| 7 | Hammer handle | machines/hammer_handle.png | 5×10 | Wood; repeats |
| 8 | Fold hammer head | machines/fold_head.png | 34×14 | Blue steel |
| 9 | Stamp press plate | machines/press_plate.png | 37×10 | Gold stamping face along the bottom (30×2) |
| 10 | Press column | machines/press_column.png | 9×10 | Repeats; shared with the engraver |
| 11 | Engraver plate | machines/engrave_plate.png | 37×10 | Purple; same shape as the press plate |
| 12 | Gem setter hopper | machines/gem_hopper.png | 26×20 | Hopper with nozzle; the game draws two gems in it |
| 13 | Quench tank, ends + middle | machines/quench_end.png, quench_mid.png | end 6×30, middle 8×30 | Tank widths differ per forge (136–176 px in game), so the middle repeats |
| 14 | Quench water front | machines/quench_water.png | 8×19 | See-through; repeats; sits in front of the metal |
| 15 | Cash-out bin | machines/bin.png | 40×24 | The game writes "CASH OUT" on it |
| 16 | Belt end caps | machines/belt_cap.png | 8×16 | Optional; covers the belt ends (now code circles) |

### 2. Background

| # | Asset | File | Size | Notes |
| --- | --- | --- | --- | --- |
| 17 | Brick wall tile | bg/bricks.png | 40×27 | Repeats; light gray so each forge tints it (iron red-brown, copper teal, starmetal purple), or draw 3 versions |

### 3. Items and effects

| # | Asset | File | Size | Notes |
| --- | --- | --- | --- | --- |
| 18 | Molten blob, 2nd frame | items/blob_2.png | 12×12 | Optional wobble frame for your blob |
| 19 | Spark | fx/spark.png | 3×3 | White; tinted |
| 20 | Steam puff | fx/steam.png | 5×5 | For the quench (currently reuses the spark) |
| 21 | Pour stream | fx/pour.png | 4×10 | Repeats down from the spout |

### 4. Icons and UI (Playgama rule 4.3.2: no emoji-style icons, no default-template look)

The game currently uses text symbols ★ ✔ ○ and plain colored boxes. The Kenney Pixel UI pack (CC0) could cover the panels and buttons, but it has to be downloaded by hand.

| # | Asset | File | Size | Notes |
| --- | --- | --- | --- | --- |
| 22 | Forge Star | ui/star.png | 10×10 | HUD, reforge button, day 7 of the daily reward |
| 23 | Trophy | ui/trophy.png | 10×10 | Trophies button and toast |
| 24 | Check / empty slot | ui/check.png, ui/slot.png | 7×7 each | Trophy list |
| 25 | Cash / coin | ui/coin.png | 8×8 | Money, prices, order reward |
| 26 | Upgrade icons ×4 | ui/upg_smelter.png, upg_machines.png, upg_grade.png, upg_conveyor.png | 12×12 each | On the 4 upgrade cards |
| 27 | Ad / video | ui/ad.png | 10×8 | On "2× (AD)" buttons (rule 2.2.1: say clearly it's an ad) |
| 28 | Lock | ui/lock.png | 8×10 | "Unlocks at LV" machines |
| 29 | Sound on / off | ui/sound_on.png, ui/sound_off.png | 10×10 | Mute button (rule 3.3.3, not built yet) |
| 30 | Gear | ui/gear.png | 10×10 | Settings (task 6) |
| 31 | Panel 9-slice | ui/panel.png | 16×16 | Order card, pop-ups, toast; 4 px border |
| 32 | Button 9-slice | ui/button.png | 16×16 | Light gray; tinted green/purple/teal/orange |
| 33 | Upgrade card | ui/card.png | 16×16 9-slice | Or reuse the panel |
| 34 | Daily-reward coin slot | ui/day.png | 17×17 | Light gray; tinted for past/today/future |
| 35 | Progress bar frame + fill | ui/bar.png, ui/bar_fill.png | 8×5 each, 9-slice | Level goal, order, machine timers |
| 36 | Game logo "FORGE DROP" | ui/logo.png | ~120×40 | Loading screen and store covers |

### 5. Store art for Playgama (not ÷3: draw at ¼ size and scale ×4, nearest-neighbor)

| # | Asset | Final size | Draw at |
| --- | --- | --- | --- |
| 37 | Square cover / icon | 800×800 PNG or JPEG | 200×200 |
| 38 | Portrait cover | 1080×1920 | 270×480 |
| 39 | Landscape cover | 1920×1080 | 480×270 |

### Sounds still made in code (Playgama rule 3.3.2 rejects synthesized sound)

`click`, `error` and `pour` still use `beep()`. Kenney Interface Sounds (CC0) covers click/error but has to be downloaded by hand; pour needs a short molten-pour or splash sound.

### Done

| Asset | File |
| --- | --- |
| Molten blob, slab, ingot | items/blob.png, slab.png, ingot.png (`*_original.png` untouched) |
