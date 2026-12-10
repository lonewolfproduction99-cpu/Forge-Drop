# assets/

The game loads these exact paths (see `ASSETS` near the top of `index.html`). An entry set to `null` there isn't requested and uses the generated look or the `beep()` synth. To add a file, put it here and fill in its entry.

| Path | What | Notes |
| --- | --- | --- |
| art/items/blob.png | molten blob (developer's art) | light gray, 12×12 |
| art/items/slab.png | slab / bar (developer's art) | light gray, 18×8 |
| art/items/ingot.png | ingot / slug (developer's art) | light gray, 18×9 |
| art/items/gem.png | gem | light gray, ~5×5 (tinted per gem) |
| art/fx/spark.png | spark particle | white, ~3×3 |
| art/machines/belt.png | belt spritesheet, 16×16 frames side by side, tiles sideways | ×2 in game |
| audio/sfx/{pour,hammer,press,gem,miss,quench,tap,coin,levelup,order,reforge,click,error}.ogg + .mp3 | sound effects | |
| audio/music/music.ogg + .mp3 | looping music | |

Each image's in-game scale is set in `ASSETS` (×3 for your own drawings, ×2 for the 16px packs).
