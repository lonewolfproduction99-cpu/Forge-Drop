import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from compose import *
import random
c=C(270,480)
c.glow(57,124,72)
c.smelter(30,96)
c.item('liquid',57,164)
c.belt(8,190,15,0)
c.item('liquid',57,189); c.item('slab',100,189)
c.hammer(150,189,126); c.item('slab',150,189); c.sparks(150,182,16,3,spread=26)
c.item('slab',205,189)
c.belt(22,296,15,3)
c.quench(150,268,96); c.item('bar',198,295)
c.sparks(198,262,10,9,spread=14,cols=(0xD8DCE6,0xffffff,0xA3A7B8))
c.press(92,295,230); c.item('ingot',92,295); c.sparks(92,288,12,5,spread=22,cols=(0xffe08a,0xffd24a,0xfff0a8))
c.item('ingot',46,295)
c.belt(8,392,12,5)
c.p(S['hopper'],80-13,336); c.p(tint(S['gem'],0x3ef0ff),80-5,362)
c.item('ingot',80,391); c.item('ingot',132,391,0xfff2b0); c.p(tint(S['gem'],0xff5ad8),127,380)
c.item('ingot',178,391,0xfff2b0); c.p(tint(S['gem'],0x7dff8a),173,380)
c.bin(212,420,seed=6,n=10)
r=random.Random(2)
for i in range(9):
    g=r.random()<.4
    im=tint(S['gem'],r.choice([0x3ef0ff,0xff5ad8,0x7dff8a])) if g else S['coin']
    c.p(im,r.randint(150,200),444-im.height-r.randint(0,4))
c.logo(135,38,2)
c.save('cover-portrait-1080x1920',(1080,1920))
