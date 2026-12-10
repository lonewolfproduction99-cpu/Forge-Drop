# assets/

The game loads these exact paths (see `ASSETS` near the top of `js/game.js`). An entry set to `null` there isn't requested: images use the generated look, sounds stay silent. To add a file, put it here and fill in its entry.

| Path | What | Notes |
| --- | --- | --- |
| art/items/blob.png | molten blob (developer's art) | light gray, 12×12 |
| art/items/slab.png | slab / bar (developer's art) | light gray, 18×8 |
| art/items/ingot.png | ingot / slug (developer's art) | light gray, 18×9 |
| art/items/gem.png | gem | light gray, ~5×5 (tinted per gem) |
| art/fx/spark.png | spark particle | white, ~3×3 |
| art/machines/belt.png | belt spritesheet, 16×16 frames side by side, tiles sideways | ×2 in game |
| art/ui/{panel,button}.png | 9-slice boxes, 48×48 with 16 px corners | ×2, tinted in code |
| art/ui/{star,coin,lock,trophy,slot,ad,sound_on,sound_off,gear}.png | icons | white ones are tinted in code |
| art/bg/bricks.png | wall tile, 16×16 white | ×3, tinted per forge, low alpha |
| audio/sfx/{pour,hammer,press,gem,miss,quench,tap,coin,levelup,order,reforge,click,error}.ogg + .mp3 | sound effects | |
| audio/music/music.ogg + .mp3 | looping music | |

Each image's in-game scale is set in `ASSETS` (×3 for your own drawings, ×2 for the 16px packs).
