"""Draws the 8.bit.money piggy bank, one pixel at a time, into site/img/piggy.png (64 x 46). Run by hand: python3 site-src/piggy.py"""
from PIL import Image, ImageDraw
W,H=64,46
P,L,D,O,N=(255,119,168),(255,163,196),(214,80,134),(126,37,83),(255,204,170)
def shape(f):
    m=Image.new('1',(W,H));f(ImageDraw.Draw(m));return m
def put(im,m,c):im.paste(c+(255,),(0,0),m)
def outlined(im,m,c):
    grown=Image.new('1',(W,H));px,g=m.load(),grown.load()
    for y in range(H):
        for x in range(W):
            if any(0<=x+a<W and 0<=y+b<H and px[x+a,y+b] for a,b in((0,0),(1,0),(-1,0),(0,1),(0,-1))):g[x,y]=1
    put(im,grown,O);put(im,m,c)
im=Image.new('RGBA',(W,H),(0,0,0,0))
# tail, far legs, near legs
outlined(im,shape(lambda d:(d.line((56,18,60,16),1),d.line((60,16,61,13),1),d.line((61,13,58,12),1),d.point((57,14),1))),P)
outlined(im,shape(lambda d:(d.rectangle((23,34,28,42),1),d.rectangle((41,34,46,42),1))),D)
outlined(im,shape(lambda d:(d.rectangle((15,33,21,44),1),d.rectangle((48,33,54,44),1))),P)
# body with a flat top for the slot
body=shape(lambda d:(d.ellipse((8,5,58,39),1),d.polygon(((20,5),(50,5),(55,14),(13,14)),1)))
outlined(im,body,P)
b=body.load();q=im.load()
for y in range(H):
    for x in range(W):
        if b[x,y]:
            e=((x-31)/25)**2+((y-19)/16)**2
            if e>.8 and y>20 or y>33:q[x,y]=D+(255,)
d=ImageDraw.Draw(im)
d.rectangle((40,10,49,11),fill=L);d.rectangle((51,13,52,15),fill=L);d.rectangle((15,43,21,44),fill=O);d.rectangle((48,43,54,44),fill=O)
# slot
d.rectangle((22,5,48,6),fill=(41,8,28))
# ear, eye, cheek, snout, smile
outlined(im,shape(lambda d:d.polygon(((11,5),(11,15),(20,10)),1)),D)
d.rectangle((16,17,18,20),fill=(29,43,83));d.point((16,17),fill=(255,241,232))
d.rectangle((19,24,23,26),fill=N)
outlined(im,shape(lambda d:d.rectangle((3,18,10,27),1)),L)
d.rectangle((4,21,5,24),fill=O);d.rectangle((8,21,9,24),fill=O)
d.line((10,31,14,31),fill=O);d.line((15,30,15,30),fill=O)
im.save('site/img/piggy.png',optimize=True)
