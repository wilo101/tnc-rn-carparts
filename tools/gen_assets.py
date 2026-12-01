"""Generates every bitmap in assets/img: own drawings plus processed licensed photos (see CREDITS.md). Run: python3 tools/gen_assets.py"""
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage
NAVY=(1,24,64); SKY=(130,202,255)
S=4
def cloud(w,h):
    rng=np.random.default_rng(7)
    y=np.linspace(0,1,h)[:,None]; x=np.linspace(0,1,w)[None,:]
    base=np.zeros((h,w,3)); top=np.array([196,226,255]); mid=np.array([226,240,255]); bot=np.array([255,255,255])
    t=np.clip(y/0.55,0,1)[...,None]; base=top*(1-t)+mid*t
    t2=np.clip((y-0.45)/0.3,0,1)[...,None]; base=base*(1-t2)+bot*t2
    n=rng.random((h//40+2,w//40+2)); n=ndimage.zoom(n,40,order=3)[:h,:w]; n=ndimage.gaussian_filter(n,60)
    n=(n-n.min())/(n.max()-n.min()); fade=np.clip(1-y*1.4,0,1)[...,None]
    img=base+(n[...,None]-0.5)*70*fade+ 0
    return Image.fromarray(np.clip(img,0,255).astype('uint8'))
cloud(780,1688).save('assets/img/cloud.jpg',quality=88)
# own drawings
def new(w=600,h=600): return Image.new('RGBA',(w*S//2,h*S//2),(0,0,0,0))
def fin(im,name,size=420):
    im=im.resize((size,size),Image.LANCZOS); im.save(f'assets/img/{name}.png')
def tyre():
    im=new(); d=ImageDraw.Draw(im); c=600*S//4; K=0.62; 
    sh=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse((c-int(880*K),c-int(820*K),c+int(880*K),c+int(940*K)),fill=(1,24,64,60)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(40)))
    d.ellipse((c-int(900*K),c-int(900*K),c+int(900*K),c+int(900*K)),fill=(28,30,36))
    for a in range(0,360,6):
        r=math.radians(a); x0=c+math.cos(r)*820*K; y0=c+math.sin(r)*820*K; x1=c+math.cos(r)*900*K; y1=c+math.sin(r)*900*K
        d.line((x0,y0,x1,y1),fill=(12,13,16),width=16)
    d.ellipse((c-int(740*K),c-int(740*K),c+int(740*K),c+int(740*K)),fill=(40,43,50)); d.ellipse((c-int(560*K),c-int(560*K),c+int(560*K),c+int(560*K)),fill=(190,196,205))
    d.ellipse((c-int(520*K),c-int(520*K),c+int(520*K),c+int(520*K)),fill=(150,157,168))
    for k in range(5):
        r=math.radians(k*72-90); d.polygon([(c+math.cos(r-.28)*90*K,c+math.sin(r-.28)*90*K),(c+math.cos(r+.28)*90*K,c+math.sin(r+.28)*90*K),(c+math.cos(r+.2)*500*K,c+math.sin(r+.2)*500*K),(c+math.cos(r-.2)*500*K,c+math.sin(r-.2)*500*K)],fill=(214,219,226))
    d.ellipse((c-int(110*K),c-int(110*K),c+int(110*K),c+int(110*K)),fill=(110,116,126)); d.ellipse((c-int(60*K),c-int(60*K),c+int(60*K),c+int(60*K)),fill=(220,224,230))
    fin(im,'tyre')
def radiator():
    im=new(); d=ImageDraw.Draw(im); W,H=im.size
    d.rounded_rectangle((W*.08,H*.22,W*.92,H*.78),radius=40,fill=(48,54,64))
    d.rounded_rectangle((W*.14,H*.28,W*.86,H*.72),radius=20,fill=(168,176,188))
    for i in range(34):
        x=W*.15+i*(W*.70/34); d.line((x,H*.29,x,H*.71),fill=(110,118,130) if i%2 else (214,219,226),width=14)
    for i in range(7):
        y=H*.3+i*(H*.4/7); d.line((W*.15,y,W*.85,y),fill=(90,98,110),width=8)
    d.rounded_rectangle((W*.02,H*.2,W*.1,H*.8),radius=26,fill=(30,34,42)); d.rounded_rectangle((W*.9,H*.2,W*.98,H*.8),radius=26,fill=(30,34,42))
    d.ellipse((W*.44,H*.1,W*.56,H*.22),fill=(1,24,64)); d.rectangle((W*.47,H*.13,W*.53,H*.24),fill=(1,24,64))
    fin(im,'radiator')
def afilter():
    im=new(); d=ImageDraw.Draw(im); W,H=im.size
    d.rounded_rectangle((W*.06,H*.28,W*.94,H*.72),radius=34,fill=(1,24,64))
    d.rounded_rectangle((W*.1,H*.33,W*.9,H*.67),radius=20,fill=(232,226,205))
    for i in range(30):
        x=W*.11+i*(W*.78/30); d.polygon([(x,H*.34),(x+W*.013,H*.66),(x+W*.026,H*.34)],fill=(206,198,170))
    fin(im,'filter')
tyre(); radiator(); afilter()
# licensed photos
def sq(im,size):
    im=ImageOps.fit(im,(size,size),Image.LANCZOS); return im
# engine block (CC0, white background) -> cutout
e=Image.open('assets/src-photos/stripped-rover-v8-CC0.jpg').convert('RGB'); a=np.asarray(e).astype(int)
bg=(a.min(axis=2)>236); lab,_=ndimage.label(bg); edge=set(lab[0,:])|set(lab[-1,:])|set(lab[:,0])|set(lab[:,-1]); edge.discard(0)
mask=np.isin(lab,list(edge)); alpha=(~mask).astype('uint8')*255; alpha=ndimage.binary_opening(alpha>0,iterations=1); alpha=ndimage.binary_fill_holes(alpha)
al=Image.fromarray((alpha*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)); e=e.convert('RGBA'); e.putalpha(al)
bb=e.getbbox(); e=e.crop(bb); s=max(e.size); can=Image.new('RGBA',(s,s),(0,0,0,0)); can.paste(e,((s-e.width)//2,(s-e.height)//2)); can.resize((420,420),Image.LANCZOS).save('assets/img/engine.png')
# brake rotor (CC BY 4.0): crop, the grey studio gradient background stays
d=Image.open('assets/src-photos/brake-rotor-CCBY4.jpg').convert('RGB'); d=sq(d.crop((10,10,860,860)),420); d.save('assets/img/disc.jpg',quality=88)
# duotone navy for onboarding / welcome photos
def duo(path,out,crop=None,size=(780,1000)):
    im=Image.open(path).convert('L'); im=ImageOps.autocontrast(im,cutoff=2)
    if crop: im=im.crop(crop)
    im=ImageOps.fit(im,size,Image.LANCZOS)
    col=ImageOps.colorize(im,black=(1,24,64),white=(214,232,250),mid=(96,134,186)); col.save(out,quality=86)
duo('assets/src-photos/stripped-rover-v8-CC0.jpg','assets/img/ob1.jpg',None)
duo('assets/src-photos/brake-rotor-CCBY4.jpg','assets/img/ob2.jpg',(0,0,870,870))
duo('assets/src-photos/spark-plugs-PD.jpg','assets/img/ob3.jpg',None)
# promo banner car outline (own drawing)
im=Image.new('RGBA',(900*S//2,400*S//2),(0,0,0,0)); dd=ImageDraw.Draw(im); W,H=im.size
pts=[(.04,.78),(.06,.62),(.16,.55),(.3,.32),(.55,.28),(.72,.5),(.9,.58),(.96,.78)]
dd.line([(x*W,y*H) for x,y in pts],fill=(238,196,110,255),width=26,joint='curve')
dd.line([(.04*W,.78*H),(.96*W,.78*H)],fill=(238,196,110,255),width=26)
for cx in (.24,.76): dd.ellipse((cx*W-.075*W,.78*H-.075*W,cx*W+.075*W,.78*H+.075*W),outline=(238,196,110,255),width=24,fill=(1,24,64,255))
im=im.filter(ImageFilter.GaussianBlur(3)); im.resize((450,200),Image.LANCZOS).save('assets/img/promo.png')
print('ok')
# line icons (own drawings), navy and white variants
def icon(name, fn):
    for col,suf in (((1,24,64,255),'k'),((255,255,255,255),'w'),((141,149,163,255),'g')):
        im=Image.new('RGBA',(96*S,96*S),(0,0,0,0)); d=ImageDraw.Draw(im); fn(d,col,S)
        im.resize((96,96),Image.LANCZOS).save(f'assets/img/i_{name}_{suf}.png')
def L(d,pts,col,s,w=7): d.line([(x*s,y*s) for x,y in pts],fill=col,width=w*s,joint='curve')
def search(d,c,s): d.ellipse((20*s,20*s,60*s,60*s),outline=c,width=7*s); L(d,[(56,56),(76,76)],c,s)
def bell(d,c,s):
    d.arc((26*s,18*s,70*s,62*s),180,360,fill=c,width=7*s); L(d,[(26,40),(26,60),(18,68),(78,68),(70,60),(70,40)],c,s); d.arc((40*s,68*s,56*s,84*s),0,180,fill=c,width=6*s)
def cart(d,c,s): L(d,[(10,20),(24,20),(34,60),(72,60),(80,32),(28,32)],c,s,6); d.ellipse((34*s,68*s,46*s,80*s),fill=c); d.ellipse((62*s,68*s,74*s,80*s),fill=c)
def home(d,c,s): L(d,[(14,46),(48,16),(82,46)],c,s); L(d,[(24,40),(24,78),(72,78),(72,40)],c,s); L(d,[(40,78),(40,56),(56,56),(56,78)],c,s,6)
def grid(d,c,s):
    for x in (18,52):
        for y in (18,52): d.rounded_rectangle((x*s,y*s,(x+26)*s,(y+26)*s),radius=7*s,outline=c,width=6*s)
def user(d,c,s): d.ellipse((32*s,14*s,64*s,46*s),outline=c,width=7*s); d.arc((16*s,52*s,80*s,112*s),200,340,fill=c,width=7*s)
def chev(d,c,s): L(d,[(26,36),(48,60),(70,36)],c,s,8)
def back(d,c,s): L(d,[(60,16),(28,48),(60,80)],c,s,8)
def phone(d,c,s): d.rounded_rectangle((28*s,10*s,68*s,86*s),radius=10*s,outline=c,width=7*s); L(d,[(42,74),(54,74)],c,s,6)
def mail(d,c,s): d.rounded_rectangle((12*s,24*s,84*s,72*s),radius=8*s,outline=c,width=7*s); L(d,[(14,30),(48,54),(82,30)],c,s,6)
def plus(d,c,s): L(d,[(48,20),(48,76)],c,s,8); L(d,[(20,48),(76,48)],c,s,8)
def minus(d,c,s): L(d,[(20,48),(76,48)],c,s,8)
def check(d,c,s): L(d,[(18,50),(40,70),(78,28)],c,s,9)
def trash(d,c,s): L(d,[(22,28),(74,28)],c,s,6); L(d,[(30,28),(34,78),(62,78),(66,28)],c,s,6); L(d,[(40,18),(56,18)],c,s,6)
def flame(d,c,s): d.polygon([(48*s,10*s),(70*s,40*s),(74*s,62*s),(60*s,82*s),(36*s,82*s),(22*s,62*s),(30*s,40*s),(40*s,50*s)],fill=c)
for n,f in dict(search=search,bell=bell,cart=cart,home=home,grid=grid,user=user,chev=chev,back=back,phone=phone,mail=mail,plus=plus,minus=minus,check=check,trash=trash,flame=flame).items(): icon(n,f)
print('icons')
