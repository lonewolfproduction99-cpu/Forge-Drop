import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from compose import *
import random
c=C(480,270)
c.glow(52,100,70)
c.smelter(25,72)
c.item('liquid',52,142)
c.belt(16,160,24,0)
c.item('liquid',52,159); c.item('slab',100,159)
c.hammer(160,159,96); c.item('slab',160,159); c.sparks(160,152,16,3,spread=26)
c.item('slab',215,159)
c.press(280,159,96); c.item('ingot',280,159); c.sparks(280,152,12,5,spread=22,cols=(0xffe08a,0xffd24a,0xfff0a8))
c.item('ingot',340,159); c.item('ingot',388,159,0xfff2b0); c.p(tint(S['gem'],0x3ef0ff),383,148)
c.bin(414,150,seed=6,n=10)
c.belt(40,234,24,4)
c.quench(96,206,112); c.item('bar',150,233)
c.sparks(150,200,12,9,spread=16,cols=(0xD8DCE6,0xffffff,0xA3A7B8))
c.p(S['hopper'],300-13,184); c.p(tint(S['gem'],0xff5ad8),295,210)
c.item('ingot',300,233,0xfff2b0); c.item('ingot',352,233); c.item('ingot',250,233)
r=random.Random(3)
for i in range(8):
    g=r.random()<.4
    im=tint(S['gem'],r.choice([0x3ef0ff,0xff5ad8,0x7dff8a])) if g else S['coin']
    c.p(im,r.randint(428,462),250-im.height-r.randint(0,8))
c.logo(240,22,2)
c.save('cover-landscape-1920x1080',(1920,1080))
