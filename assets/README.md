# assets/

The game loads these exact paths (see `ASSETS` near the top of `index.html`). Missing files fall back to the generated look or the `beep()` synth.

| Path | What | Notes |
| --- | --- | --- |
| art/items/blob.png | molten blob | light gray, ~12×12 |
| art/items/slab.png | slab / bar | light gray, ~18×8 |
| art/items/ingot.png | ingot / slug | light gray, ~18×9 |
| art/items/gem.png | gem | light gray, ~5×5 (tinted per gem) |
| art/fx/spark.png | spark particle | white, ~3×3 |
| art/machines/belt.png | one belt tile, tiles sideways | ~14×9 |
| audio/sfx/{pour,hammer,press,gem,miss,quench,tap,coin,levelup,order,reforge,click,error}.ogg + .mp3 | sound effects | |
| audio/music/music.ogg + .mp3 | looping music | |

Images are drawn at in-game size ÷ 3 (the game scales them ×3). To change a size or path, edit `ASSETS` in index.html.
