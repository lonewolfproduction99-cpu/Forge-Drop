import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from thumb import *
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'store') + '/'
t = T(135, 240)
cx, by = 88, 136
t.backdrop(cx, by - 8, rays=14, rot=0.1)
t.smelter(-4, 58)
t.stream(23, 111, by)
t.belt(-4, by, 10, 2)
t.item('liquid', 23, by - 1); t.item('slab', 52, by - 1); t.item('slab', cx, by - 1); t.item('slab', 124, by - 1)
t.hammer(cx, by - 22, 60)
t.speedlines(cx, 62, by - 23, 14)
t.flash(cx, by - 8, 12)
t.sparks(cx, by - 8, 40, 7, r0=6, r1=40)
t.loot_at([('c', 112, 80), ('b', 126, 98), ('p', 112, 62), ('c', 64, 90), ('g', 58, 110)])
# lower belt: finished ingots heading to the bin
t.belt(-6, 176, 7, 5)
t.item('ingot', 20, 175); t.item('ingot', 50, 175, 0xfff2b0); t.loot_at([('b', 50, 166)])
t.item('ingot', 80, 175)
t.loot_at([('c', 106, 166), ('g', 116, 182)])          # falling into the bin
t.bin(86, 205, pile_seed=5, n=18)
t.loot_at([('c', 72, 226), ('c', 62, 229), ('b', 78, 230), ('c', 52, 231), ('p', 66, 222), ('c', 130, 228), ('g', 40, 232)])
t.sparks(70, 160, 18, 21, r0=4, r1=60, up=False, cols=('o2', 'o1', 'o3'), layer='top')
t.light(cx, by - 6, 54, 1.0); t.light(14, 80, 34, .7); t.light(106, 200, 44, .6)
t.title(67, 6, k=2, part=(0, 0, 48, 10)); t.title(67, 32, k=2, part=(54, 0, 92, 10))
t.render(OUT + 'cover-portrait-1080x1920.png', (1080, 1920), vig=.5)
