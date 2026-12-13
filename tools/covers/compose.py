import sys, random
from PIL import Image, ImageChops
import os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
A=os.path.join(ROOT,'assets','art')+'/'
O=os.path.join(ROOT,'store')+'/'
def L(p): return Image.open(A+p).convert('RGBA')
def hexc(c): return ((c>>16)&255,(c>>8)&255,c&255)
def tint(im,c):
    r,g,b=hexc(c); px=im.copy(); d=px.load()
    for y in range(px.height):
        for x in range(px.width):
            p=d[x,y]
            if p[3]: d[x,y]=(p[0]*r//255,p[1]*g//255,p[2]*b//255,p[3])
    return px
def alpha(im,a):
    im=im.copy(); im.putalpha(im.getchannel('A').point(lambda v:int(v*a))); return im
S={k:L(v) for k,v in dict(smelter='machines/smelter.png',fill='machines/smelter_fill.png',pipe='machines/pipe.png',
  belt='machines/belt.png',bend='machines/belt_end.png',bin='machines/bin.png',post='machines/gantry_post.png',
  bar='machines/gantry_bar.png',handle='machines/hammer_handle.png',head='machines/hammer_head.png',
  qend='machines/quench_end.png',qmid='machines/quench_mid.png',qw='machines/quench_water.png',
  pcol='machines/press_column.png',pplate='machines/press_plate.png',hopper='machines/gem_hopper.png',
  blob='items/blob.png',slab='items/slab.png',ingot='items/ingot.png',gem='items/gem.png',coin='ui/coin.png',
  spark='fx/spark.png',bricks='bg/bricks.png',star='ui/star.png').items()}
logo=L('cover/logo_text.png')
GLOW=0xff6a10
class C:
    def __init__(s,w,h):
        s.w,s.h=w,h; s.im=Image.new('RGBA',(w,h),hexc(0x1a1210)+(255,))
        br=alpha(tint(S['bricks'],GLOW),0.09)
        for y in range(0,h,16):
            for x in range(0,w,16): s.im.alpha_composite(br,(x,y))
    def p(s,im,x,y):
        s.im.alpha_composite(im,(int(x),int(y))) if 0<=x and 0<=y and x+im.width<=s.w and y+im.height<=s.h else s.paste_clip(im,int(x),int(y))
    def paste_clip(s,im,x,y):
        layer=Image.new('RGBA',(s.w,s.h),(0,0,0,0)); layer.paste(im,(x,y)); s.im.alpha_composite(layer)
    def glow(s,cx,cy,r):
        # stepped, dithered pixel glow (3 rings)
        d=Image.new('RGBA',(s.w,s.h),(0,0,0,0)); px=d.load(); col=hexc(GLOW)
        for y in range(max(0,cy-r),min(s.h,cy+r)):
            for x in range(max(0,cx-r),min(s.w,cx+r)):
                q=((x-cx)**2+(y-cy)**2)**.5/r
                a = 70 if q<.45 else 40 if q<.7 else (40 if (x+y)%2 else 0) if q<.85 else (22 if (x+y)%2==0 and x%2==0 else 0) if q<1 else 0
                if a: px[x,y]=col+(a,)
        s.im.alpha_composite(d)
    def smelter(s,x,y,chim=14):
        for yy in range(y-chim,y,17): s.p(S['pipe'].crop((0,0,4,min(17,y-yy))),x+25,yy)
        s.p(S['smelter'],x,y); s.p(S['fill'].crop((0,0,39,32)),x+8,y+8)
    def belt(s,x,y,n,frame=0):
        t=lambda im,f: im.crop((f*16,0,f*16+16,16))
        for i in range(n): s.p(t(S['belt'],(frame+i)%8),x+i*16,y)
        s.p(t(S['bend'],frame).transpose(Image.FLIP_LEFT_RIGHT),x,y); s.p(t(S['bend'],frame),x+(n-1)*16,y)
    def item(s,kind,cx,belty,extra=None):
        k,c={'liquid':('blob',0xff7a1a),'slab':('slab',0xff9a3c),'ingot':('ingot',0xffd24a),'bar':('slab',0xc9d2dc)}[kind]
        im=tint(S[k],extra or c); s.p(im,cx-im.width//2,belty-im.height+1)
    def hammer(s,cx,belty,top,up=0,head='head'):
        # gantry: posts from top to belt, bar on top, hammer hanging
        for px_ in (cx-27,cx+23):
            for yy in range(top+4,belty,10): s.p(S['post'].crop((0,0,4,min(10,belty-yy))),px_,yy)
        hy=belty-8-14-up   # head top
        for yy in range(top+6,hy,10): s.p(S['handle'].crop((0,0,5,min(10,hy-yy))),cx-2,yy)
        s.p(S[head],cx-17,hy); s.p(S['bar'],cx-29,top)
    def press(s,cx,belty,top,up=0):
        for px_ in (cx-27,cx+23):
            for yy in range(top+4,belty,10): s.p(S['post'].crop((0,0,4,min(10,belty-yy))),px_,yy)
        hy=belty-8-10-up
        for yy in range(top+6,hy,10): s.p(S['pcol'].crop((0,0,9,min(10,hy-yy))),cx-4,yy)
        s.p(S['pplate'],cx-18,hy); s.p(S['bar'],cx-29,top)
    def sparks(s,cx,cy,n,seed,spread=22,cols=(0xff9a3c,0xffc060,0xffe0a0,0xff6a10)):
        r=random.Random(seed)
        for i in range(n):
            a=r.uniform(3.3,6.1) if r.random()<.8 else r.uniform(0,6.28)
            import math; d=r.uniform(6,spread)
            s.p(tint(S['spark'],r.choice(cols)),cx+math.cos(a)*d-1,cy+math.sin(a)*d*0.7-1)
    def quench(s,x,y,w):
        s.p(S['qend'],x,y)
        for xx in range(x+6,x+w-6,8): s.p(S['qmid'].crop((0,0,min(8,x+w-6-xx),30)),xx,y)
        s.p(S['qend'].transpose(Image.FLIP_LEFT_RIGHT),x+w-6,y)
        for xx in range(x+6,x+w-6,8): s.p(alpha(S['qw'].crop((0,0,min(8,x+w-6-xx),19)),0.55),xx,y+30-19-3)
    def bin(s,x,y,seed=1,n=7):
        r=random.Random(seed)
        # pile spilling over the top
        for i in range(n):
            g=r.random()<.45
            im=tint(S['gem'],r.choice([0x3ef0ff,0xff5ad8,0x7dff8a])) if g else S['coin']
            s.p(im,x+4+r.randint(0,40-8-im.width),y-im.height+4-r.randint(0,5))
        s.p(S['bin'],x,y)
    def logo(s,cx,y,k=2):
        im=logo.resize((logo.width*k,logo.height*k),Image.NEAREST)
        sh=Image.new('RGBA',im.size,(0,0,0,0)); sh.putalpha(im.getchannel('A')); sh=tint(sh.convert('RGBA'),0x120c0a)
        sh=Image.composite(Image.new('RGBA',im.size,hexc(0x120c0a)+(255,)),Image.new('RGBA',im.size,(0,0,0,0)),im.getchannel('A'))
        x=cx-im.width//2
        for dx,dy in ((-1,0),(1,0),(0,-1),(0,1),(1,1),(0,2),(1,2),(-1,1),(2,1)): s.p(sh,x+dx,y+dy)
        s.p(im,x,y)
    def save(s,name,final):
        big=s.im.convert('RGB').resize((s.w*4,s.h*4),Image.NEAREST); assert big.size==final
        big.save(O+name+'.png'); s.im.save(O+name+'-quarter.png'); return big
