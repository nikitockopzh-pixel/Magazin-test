#!/usr/bin/env python3
"""Generates PixelSpec JSON for the vehicle sprites (code-drawn, no image model).
Run from project root: python3 tools/gen_bikes.py  -> art/specs/*.pixelspec.json"""
import json, math, os

W, H = 120, 76
GROUND = 73  # last tire row

FONT = {
 '0':['111','101','101','101','111'],'1':['010','110','010','010','111'],
 '2':['111','001','111','100','111'],'4':['101','101','111','001','001'],
 '5':['111','100','111','001','111'],'7':['111','001','010','010','010'],
}

class Img:
    def __init__(s): s.g=[['.']*W for _ in range(H)]
    def put(s,x,y,c):
        x=int(round(x)); y=int(round(y))
        if 0<=x<W and 0<=y<H and c is not None: s.g[y][x]=c
    def get(s,x,y):
        return s.g[y][x] if 0<=x<W and 0<=y<H else '.'
    def rect(s,x,y,w,h,c):
        for j in range(h):
            for i in range(w): s.put(x+i,y+j,c)
    def line(s,x0,y0,x1,y1,t,c):
        n=max(abs(x1-x0),abs(y1-y0),1)*3
        a=-((t-1)//2); b=t//2
        for i in range(int(n)+1):
            f=i/n; x=x0+(x1-x0)*f; y=y0+(y1-y0)*f
            ch=c(f) if callable(c) else c
            for dy in range(a,b+1):
                for dx in range(a,b+1): s.put(x+dx,y+dy,ch)
    def tube(s,x0,y0,x1,y1,t,ramp):
        """shaded tube; ramp=(hi,light,mid,dark)"""
        hi,li,mi,da=ramp
        seq={1:[li],2:[li,mi],3:[hi,mi,da],4:[hi,li,mi,da],5:[hi,li,mi,mi,da],
             6:[hi,li,li,mi,mi,da]}.get(t,[hi,li,li]+[mi]*(t-5)+[mi,da])
        dx,dy=x1-x0,y1-y0; L=math.hypot(dx,dy) or 1
        nx,ny=-dy/L,dx/L
        if ny>0 or (ny==0 and nx>0): nx,ny=-nx,-ny   # normal points up/left
        n=int(L*3)+1
        for i in range(n+1):
            f=i/n; x=x0+dx*f; y=y0+dy*f
            for k,ch in enumerate(seq):
                off=k-(len(seq)-1)/2
                s.put(x+nx*off,y+ny*off,ch)
    def disc(s,cx,cy,r,c):
        for y in range(int(cy-r)-1,int(cy+r)+2):
            for x in range(int(cx-r)-1,int(cx+r)+2):
                d=math.hypot(x-cx,y-cy)
                if d<=r+.2: s.put(x,y,c(x,y,d) if callable(c) else c)
    def ring(s,cx,cy,r1,r2,c):
        for y in range(int(cy-r1)-1,int(cy+r1)+2):
            for x in range(int(cx-r1)-1,int(cx+r1)+2):
                d=math.hypot(x-cx,y-cy)
                if r2<=d<=r1+.2: s.put(x,y,c(x,y,d) if callable(c) else c)
    def arc(s,cx,cy,r,a0,a1,t,c):
        n=int((a1-a0)*r*3)+2
        for i in range(n+1):
            a=a0+(a1-a0)*i/n
            ch=c(i/n) if callable(c) else c
            s.line(cx+math.cos(a)*r,cy+math.sin(a)*r,cx+math.cos(a)*r,cy+math.sin(a)*r,t,ch)
    def poly(s,pts,ramp,edge=True,flat=None,hl=True):
        hi,li,mi,da=ramp
        xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
        x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
        def inside(px,py):
            c=False; j=len(pts)-1
            for i in range(len(pts)):
                xi,yi=pts[i]; xj,yj=pts[j]
                if (yi>py)!=(yj>py) and px<(xj-xi)*(py-yi)/(yj-yi)+xi: c=not c
                j=i
            return c
        cells=set()
        for y in range(int(y0)-1,int(y1)+2):
            for x in range(int(x0)-1,int(x1)+2):
                if inside(x+.5,y+.5): cells.add((x,y))
        w=(x1-x0) or 1; h=(y1-y0) or 1
        for (x,y) in cells:
            t=((y-y0)/h)*.72+((x-x0)/w)*.28
            ch=hi if t<.10 else li if t<.34 else mi if t<.74 else da
            if flat is not None: ch=flat
            if edge:
                up=(x,y-1) not in cells; dn=(x,y+1) not in cells
                lf=(x-1,y) not in cells; rt=(x+1,y) not in cells
                if up and hl: ch=hi if (x-x0)/w<.75 else li
                elif dn: ch=da
                elif rt: ch=da
                elif lf and hl: ch=li
            s.put(x,y,ch)
    def text(s,txt,x,y,c):
        for ch in txt:
            g=FONT.get(ch)
            if g:
                for j,row in enumerate(g):
                    for i,v in enumerate(row):
                        if v=='1': s.put(x+i,y+j,c)
            x+=4
    def rows(s): return [''.join(r) for r in s.g]

BODY=('A','B','C','D'); WHITE=('W','X','Y','Z'); METAL=('s','S','m','M')
BLK=('q','Q','r','r'); GOLD=('g','G','h','j'); ACC=('p','p','P','P')

def wheel(im,cx,cy,R,knob=True,rim='Q',spokes=10,disc=0,caliper=None,tire=5,rot=.2,hub=3,cast=0):
    def tc(x,y,d):
        l=-((x-cx)+(y-cy))/(d or 1)/1.414
        if d>R-1.4 and l>.6: return 'T'
        if d>R-1.4 and l<-.6: return 'u'
        return 't'
    im.disc(cx,cy,R,tc)
    if knob:
        n=int(R*1.25)
        for i in range(n):
            a=i*2*math.pi/n
            im.put(cx+math.cos(a)*(R+.7),cy+math.sin(a)*(R+.7),'t')
    ro=R-tire
    def rc(x,y,d):
        l=-((x-cx)+(y-cy))/(d or 1)/1.414
        if rim=='Q': return 'q' if l>.4 else ('Q' if l>-.4 else 'r')
        if rim=='s': return 's' if l>.3 else ('S' if l>-.4 else 'm')
        if rim=='g': return 'g' if l>.3 else ('G' if l>-.4 else 'h')
        return rim
    im.disc(cx,cy,ro,'r')                      # dark inside so the spokes read
    im.ring(cx,cy,ro,ro-2,rc)
    if cast:
        for i in range(cast):
            a=i*2*math.pi/cast+rot
            im.tube(cx+math.cos(a)*3,cy+math.sin(a)*3,cx+math.cos(a)*(ro-2),cy+math.sin(a)*(ro-2),3,('S','m','M','M'))
    else:
        for i in range(spokes):
            a=i*2*math.pi/spokes+rot
            im.line(cx+math.cos(a)*3,cy+math.sin(a)*3,cx+math.cos(a)*(ro-2),cy+math.sin(a)*(ro-2),1,'M' if i%2 else 'm')
    if disc:
        im.ring(cx,cy,disc,disc-2,lambda x,y,d:'S' if (x-cx)+(y-cy)<0 else 'm')
        if caliper:
            a=caliper; x=cx+math.cos(a)*(disc-1); y=cy+math.sin(a)*(disc-1)
            im.rect(round(x)-2,round(y)-1,4,3,'G'); im.rect(round(x)-2,round(y)-1,4,1,'g')
    im.disc(cx,cy,hub,lambda x,y,d:'s' if (x-cx)+(y-cy)<0 else 'M'); im.put(cx,cy,'n')

def spring(im,x0,y0,x1,y1,t=4,ramp=GOLD):
    n=int(math.hypot(x1-x0,y1-y0)); dx,dy=x1-x0,y1-y0; L=math.hypot(dx,dy) or 1; nx,ny=-dy/L,dx/L
    if ny>0: nx,ny=-nx,-ny
    im.line(x0,y0,x1,y1,t,'n')
    for i in range(0,n,2):
        f=i/n; x=x0+dx*f; y=y0+dy*f
        for k in range(t):
            off=k-(t-1)/2
            im.put(x+nx*off,y+ny*off,ramp[0] if k==0 else ramp[1] if k<t-1 else ramp[2])

def plate(im,x,y,w,h,txt,tc='r'):
    im.rect(x,y,w,h,'W'); im.rect(x,y,w,1,'W'); im.rect(x,y+h-1,w,1,'Y'); im.rect(x+w-1,y,1,h,'Y')
    im.text(txt,x+(w-(4*len(txt)-1))//2,y+(h-5)//2,tc)

def mx_bike(num, cfg):
    im=Img(); ev=cfg.get('ev')
    RR,FR=16,17; rx,fx=26,96
    rcy=GROUND-RR-1; fcy=GROUND-FR-1
    rim=cfg.get('rim','Q'); fk=cfg.get('fork',GOLD)
    # chain, swingarm, rear wheel
    im.line(rx+1,rcy-6,62,56,1,'n'); im.line(rx+1,rcy+6,62,62,1,'n')
    im.tube(60,54,rx,rcy,4,('S','m','M','M'))
    wheel(im,rx,rcy,RR,rim=rim,spokes=12,disc=8,caliper=2.2)
    im.ring(rx,rcy,6,5,'M')
    spring(im,44,35,52,56,5,GOLD)
    if ev:
        im.poly([(56,36),(80,33),(87,42),(83,57),(60,59),(53,48)],('n','Q','r','r'))
        for i in range(6): im.line(60+i*4,40,60+i*4,55,1,'r')
        im.line(58,38,82,35,1,'M'); im.line(55,48,60,58,1,'p')
        im.poly([(64,44),(77,44),(73,50),(79,50),(65,58),(68,50),(61,50)],ACC,edge=False)
        im.disc(60,58,7,lambda x,y,d:'S' if d>5 else ('m' if (x-60)+(y-58)>0 else 's'))
        for i in range(8):
            a=i*math.pi/4; im.line(60+math.cos(a)*3,58+math.sin(a)*3,60+math.cos(a)*6,58+math.sin(a)*6,1,'M')
        im.disc(60,58,2,'n')
        im.poly([(56,65),(88,61),(86,68),(60,69)],('M','M','n','n'))
    else:
        im.poly([(58,51),(82,49),(87,60),(84,66),(62,67),(57,60)],('S','m','M','n'))      # crankcase
        im.poly([(66,38),(80,37),(84,50),(68,52)],('m','M','n','n'))                     # cylinder
        for i in range(4): im.line(68,41+i*3,82,40+i*3,1,'n')
        im.disc(73,58,5,lambda x,y,d:'S' if d>3 else ('s' if (x-73)+(y-58)<0 else 'm'))
        im.disc(73,58,2,'M'); im.put(71,56,'s'); im.ring(62,61,2,1,'M')
        im.poly([(58,65),(86,62),(84,69),(62,70)],('M','M','n','n'))                      # skid plate
        # muffler first so the side panel overlaps it
        im.tube(52,45,19,36,5,('s','S','m','M'))
        im.rect(15,34,4,5,'n'); im.line(15,34,15,38,1,'M')
        im.line(40,40,38,43,1,'n')
        # header
        im.tube(84,46,90,53,3,('S','m','M','M')); im.tube(90,53,84,61,3,('S','m','M','M'))
        im.tube(84,61,64,58,3,('S','m','M','M')); im.tube(64,58,56,47,3,('S','m','M','M'))
    # frame spars (drawn dark so plastics dominate)
    im.tube(84,29,54,41,3,('S','m','M','M'))
    im.tube(80,36,62,52,2,('m','M','M','n'))
    # rear: side panel, tail, seat
    im.poly([(10,27),(23,29),(31,37),(25,40),(14,34)],cfg['body'])
    im.line(11,28,22,30,1,'A')
    im.poly([(27,37),(53,36),(59,44),(46,48),(31,44)],cfg['body'])
    plate(im,31,38,17,8,num) if False else None
    im.poly([(32,39),(50,38),(54,43),(44,46),(35,44)],WHITE,edge=False)
    im.text(num,36,39,'r')
    im.poly([(24,30),(36,29),(58,29),(65,32),(57,37),(30,38)],BLK)
    im.line(28,30,58,29,1,'q')
    # tank + shrouds
    im.poly([(58,31),(72,27),(84,26),(89,31),(91,41),(88,48),(78,47),(68,43),(61,37)],cfg['body'])
    im.line(63,32,84,28,1,'A'); im.line(70,44,86,43,1,'D')
    im.rect(71,28,6,2,'Y'); im.rect(71,28,6,1,'X')
    # front end
    wheel(im,fx,fcy,FR,rim=rim,spokes=12,disc=10,caliper=-1.0)
    im.tube(80,23,fx,fcy,4,fk)
    im.tube(79,23,fx-3,fcy-3,2,('S','S','m','M'))
    im.arc(fx,fcy,FR+3,math.pi*1.2,math.pi*1.64,3,lambda f:'B' if f<.5 else 'C')
    im.arc(fx,fcy,FR+4,math.pi*1.2,math.pi*1.64,1,'A')
    im.poly([(90,31),(94,33),(92,38),(88,36)],cfg['body'],edge=False)
    plate(im,89,20,13,11,num)
    im.tube(80,23,79,19,3,('M','M','n','n'))
    im.tube(79,19,72,18,3,('q','Q','r','r')); im.rect(68,17,5,3,'r')
    im.poly([(74,13),(85,14),(84,19),(76,19)],cfg['body'])
    im.line(81,19,83,13,1,'s')
    im.rect(62,68,9,2,'n')
    return im

def atv(cfg):
    im=Img(); R=15; rx,fx=27,98; cy=GROUND-R-1
    im.disc(rx-4,cy-3,R,'u'); im.disc(fx-4,cy-3,R,'u')     # far-side tyres
    im.tube(64,57,rx,cy,5,('S','m','M','M'))
    wheel(im,rx,cy,R,knob=True,rim='Q',cast=5,tire=6,hub=4,rot=.3)
    spring(im,47,36,54,57,5,GOLD)
    im.poly([(58,49),(86,47),(91,58),(88,66),(62,67),(56,58)],('S','m','M','n'))
    im.poly([(70,36),(84,36),(88,48),(72,50)],('m','M','n','n'))
    im.disc(75,57,5,lambda x,y,d:'S' if d>3 else 's'); im.disc(75,57,2,'M')
    im.poly([(60,65),(90,62),(88,70),(66,71)],('M','M','n','n'))
    im.tube(46,44,14,38,6,('s','S','m','M')); im.rect(10,36,4,6,'n')   # muffler
    im.tube(88,48,92,56,4,('S','m','M','M')); im.tube(92,56,66,62,3,('S','m','M','M'))
    im.tube(94,32,52,42,3,('S','m','M','M'))
    # body
    im.poly([(8,37),(17,29),(40,27),(54,31),(56,42),(46,47),(30,45),(14,46)],cfg['body'])
    im.line(18,30,40,28,1,'A'); im.rect(5,34,4,5,'e'); im.rect(5,34,4,1,'g')
    im.poly([(34,24),(50,22),(68,25),(70,31),(40,32)],BLK); im.line(38,24,64,24,1,'q')
    im.poly([(62,25),(76,20),(90,22),(94,29),(88,37),(68,36)],cfg['body'])
    im.line(66,25,88,23,1,'A')
    im.poly([(52,48),(84,47),(86,54),(56,56)],('M','M','n','n'))          # floorboard
    # front
    im.tube(92,36,fx,cy,3,('S','m','M','M'))
    wheel(im,fx,cy,R,knob=True,rim='Q',cast=5,tire=6,hub=4,rot=.8)
    spring(im,90,28,fx-3,cy-5,5,GOLD)
    im.tube(76,58,fx-2,cy+1,3,('S','m','M','M'))
    im.poly([(84,37),(98,32),(112,38),(115,46),(106,50),(92,48),(86,44)],cfg['body'])
    im.line(88,38,106,35,1,'A')
    im.rect(105,40,6,4,'p'); im.rect(105,40,6,1,'W'); im.rect(104,40,1,4,'M')
    im.tube(92,24,88,17,3,('M','M','n','n')); im.tube(88,17,80,16,3,BLK)
    im.poly([(81,11),(91,12),(90,17),(83,17)],cfg['body'])
    im.line(88,62,108,59,2,'M')
    return im

def surron(cfg):
    im=Img(); R=17; rx,fx=26,96; cy=GROUND-R-1
    im.line(rx+1,cy-7,62,56,1,'n'); im.line(rx+1,cy+7,62,70,1,'n')
    im.tube(62,57,rx,cy,4,('S','m','M','M'))
    wheel(im,rx,cy,R,rim='Q',spokes=12,disc=8,caliper=2.2,tire=4)
    spring(im,42,33,53,57,4,GOLD)
    im.poly([(46,36),(78,32),(85,42),(80,58),(51,61),(45,50)],cfg['batt'])
    im.line(50,39,80,35,1,cfg['batt'][0])
    for i in range(5): im.line(55+i*6,42,55+i*6,57,1,cfg['batt'][3])
    im.poly([(60,44),(72,44),(68,51),(74,51),(61,60),(64,52),(58,52)],ACC,edge=False)
    im.disc(62,65,6,lambda x,y,d:'S' if d>4 else ('m' if (x-62)+(y-65)>0 else 's')); im.disc(62,65,2,'n')
    im.tube(86,29,46,39,3,('S','m','M','M')); im.tube(84,35,66,58,3,('S','m','M','M'))
    im.poly([(15,28),(26,28),(44,30),(72,29),(76,32),(46,36),(20,35),(15,32)],BLK)
    im.line(18,29,68,29,1,'q')
    im.poly([(10,32),(20,31),(24,36),(14,36)],cfg['body'])
    im.poly([(70,30),(84,25),(93,30),(89,41),(77,43)],cfg['body'])
    im.line(72,29,86,26,1,'A')
    wheel(im,fx,cy,R,rim='Q',spokes=12,disc=9,caliper=-1.0,tire=4)
    im.tube(86,22,fx,cy,4,('S','m','M','n')); im.line(86,22,fx-3,cy-3,1,'s')
    im.arc(fx,cy,R+3,math.pi*1.2,math.pi*1.62,3,lambda f:'B' if f<.5 else 'C')
    im.arc(fx,cy,R+4,math.pi*1.2,math.pi*1.62,1,'A')
    plate(im,91,23,11,10,'')
    im.tube(86,22,85,17,3,('M','M','n','n')); im.tube(85,17,77,16,3,BLK); im.rect(73,15,5,3,'r')
    im.poly([(80,11),(90,12),(89,17),(82,17)],cfg['body'])
    im.rect(66,69,8,2,'n')
    return im

# --- cfg helpers
SPECS={}
def add(name,im,palette,variants,variant_extra=None):
    SPECS[name]=(im,palette,variants)

BASE_PAL={
 'k':'#0e1016',
 't':'#1d2027','T':'#3d4450','u':'#0f1115',
 's':'#f4f6fa','S':'#c3ccd8','m':'#8995a5','M':'#566070','n':'#2a2f39',
 'W':'#ffffff','X':'#e8ecf2','Y':'#b6bfcc','Z':'#7a8494',
 'q':'#4c525e','Q':'#2c303a','r':'#181b21',
 'g':'#ffe9a2','G':'#e8b74a','h':'#a87a1c','j':'#5a3e0a',
 'p':'#8be9ff','P':'#17a8d0',
 'e':'#ff3b30',
}
def pal(A,B,C,D,extra=None):
    d=dict(BASE_PAL); d.update({'A':A,'B':B,'C':C,'D':D})
    if extra: d.update(extra)
    return d

def write(name,im,palette,variants):
    spec={
     "schema":"codeart2d.pixelspec.v1","name":name,"canvas":[W,H],"anchor_px":[W//2,GROUND+1],
     "palette":{k:v for k,v in palette.items() if k not in '. '},
     "variants":variants,
     "outline":{"mode":"solid","color":"k"},
     "layers":[{"name":"vehicle","origin":[0,0],"rows":im.rows()}]
    }
    os.makedirs('art/specs',exist_ok=True)
    with open(f'art/specs/{name}.pixelspec.json','w') as f: json.dump(spec,f,indent=0)

def vs(A,B,C,D,**kw): d={'A':A,'B':B,'C':C,'D':D}; d.update(kw); return d

# Yamaha YZ450F style: team blue / white
write('yz450f',mx_bike('450',{'body':BODY}),pal('#9fd0ff','#2f7bff','#1747c9','#0c2a80'),{
  'team-blue':{},
  'black-edition':vs('#9aa3b2','#4a515d','#2c3039','#14171c'),
  'racing-yellow':vs('#fff3a0','#ffd21f','#e0a400','#8a5a00')})
# Honda CRF250R style: red / white
write('crf250r',mx_bike('250',{'body':BODY,'fork':('s','S','m','M'),'eng':.9}),pal('#ffb09c','#ff3b2a','#c4141c','#7a0a12'),{
  'honda-red':{},
  'extreme-green':vs('#b6ff9a','#4ccc2a','#2a8f14','#14540a'),
  'orange':vs('#ffd08a','#ff8a1f','#d9560a','#8f3306')})
write('raptor700',atv({'body':BODY}),pal('#9fd0ff','#2f7bff','#1747c9','#0c2a80'),{
  'blue':{},'white-red':vs('#ffffff','#e8ecf2','#b6bfcc','#7a8494'),'black':vs('#9aa3b2','#4a515d','#2c3039','#14171c')})
write('sur-ron-light-bee',surron({'body':BODY,'batt':('S','m','M','n')}),pal('#6a7280','#3a404b','#262a33','#13161b'),{
  'black':{},'orange':vs('#ffd08a','#ff8a1f','#d9560a','#8f3306'),'white':vs('#ffffff','#e8ecf2','#b6bfcc','#7a8494')})
write('stark-varg',mx_bike('',{'body':BODY,'ev':True,'fork':('S','m','M','n')}),
  pal('#ffffff','#eceff4','#b9c1cd','#7b8595',{'p':'#ffb347','P':'#ff6a00'}),{
  'white-orange':{},
  'stealth-black':vs('#8a93a2','#454b57','#272b34','#12151a',p='#ffb347',P='#ff6a00'),
  'lime':vs('#f2ffb0','#c8ff2a','#8fd60a','#4c8a00',p='#d6ff5a',P='#9be000')})
print('ok')
