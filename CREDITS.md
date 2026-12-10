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

## To draw (ibisPaint, size = in-game ÷ 3)

| Asset | Folder | Size / notes |
| --- | --- | --- |
| Hammer + frame | art/machines | head ~34×14, handle 5×38, frame 58×72; raised + slammed frames |
| Fold hammer | art/machines | hammer with blue-steel head |
| Stamp press | art/machines | plate ~37×10 gold face, column 9×40 |
| Engraver | art/machines | press with purple plate |
| Gem setter | art/machines | hopper ~26×20 with nozzle |
| Smelter / cauldron | art/machines | ~50×42; molten metal on separate layer |
| Quench tank | art/machines | ~56×30; water front as separate see-through layer |
| Cash-out bin | art/machines | ~40×24 |
| Molten blob | art/items | ~12×12, 2-frame wobble. **Done** |
| Slab, bar, ingot, slug (side view) | art/items | slab ~18×8, ingot 18×9; light gray, game tints them. **Done** |
| Icon & cover art | art/ui | Check Playgama's required sizes |
