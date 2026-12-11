#!/usr/bin/env python3
"""Vector (SVG) realistic-style renders of off-road vehicles, drawn entirely in code.
python3 tools/gen_svg.py  ->  art/svg/*.svg  +  bikes-realistic.html"""
import math, os, json

VB_W, VB_H, GROUND = 800, 520, 470

METAL=('#5b6471','#aab3bf','#f4f6f9')
STEEL=('#4a525e','#8f99a6','#dfe4ea')
GOLD =('#7a520e','#d9a63a','#fff0a8')
BLACK=('#08090b','#252830','#6a717d')
DARK =('#0e0f12','#2a2d35','#555c68')

class S:
    def __init__(s,uid): s.uid=uid; s.defs=[]; s.out=[]; s.n=0
    def add(s,x): s.out.append(x)
    def gid(s): s.n+=1; return f'{s.uid}{s.n}'
    def lin(s,stops,x1=0,y1=0,x2=0,y2=1,units='objectBoundingBox'):
        i=s.gid()
        st=''.join(f'<stop offset="{o}" style="stop-color:{c}"/>' for o,c in stops)
        s.defs.append(f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" gradientUnits="{units}">{st}</linearGradient>')
        return f'url(#{i})'
    def tube(s,d,w,pal=METAL,op=1):
        dk,md,hi=pal
        s.add(f'<path d="{d}" fill="none" stroke="{dk}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}"/>')
        s.add(f'<path d="{d}" fill="none" stroke="{md}" stroke-width="{w*.72:.1f}" stroke-linecap="round" stroke-linejoin="round" transform="translate({-w*.07:.1f},{-w*.1:.1f})" opacity="{op}"/>')
        s.add(f'<path d="{d}" fill="none" stroke="{hi}" stroke-width="{max(w*.22,1):.1f}" stroke-linecap="round" stroke-linejoin="round" transform="translate({-w*.16:.1f},{-w*.22:.1f})" opacity="{op*.9}"/>')
    def line(s,x0,y0,x1,y1,w,pal=METAL): s.tube(f'M{x0},{y0} L{x1},{y1}',w,pal)

def pts(*p): return ' '.join(f'{x:.1f},{y:.1f}' for x,y in p)

def wheel(s,cx,cy,Rt,rim_r,disc_r=0,cal_ang=-60,rim_col=('#101114','#33373f','#7d8591'),spokes=32,hub=15,cast=0):
    a=[f'<g transform="translate({cx},{cy})">']
    a.append(f'<circle r="{Rt}" fill="#0d0e11"/>')
    a.append(f'<circle r="{Rt-6}" fill="none" stroke="#1f2227" stroke-width="13" stroke-dasharray="10 6"/>')
    a.append(f'<circle r="{Rt-6}" fill="none" stroke="#3d424c" stroke-width="3" stroke-dasharray="10 6" transform="translate(-1.5,-1.5)" opacity=".8"/>')
    sm=(Rt-12+rim_r+4)/2; sw_=Rt-12-rim_r-4
    a.append(f'<circle r="{sm:.1f}" fill="none" stroke="#16181c" stroke-width="{sw_:.1f}"/>')
    a.append(f'<circle r="{sm+sw_/2-1:.1f}" fill="none" stroke="#2b2e36" stroke-width="2" transform="translate(-1,-1)"/>')
    # sheen
    x0,y0=math.cos(math.radians(205))*(Rt-3),math.sin(math.radians(205))*(Rt-3)
    x1,y1=math.cos(math.radians(285))*(Rt-3),math.sin(math.radians(285))*(Rt-3)
    a.append(f'<path d="M{x0:.1f},{y0:.1f} A{Rt-3},{Rt-3} 0 0 1 {x1:.1f},{y1:.1f}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/>')
    a.append(f'<circle r="{rim_r+4}" fill="#060708"/>')
    # spokes
    if cast:
        for i in range(cast):
            ang=2*math.pi*i/cast+.3
            xa,ya=math.cos(ang)*hub,math.sin(ang)*hub; xb,yb=math.cos(ang)*(rim_r-3),math.sin(ang)*(rim_r-3)
            a.append(f'<path d="M{xa:.1f},{ya:.1f} L{xb:.1f},{yb:.1f}" stroke="#3a3f48" stroke-width="15" stroke-linecap="round"/><path d="M{xa:.1f},{ya:.1f} L{xb:.1f},{yb:.1f}" stroke="#8a929e" stroke-width="9" stroke-linecap="round"/><path d="M{xa:.1f},{ya:.1f} L{xb:.1f},{yb:.1f}" stroke="#dfe3e9" stroke-width="3" stroke-linecap="round" transform="translate(-2,-2)"/>')
    else:
        for i in range(spokes):
            ang=2*math.pi*i/spokes
            o1=.42*(1 if i%2 else -1); o2=.07*(1 if (i//2)%2 else -1)
            xa,ya=math.cos(ang+o1)*(hub+3),math.sin(ang+o1)*(hub+3)
            xb,yb=math.cos(ang+o2)*(rim_r-2),math.sin(ang+o2)*(rim_r-2)
            col='#c9cfd7' if i%2 else '#8f98a4'
            a.append(f'<line x1="{xa:.1f}" y1="{ya:.1f}" x2="{xb:.1f}" y2="{yb:.1f}" stroke="{col}" stroke-width="1.5"/>')
    # rim ring
    d,m,h=rim_col
    a.append(f'<circle r="{rim_r}" fill="none" stroke="{d}" stroke-width="9"/>')
    a.append(f'<circle r="{rim_r}" fill="none" stroke="{m}" stroke-width="5.5" transform="translate(-.8,-.8)"/>')
    a.append(f'<circle r="{rim_r-1.5}" fill="none" stroke="{h}" stroke-width="1.6" transform="translate(-1.4,-1.4)" stroke-dasharray="120 400"/>')
    if disc_r:
        a.append(f'<circle r="{disc_r}" fill="none" stroke="#6b737f" stroke-width="12"/>')
        a.append(f'<circle r="{disc_r}" fill="none" stroke="#c4cbd5" stroke-width="9" transform="translate(-.8,-.8)"/>')
        a.append(f'<circle r="{disc_r}" fill="none" stroke="#14161a" stroke-width="3.5" stroke-dasharray="3 9"/>')
        a.append(f'<g transform="rotate({cal_ang})"><path d="M{disc_r-22},-11 h30 a5,5 0 0 1 5,5 v12 a5,5 0 0 1 -5,5 h-30 z" fill="#caa03a" stroke="#4a3208" stroke-width="1"/><rect x="{disc_r-20}" y="-9" width="26" height="4" fill="#ffe9a0" opacity=".8"/></g>')
    a.append(f'<circle r="{hub+8}" fill="#2b2f37"/><circle r="{hub+5}" fill="#9aa3af"/><circle r="{hub}" fill="#d9dee5"/><circle r="{hub-5}" fill="#4c535e"/><circle r="4" fill="#12141a"/>')
    a.append(f'<circle r="{hub+8}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.5"/>')
    a.append('</g>')
    s.add(''.join(a))

def spring(s,x0,y0,x1,y1,w=24,col=('#7a520e','#e0ad3c','#fff0a8'),body=True):
    s.line(x0,y0,x1,y1,w*.55,('#0b0c0e','#2c3038','#6a717d'))
    dx,dy=x1-x0,y1-y0
    s.add(f'<path d="M{x0},{y0} L{x1},{y1}" stroke="{col[0]}" stroke-width="{w}" stroke-dasharray="6 3.6" fill="none"/>')
    s.add(f'<path d="M{x0},{y0} L{x1},{y1}" stroke="{col[1]}" stroke-width="{w*.72:.1f}" stroke-dasharray="6 3.6" fill="none" transform="translate(-1.6,-2)"/>')
    s.add(f'<path d="M{x0},{y0} L{x1},{y1}" stroke="{col[2]}" stroke-width="{w*.2:.1f}" stroke-dasharray="6 3.6" fill="none" transform="translate(-4,-5)" opacity=".85"/>')

def common_defs(s,P):
    p0,p1,p2,p3=P
    s.body=s.lin([(0,f'var(--p0,{p0})'),(.22,f'var(--p1,{p1})'),(.7,f'var(--p2,{p2})'),(1,f'var(--p3,{p3})')])
    s.body_h=s.lin([(0,f'var(--p1,{p1})'),(.5,f'var(--p2,{p2})'),(1,f'var(--p3,{p3})')],0,0,1,.3)
    s.white=s.lin([(0,'#ffffff'),(.5,'#e3e7ed'),(1,'#a9b1be')])
    s.metal=s.lin([(0,'#f2f5f8'),(.35,'#c2cad4'),(.7,'#7c8693'),(1,'#a8b1bd')])
    s.metal_d=s.lin([(0,'#aab3bf'),(.5,'#6b7481'),(1,'#2e333c')])
    s.black=s.lin([(0,'#59606c'),(.25,'#2a2e36'),(1,'#0f1114')])
    s.seat=s.lin([(0,'#4b505b'),(.3,'#22252b'),(1,'#0c0d10')])
    s.gold=s.lin([(0,'#fff0a8'),(.4,'#e3b445'),(1,'#8a5f12')])
    s.defs.append('<filter id="'+s.uid+'sh" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="3" dy="5" stdDeviation="3.5" flood-color="#000" flood-opacity=".45"/></filter>')
    s.defs.append('<filter id="'+s.uid+'blur"><feGaussianBlur stdDeviation="7"/></filter>')
    s.defs.append(f'<radialGradient id="{s.uid}bg" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#4a5566"/><stop offset="1" stop-color="#232a35"/></radialGradient>')

def ground(s,x0,x1):
    s.add(f'<ellipse cx="{(x0+x1)/2}" cy="{GROUND+5}" rx="{(x1-x0)/2}" ry="13" fill="#000" opacity=".5" filter="url(#{s.uid}blur)"/>')

def numplate(s,x,y,w,h,txt,rot=0,fs=None):
    fs=fs or h*.62
    s.add(f'<g transform="translate({x},{y}) rotate({rot})"><rect x="0" y="0" width="{w}" height="{h}" rx="9" fill="#1a1c20"/>'
          f'<rect x="2" y="2" width="{w-4}" height="{h-4}" rx="7.5" fill="{s.white}"/><rect x="2" y="2" width="{w-4}" height="5" rx="3" fill="#fff" opacity=".8"/>'
          f'<text x="{w/2}" y="{h*.74}" text-anchor="middle" font-family="Impact,Haettenschweiler,Arial Black,sans-serif" font-weight="900" font-size="{fs}" fill="#15171b">{txt}</text></g>')

def muffler(s,x0,y0,x1,y1,mw=38):
    L=math.hypot(x1-x0,y1-y0); ang=math.degrees(math.atan2(y1-y0,x1-x0))
    mg=s.lin([(0,"#f4f6f9"),(.3,"#c3cbd5"),(.7,"#7c8693"),(1,"#c9d0d9")])
    cap=s.lin([(0,"#3b4049"),(.4,"#1a1c21"),(1,"#0b0c0e")])
    s.add(f'<g transform="translate({x0},{y0}) rotate({ang:.1f})"><rect x="0" y="{-mw/2}" width="{L:.0f}" height="{mw}" rx="{mw/2.4:.1f}" fill="{mg}" stroke="#1a1d22" stroke-width="1.3"/>'
          f'<rect x="{L-48:.0f}" y="{-mw/2}" width="48" height="{mw}" rx="{mw/2.4:.1f}" fill="{cap}"/>'
          f'<rect x="{L-52:.0f}" y="{-mw/2}" width="8" height="{mw}" fill="#6b727e"/><rect x="50" y="{-mw/2}" width="6" height="{mw}" fill="#323740" opacity=".7"/>'
          f'<rect x="4" y="{-mw/2+4}" width="{L-60:.0f}" height="3.5" rx="1.7" fill="#fff" opacity=".6"/><rect x="{L-30:.0f}" y="{-mw/4}" width="20" height="3" fill="#6b727e"/></g>')

def mx(uid,name,num,P,cfg):
    s=S(uid); common_defs(s,P)
    ev=cfg.get('ev'); big=cfg.get('eng',1.0)
    RC=(200,358); FC=(610,352)
    ground(s,70,740)
    g=[]
    # ---------------- rear ----------------
    s.add(f'<g filter="url(#{s.uid}sh)">')
    # chain
    s.add(f'<path d="M{RC[0]},{RC[1]-34} L352,372" stroke="#0c0d10" stroke-width="5"/><path d="M{RC[0]},{RC[1]+34} L352,392" stroke="#0c0d10" stroke-width="5"/>')
    wheel(s,*RC,112,86,disc_r=62,cal_ang=-130,spokes=34,rim_col=cfg.get('rim',('#101114','#33373f','#7d8591')))
    s.add(f'<circle cx="{RC[0]}" cy="{RC[1]}" r="38" fill="none" stroke="#2a2e36" stroke-width="7" stroke-dasharray="4 3"/>')
    # swingarm
    sw=s.lin([(0,'#e8ecf1'),(.4,'#aab3bf'),(1,'#59616d')])
    s.add(f'<path d="M{RC[0]},{RC[1]-14} C250,{RC[1]-26} 290,{RC[1]-30} 326,{RC[1]-34} L342,{RC[1]+6} C300,{RC[1]+16} 250,{RC[1]+16} {RC[0]},{RC[1]+14} Z" fill="{sw}" stroke="#2a2f37" stroke-width="1.2"/>')
    s.add(f'<path d="M{RC[0]+10},{RC[1]-12} C250,{RC[1]-22} 290,{RC[1]-26} 322,{RC[1]-30}" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none"/>')
    s.add(f'<circle cx="{RC[0]}" cy="{RC[1]}" r="9" fill="#cfd5dc" stroke="#2a2f37"/>')
    # shock + linkage
    s.line(296,338,340,380,9,STEEL); s.line(340,380,368,372,9,STEEL)
    spring(s,270,240,306,340,w=30)
    s.line(262,224,274,246,16,BLACK); s.add('<ellipse cx="286" cy="294" rx="6" ry="2.5" fill="#222" opacity=".4"/>')
    # ---------------- engine ----------------
    if ev:
        bat=s.lin([(0,'#3a3f48'),(.2,'#1b1e24'),(1,'#08090b')])
        s.add(f'<path d="M352,236 C400,222 462,218 500,228 C520,250 524,310 506,352 C490,378 452,390 400,392 C366,392 346,376 340,340 C334,300 338,262 352,236 Z" fill="{bat}" stroke="#000" stroke-width="1.5"/>')
        for i in range(7):
            x=372+i*17; s.add(f'<path d="M{x},248 L{x+4},374" stroke="#000" stroke-width="5" opacity=".7"/><path d="M{x-2},248 L{x+2},374" stroke="#3e444e" stroke-width="1.2"/>')
        s.add(f'<path d="M356,244 C400,228 458,226 498,236" stroke="#555c68" stroke-width="2.4" fill="none"/>')
        s.add(f'<path d="M352,320 L500,300 L504,322 L356,344 Z" fill="var(--a1,#ff7a14)" opacity=".95"/><path d="M352,320 L500,300" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>')
        mot=s.lin([(0,'#c9d0d9'),(.5,'#808a97'),(1,'#3a414c')])
        s.add(f'<circle cx="350" cy="372" r="46" fill="{mot}" stroke="#171a1f" stroke-width="2"/>')
        for i in range(18):
            a=math.radians(i*20); s.add(f'<line x1="{350+math.cos(a)*18:.1f}" y1="{372+math.sin(a)*18:.1f}" x2="{350+math.cos(a)*44:.1f}" y2="{372+math.sin(a)*44:.1f}" stroke="#2a2f37" stroke-width="1.6"/>')
        s.add('<circle cx="350" cy="372" r="19" fill="#20242b"/><circle cx="350" cy="372" r="19" fill="none" stroke="var(--a1,#ff7a14)" stroke-width="3"/><circle cx="350" cy="372" r="7" fill="#aeb7c3"/>')
        s.add(f'<path d="M388,398 L500,388 L494,414 L396,420 Z" fill="{s.metal_d}" stroke="#20242a"/>')
    else:
        cs=s.lin([(0,'#e6eaef'),(.45,'#a7b0bc'),(1,'#4d5560')])
        s.add(f'<path d="M334,298 C384,284 446,282 486,292 C502,324 498,372 480,396 L352,402 C332,374 326,330 334,298 Z" fill="{cs}" stroke="#20242a" stroke-width="1.5"/>')
        cyl=s.lin([(0,'#9aa3af'),(.5,'#59616d'),(1,'#2a2f37')])
        s.add(f'<path d="M388,200 L458,192 L484,296 L396,302 Z" fill="{cyl}" stroke="#20242a" stroke-width="1.5"/>')
        for i in range(7): s.add(f'<path d="M{392+i*1.2:.1f},{214+i*14} L{468+i*3:.1f},{204+i*14}" stroke="#14171c" stroke-width="3"/><path d="M{392+i*1.2:.1f},{212+i*14} L{468+i*3:.1f},{202+i*14}" stroke="#aeb7c3" stroke-width="1.2" opacity=".8"/>')
        s.add(f'<circle cx="432" cy="346" r="40" fill="{s.metal}" stroke="#20242a" stroke-width="1.5"/><circle cx="432" cy="346" r="31" fill="none" stroke="#6e7783" stroke-width="2"/><circle cx="432" cy="346" r="22" fill="#8a94a1" opacity=".5"/>')
        for i in range(8):
            a=math.radians(i*45+10); s.add(f'<circle cx="{432+math.cos(a)*35:.1f}" cy="{346+math.sin(a)*35:.1f}" r="3" fill="#2d323a"/>')
        s.add('<circle cx="432" cy="346" r="9" fill="#2d323a"/><circle cx="430" cy="344" r="4" fill="#cdd3da"/>')
        s.add(f'<circle cx="354" cy="360" r="22" fill="{s.metal}" stroke="#20242a" stroke-width="1.5"/><circle cx="354" cy="360" r="12" fill="#6e7783" opacity=".6"/>')
        s.add(f'<path d="M346,404 L486,396 L474,424 L364,430 Z" fill="{s.metal_d}" stroke="#20242a" stroke-width="1.5"/><path d="M352,406 L482,398" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>')
        # header
        s.tube('M474,236 C530,250 546,330 494,364 C446,394 392,356 346,318',20,('#444b56','#8f99a6','#e1e6ec'))
        s.tube('M346,318 L340,302',20,('#444b56','#8f99a6','#e1e6ec'))
    # frame spars
    s.tube('M506,184 C470,200 420,240 352,330',28,('#6f7885','#b4bcc7','#f4f6f9'))
    s.tube('M520,214 C516,260 504,300 482,352',22,('#6f7885','#b4bcc7','#f4f6f9'))
    s.tube('M352,236 C300,228 220,224 150,216',17,('#6f7885','#b4bcc7','#f4f6f9'))
    # ---------------- rear body ----------------
    s.add('<g transform="translate(0,-26)">')
    RB0=len(s.out)
    s.add(f'<path d="M218,250 C264,240 338,240 388,252 C398,286 384,320 356,332 L300,322 C262,310 236,284 218,250 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".5" stroke-width="1.2"/>')
    s.add(f'<path d="M240,254 C282,248 330,250 366,258 C372,278 364,302 346,310 C310,306 270,292 252,272 Z" fill="{s.white}" stroke="#7d8591" stroke-width="1"/>')
    s.add(f'<text x="305" y="293" transform="rotate(8 305 285)" text-anchor="middle" font-family="Impact,Haettenschweiler,Arial Black,sans-serif" font-weight="900" font-size="38" fill="#16181d">{num}</text>')
    s.add(f'<path d="M84,200 C122,198 170,220 214,246 L248,270 L218,276 C166,260 108,232 84,200 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".5" stroke-width="1.2"/>')
    s.add('<path d="M92,203 C130,204 170,224 210,248" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/>')
    s.add('<rect x="80" y="198" width="9" height="14" rx="2" fill="#d6281f"/>')
    if not ev:
        s.add('</g>')
        muffler(s,376,306,150,252,cfg.get('muf',28))
        s.add('<g transform="translate(0,-26)">')
    # seat is drawn above the muffler
    s.add(f'<path d="M150,236 C210,216 290,208 352,206 C374,205 382,216 368,226 C300,240 222,250 158,254 Z" fill="{s.seat}" stroke="#000" stroke-opacity=".6" stroke-width="1.2"/>')
    for i in range(14): s.add(f'<path d="M{176+i*14},{236-i*1.8} l8,-18" stroke="#fff" stroke-opacity=".06" stroke-width="3"/>')
    s.add('<path d="M160,238 C220,220 296,212 356,210" stroke="#7c8491" stroke-opacity=".7" stroke-width="2" fill="none"/>')
    s.add('</g>')
    # ---------------- front wheel ----------------
    wheel(s,*FC,118,90,disc_r=66,cal_ang=-70,spokes=36,rim_col=cfg.get('rim',('#101114','#33373f','#7d8591')),hub=16)
    # shrouds / tank
    s.add(f'<path d="M330,214 C386,190 440,170 492,160 C524,155 544,170 544,198 C546,234 534,264 514,290 C498,306 476,312 456,306 C424,298 392,270 370,248 C352,232 340,224 330,214 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".55" stroke-width="1.3"/>')
    s.add(f'<path d="M352,222 C400,204 450,186 500,178" stroke="#fff" stroke-opacity=".55" stroke-width="4" fill="none" stroke-linecap="round"/>')
    s.add(f'<path d="M376,246 C410,262 440,282 470,288 C500,284 518,262 528,232 C500,262 470,266 438,252 C418,244 396,238 376,246 Z" fill="#000" opacity=".16"/>')
    s.add(f'<path d="M470,300 C500,296 520,272 530,244" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" fill="none"/>')
    s.add(f'<path d="M420,196 C450,200 470,212 480,232" stroke="{cfg.get("stripe","#ffffff")}" stroke-width="9" fill="none" opacity=".9" stroke-linecap="round"/>')
    s.add('<ellipse cx="438" cy="174" rx="22" ry="7" fill="#1d2025"/><ellipse cx="438" cy="172" rx="22" ry="6" fill="#6d7581"/><ellipse cx="438" cy="171" rx="12" ry="3" fill="#15171b"/>')
    # fork
    fk=cfg.get('fork',GOLD)
    s.tube('M522,180 L568,262',19,('#2b2f37','#8d95a1','#f2f5f8'))             # upper tube (inner)
    s.tube('M566,258 L611,350',26,fk)                                            # lower leg
    s.tube('M556,238 L604,330',3,('#000','#000','#000'),op=.25)
    s.add('<rect x="563" y="250" width="26" height="12" rx="4" transform="rotate(-27 576 256)" fill="#14161a"/>')   # dust seal
    s.add(f'<path d="M596,326 L626,336 L616,364 L590,352 Z" fill="{s.metal}" stroke="#20242a"/>')
    # triple clamps
    s.add(f'<path d="M488,150 L528,136 L534,166 L494,182 Z" fill="{s.black}" stroke="#000"/><path d="M500,170 L536,176 L540,202 L506,194 Z" fill="{s.black}" stroke="#000"/>')
    s.add('<circle cx="514" cy="150" r="5" fill="#8a929e"/>')
    # front fender
    arc=[]
    for a in range(212,298,4):
        arc.append((FC[0]+math.cos(math.radians(a))*138,FC[1]+math.sin(math.radians(a))*138))
    d='M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in arc)
    s.tube(d,16,('#000','#fff','#fff'),op=0)
    s.add(f'<path d="{d}" fill="none" stroke="#05060a" stroke-opacity=".6" stroke-width="17" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{s.body}" stroke-width="14" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round" transform="translate(-2,-4)"/>')
    s.add(f'<path d="M{arc[-1][0]:.1f},{arc[-1][1]:.1f} C{arc[-1][0]+16:.1f},{arc[-1][1]+6:.1f} {arc[-1][0]+22:.1f},{arc[-1][1]+22:.1f} {arc[-1][0]+14:.1f},{arc[-1][1]+36:.1f}" fill="none" stroke="{s.body}" stroke-width="12" stroke-linecap="round"/>')
    # number plate + bars
    numplate(s,534,118,98,76,num,rot=-6)
    s.tube('M512,146 C500,128 480,118 450,118',12,BLACK)
    s.add('<rect x="428" y="108" width="34" height="16" rx="7" fill="#101114" transform="rotate(-8 445 116)"/><rect x="432" y="110" width="26" height="4" rx="2" fill="#4c525d" transform="rotate(-8 445 116)"/>')
    s.add(f'<path d="M444,104 C470,84 506,84 530,106 C506,96 478,98 458,114 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".6"/>')
    s.line(456,112,500,130,4,STEEL)
    s.add('</g>')
    # footpeg + brake pedal
    s.add(f'<g filter="url(#{s.uid}sh)"><rect x="388" y="404" width="56" height="10" rx="3" fill="{s.metal}" stroke="#20242a"/><path d="M360,392 L322,418" stroke="#8d96a3" stroke-width="6" stroke-linecap="round"/></g>')
    return s


def atv(uid,name,P,cfg):
    s=S(uid); common_defs(s,P)
    RC=(190,375); FC=(612,375); R=95
    ground(s,40,760)
    s.add(f'<g filter="url(#{s.uid}sh)">')
    # far side wheels (gives depth)
    for c in (RC,FC):
        s.add(f'<g opacity=".92" transform="translate(-30,-14)"><circle cx="{c[0]}" cy="{c[1]}" r="{R}" fill="#0b0c0e"/><circle cx="{c[0]}" cy="{c[1]}" r="{R-6}" fill="none" stroke="#1b1d22" stroke-width="12" stroke-dasharray="11 6"/><circle cx="{c[0]}" cy="{c[1]}" r="{R-30}" fill="#1d2025"/></g>')
    # rear
    s.add(f'<path d="M{RC[0]},{RC[1]-34} L330,392" stroke="#0c0d10" stroke-width="6"/>')
    wheel(s,*RC,R,66,disc_r=44,cal_ang=-120,cast=5,hub=18,rim_col=('#17181c','#3a3f48','#9aa3af'))
    s.tube(f'M{RC[0]},{RC[1]} L340,352',34,METAL)
    spring(s,300,246,322,350,w=36)
    # engine
    cs=s.lin([(0,'#e6eaef'),(.45,'#a7b0bc'),(1,'#4d5560')])
    s.add(f'<path d="M330,300 C390,284 470,284 520,296 C536,340 528,400 506,430 L350,440 C326,400 318,340 330,300 Z" fill="{cs}" stroke="#20242a" stroke-width="1.5"/>')
    s.add(f'<path d="M392,214 L476,204 L514,296 L402,304 Z" fill="{s.lin([(0,"#9aa3af"),(.5,"#59616d"),(1,"#2a2f37")])}" stroke="#20242a" stroke-width="1.5"/>')
    for i in range(7): s.add(f'<path d="M{398+i*1.5:.1f},{226+i*12} L{486+i*4:.1f},{216+i*12}" stroke="#14171c" stroke-width="3"/>')
    s.add(f'<circle cx="446" cy="372" r="46" fill="{s.metal}" stroke="#20242a" stroke-width="1.5"/><circle cx="446" cy="372" r="34" fill="none" stroke="#6e7783" stroke-width="2"/><circle cx="446" cy="372" r="10" fill="#2d323a"/>')
    s.add(f'<path d="M330,430 L520,420 L506,456 L350,462 Z" fill="{s.metal_d}" stroke="#20242a"/>')
    s.tube('M514,320 C560,350 548,410 480,430 C420,446 360,416 330,380',22,('#444b56','#8f99a6','#e1e6ec'))
    # frame
    s.tube('M540,210 C460,230 340,250 230,262',24,('#14161a','#2d3139','#6a717d'))
    s.tube('M540,230 C520,300 500,360 470,420',22,('#14161a','#2d3139','#6a717d'))
    # rear fender + tail light
    s.add(f'<path d="M62,300 C66,250 120,224 200,222 C262,220 322,226 352,252 C366,268 370,292 360,304 L338,298 C300,266 230,258 178,264 C130,270 98,288 84,310 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".5" stroke-width="1.3"/>')
    s.add('<path d="M72,296 C80,262 130,240 200,236 C250,234 306,238 336,258" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><rect x="60" y="284" width="9" height="20" rx="3" fill="#d6281f"/>')
    muffler(s,340,336,86,300,40)
    s.add(f'<path d="M196,232 C236,214 330,208 402,214 C434,218 444,232 432,246 L192,258 C176,254 180,240 196,232 Z" fill="{s.seat}" stroke="#000" stroke-opacity=".6" stroke-width="1.2"/>')
    s.add('<path d="M206,236 C260,222 340,218 410,224" stroke="#7c8491" stroke-opacity=".7" stroke-width="2" fill="none"/>')
    s.add(f'<path d="M404,214 C446,196 508,192 548,202 L566,238 C528,250 466,256 424,250 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".5" stroke-width="1.3"/>')
    s.add('<path d="M430,214 C470,204 516,204 546,214" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="500" cy="200" rx="22" ry="6" fill="#1d2025"/>')
    # front wheel + suspension
    wheel(s,*FC,R,66,disc_r=44,cal_ang=-60,cast=5,hub=18,rim_col=('#17181c','#3a3f48','#9aa3af'))
    s.line(500,392,FC[0],FC[1]+6,16,METAL); s.line(520,330,FC[0]-8,FC[1]-10,12,METAL)
    spring(s,534,236,596,350,w=38)
    s.line(540,222,534,238,18,BLACK)
    # nose / fender
    s.add(f'<path d="M478,254 C526,226 608,222 668,236 C710,250 728,292 712,328 C702,342 678,338 660,326 L536,308 C492,290 468,272 478,254 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".5" stroke-width="1.3"/>')
    s.add('<path d="M500,252 C550,234 612,232 664,244" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/>')
    s.add(f'<path d="M644,246 C676,248 700,262 706,290 L676,296 C668,274 656,260 644,256 Z" fill="{s.lin([(0,"#ffffff"),(.5,"#bfe9ff"),(1,"#6aa8d0")])}" stroke="#20242a" stroke-width="1.5"/>')
    s.add('<path d="M600,262 C620,262 634,270 640,284 L618,288 C614,278 608,272 600,270 Z" fill="#bfe9ff" stroke="#20242a" stroke-width="1.5"/>')
    s.add('<path d="M470,276 C520,300 560,322 600,332" stroke="#000" stroke-opacity=".25" stroke-width="10" fill="none" stroke-linecap="round"/>')
    # bars
    s.tube('M536,206 L560,120',22,BLACK)
    s.tube('M560,120 L486,132',14,BLACK)
    s.add('<rect x="470" y="124" width="30" height="16" rx="7" fill="#101114" transform="rotate(8 485 132)"/>')
    s.add(f'<path d="M470,104 C500,86 548,92 566,116 C540,104 502,106 484,122 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".6"/>')
    s.add(f'<rect x="552" y="96" width="46" height="26" rx="8" fill="#16181d"/><rect x="556" y="100" width="38" height="14" rx="5" fill="#2d6fa0" opacity=".7"/>')
    # nerf bar / footwell
    s.tube('M340,404 C400,430 500,430 560,400',16,BLACK)
    s.add(f'<rect x="382" y="396" width="110" height="12" rx="4" fill="{s.metal_d}" stroke="#14161a"/>')
    s.add('</g>')
    return s

def surron(uid,name,P,cfg):
    s=S(uid); common_defs(s,P)
    RC=(214,364); FC=(594,364); R=106
    ground(s,70,730)
    s.add(f'<g filter="url(#{s.uid}sh)">')
    s.add(f'<path d="M{RC[0]},{RC[1]-30} L396,384" stroke="#0c0d10" stroke-width="5"/><path d="M{RC[0]},{RC[1]+30} L396,420" stroke="#0c0d10" stroke-width="5"/>')
    wheel(s,*RC,R,82,disc_r=58,cal_ang=-125,spokes=32,hub=14)
    sw=s.lin([(0,'#e8ecf1'),(.4,'#aab3bf'),(1,'#59616d')])
    s.add(f'<path d="M{RC[0]},{RC[1]-12} C270,{RC[1]-22} 330,{RC[1]-30} 390,{RC[1]-36} L400,{RC[1]+18} C330,{RC[1]+18} 270,{RC[1]+14} {RC[0]},{RC[1]+12} Z" fill="{sw}" stroke="#2a2f37" stroke-width="1.2"/>')
    s.add(f'<path d="M{RC[0]+10},{RC[1]-10} C270,{RC[1]-20} 330,{RC[1]-28} 388,{RC[1]-34}" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none"/>')
    # shock
    spring(s,304,236,360,344,w=26,col=('#8a3a05','#ff8a1f','#ffd9a8'))
    # battery
    bat=s.lin([(0,'#c8cfd8'),(.3,'#8b95a2'),(1,'#3b424c')])
    s.add(f'<path d="M346,236 C396,222 452,222 482,236 C496,290 492,350 470,388 C440,402 392,402 362,392 C340,350 336,290 346,236 Z" fill="{bat}" stroke="#171a1f" stroke-width="1.6"/>')
    for i in range(5): s.add(f'<path d="M{366+i*22},250 L{372+i*22},380" stroke="#0f1115" stroke-width="2" opacity=".6"/>')
    s.add('<rect x="378" y="292" width="92" height="46" rx="6" fill="#14171c"/><path d="M432,298 L408,324 L424,324 L416,340 L446,310 L430,310 Z" fill="var(--a1,#ff7a14)"/>')
    # motor
    mot=s.lin([(0,'#c9d0d9'),(.5,'#808a97'),(1,'#3a414c')])
    s.add(f'<circle cx="408" cy="410" r="38" fill="{mot}" stroke="#171a1f" stroke-width="2"/><circle cx="408" cy="410" r="20" fill="#20242b"/><circle cx="408" cy="410" r="20" fill="none" stroke="var(--a1,#ff7a14)" stroke-width="3"/><circle cx="408" cy="410" r="7" fill="#aeb7c3"/>')
    # frame
    s.tube('M504,206 C470,210 420,222 352,240',26,('#6f7885','#b4bcc7','#f4f6f9'))
    s.tube('M512,226 C500,300 470,370 420,400',22,('#6f7885','#b4bcc7','#f4f6f9'))
    # seat & tail
    s.add(f'<path d="M126,230 C190,214 290,206 372,204 C394,204 404,214 392,224 C320,238 230,246 138,250 C120,248 116,236 126,230 Z" fill="{s.seat}" stroke="#000" stroke-opacity=".6" stroke-width="1.2"/>')
    s.add('<path d="M140,236 C220,220 300,212 380,210" stroke="#7c8491" stroke-opacity=".7" stroke-width="2" fill="none"/>')
    s.add(f'<path d="M100,222 C130,222 160,232 180,252 L120,256 C100,248 94,234 100,222 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".5"/><rect x="94" y="222" width="8" height="12" rx="2" fill="#d6281f"/>')
    s.add(f'<path d="M388,224 C430,208 474,206 506,214 C514,236 504,262 480,272 C446,262 412,246 388,224 Z" fill="{s.body}" stroke="#05060a" stroke-opacity=".5" stroke-width="1.2"/>')
    s.add('<path d="M404,224 C440,214 474,212 498,218" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>')
    wheel(s,*FC,R,82,disc_r=60,cal_ang=-70,spokes=32,hub=14)
    s.tube('M526,172 L590,350',20,('#2b2f37','#8d95a1','#f2f5f8'))
    s.tube('M566,262 L592,352',26,('#14161a','#3a3f48','#8f99a6'))
    s.add(f'<path d="M488,162 L532,150 L538,178 L494,194 Z" fill="{s.black}" stroke="#000"/>')
    arc=[(FC[0]+math.cos(math.radians(a))*128,FC[1]+math.sin(math.radians(a))*128) for a in range(214,296,4)]
    d='M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in arc)
    s.add(f'<path d="{d}" fill="none" stroke="#05060a" stroke-opacity=".6" stroke-width="14" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{s.body}" stroke-width="11" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round" transform="translate(-2,-3)"/>')
    numplate(s,520,126,82,64,'',rot=-6)
    s.add('<rect x="552" y="140" width="28" height="12" rx="5" fill="#d9f4ff" stroke="#20242a"/>')
    s.tube('M516,150 C504,132 486,124 458,124',12,BLACK)
    s.add('<rect x="436" y="114" width="34" height="16" rx="7" fill="#101114" transform="rotate(-8 452 122)"/>')
    s.add('</g>')
    s.add(f'<g filter="url(#{s.uid}sh)"><rect x="398" y="420" width="50" height="9" rx="3" fill="{s.metal}" stroke="#20242a"/></g>')
    return s

def finish(s,name,vars_=None):
    style=''
    if vars_: style=' style="'+';'.join(f'--{k}:{v}' for k,v in vars_.items())+'"'
    body=''.join(s.out)
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {VB_W} {VB_H}" role="img" aria-label="{name}" id="{s.uid}svg"{style}>'
         f'<defs>{"".join(s.defs)}</defs>{body}</svg>')
    return svg



def plastic(s,pts,fill,hl=None,stroke='#05060a',sop=.55):
    s.add(f'<polygon points="{pts_s(pts)}" fill="{fill}" stroke="{stroke}" stroke-opacity="{sop}" stroke-width="1.3" stroke-linejoin="round"/>')
    if hl: s.add(f'<polyline points="{pts_s(hl)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>')
def pts_s(p): return ' '.join(f'{x:.1f},{y:.1f}' for x,y in p)

def mx(uid,name,num,P,cfg):
    s=S(uid); common_defs(s,P); ev=cfg.get('ev')
    RC=(190,376); FC=(601,374); T=(490,160)
    ground(s,80,700)
    s.add(f'<g filter="url(#{s.uid}sh)">')
    rimc=cfg.get('rim',('#101114','#33373f','#7d8591'))
    # chain + rear wheel
    s.add(f'<path d="M190,354 L352,344" stroke="#0c0d10" stroke-width="4"/><path d="M190,398 L352,360" stroke="#0c0d10" stroke-width="4"/>')
    wheel(s,*RC,94,67,disc_r=32,cal_ang=-125,spokes=32,hub=10,rim_col=rimc)
    s.add('<circle cx="190" cy="376" r="22" fill="none" stroke="#262a31" stroke-width="5" stroke-dasharray="3 2.4"/>')
    # swingarm
    sw=s.lin([(0,'#eef1f5'),(.45,'#aab3bf'),(1,'#59616d')])
    s.add(f'<polygon points="190,368 336,318 348,342 190,388" fill="{sw}" stroke="#2a2f37" stroke-width="1.2" stroke-linejoin="round"/>')
    s.add('<polyline points="198,368 334,321" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" fill="none"/><circle cx="190" cy="376" r="7" fill="#cfd5dc" stroke="#2a2f37"/>')
    # shock
    s.line(298,228,300,252,14,BLACK)
    spring(s,299,250,311,322,w=22)
    s.line(311,322,338,346,7,STEEL); s.line(311,326,350,350,6,STEEL)
    if ev:
        bat=s.lin([(0,'#3e434d'),(.25,'#1b1e24'),(1,'#08090b')])
        s.add(f'<polygon points="352,230 448,222 466,316 456,336 388,350 352,344" fill="{bat}" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>')
        for i in range(6): s.add(f'<line x1="{372+i*14}" y1="236" x2="{376+i*14}" y2="338" stroke="#000" stroke-width="4" opacity=".7"/><line x1="{370+i*14}" y1="236" x2="{374+i*14}" y2="338" stroke="#434955" stroke-width="1"/>')
        s.add('<polyline points="354,232 448,224" stroke="#6a717d" stroke-width="2.2" fill="none"/><polygon points="352,300 462,290 464,306 354,318" fill="var(--a1,#ff7a14)"/><polyline points="352,300 462,290" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none"/>')
        mot=s.lin([(0,'#cdd4dc'),(.5,'#808a97'),(1,'#3a414c')])
        s.add(f'<circle cx="352" cy="346" r="28" fill="{mot}" stroke="#171a1f" stroke-width="2"/>')
        for i in range(16):
            a=math.radians(i*22.5); s.add(f'<line x1="{352+math.cos(a)*12:.1f}" y1="{346+math.sin(a)*12:.1f}" x2="{352+math.cos(a)*27:.1f}" y2="{346+math.sin(a)*27:.1f}" stroke="#2a2f37" stroke-width="1.5"/>')
        s.add('<circle cx="352" cy="346" r="12" fill="#20242b"/><circle cx="352" cy="346" r="12" fill="none" stroke="var(--a1,#ff7a14)" stroke-width="2.5"/><circle cx="352" cy="346" r="4" fill="#aeb7c3"/>')
        s.add(f'<polygon points="372,364 452,356 448,376 380,380" fill="{s.metal_d}" stroke="#20242a" stroke-linejoin="round"/>')
    else:
        cs=s.lin([(0,'#e6eaef'),(.45,'#a7b0bc'),(1,'#4d5560')])
        s.add(f'<polygon points="340,302 432,292 450,326 442,352 354,360 336,334" fill="{cs}" stroke="#20242a" stroke-width="1.4" stroke-linejoin="round"/>')
        cyl=s.lin([(0,'#9aa3af'),(.5,'#59616d'),(1,'#2a2f37')])
        s.add(f'<polygon points="396,214 452,208 470,294 404,300" fill="{cyl}" stroke="#20242a" stroke-width="1.4"/>')
        for i in range(6): s.add(f'<line x1="{400+i*2}" y1="{232+i*11}" x2="{462+i*2.4}" y2="{226+i*11}" stroke="#14171c" stroke-width="2.6"/><line x1="{400+i*2}" y1="{230+i*11}" x2="{462+i*2.4}" y2="{224+i*11}" stroke="#aeb7c3" stroke-width="1" opacity=".8"/>')
        s.add(f'<circle cx="408" cy="330" r="24" fill="{s.metal}" stroke="#20242a" stroke-width="1.4"/><circle cx="408" cy="330" r="17" fill="none" stroke="#6e7783" stroke-width="1.6"/><circle cx="408" cy="330" r="6" fill="#2d323a"/>')
        for i in range(6):
            a=math.radians(i*60+10); s.add(f'<circle cx="{408+math.cos(a)*20:.1f}" cy="{330+math.sin(a)*20:.1f}" r="2" fill="#2d323a"/>')
        s.add(f'<circle cx="352" cy="340" r="15" fill="{s.metal}" stroke="#20242a" stroke-width="1.3"/><circle cx="352" cy="340" r="7" fill="#6e7783" opacity=".6"/>')
        s.add(f'<polygon points="346,354 448,348 444,372 356,376" fill="{s.metal_d}" stroke="#20242a" stroke-width="1.2" stroke-linejoin="round"/><polyline points="350,356 446,350" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" fill="none"/>')
        s.tube('M464,244 C502,252 512,298 474,320 C440,338 394,326 352,296',12,('#444b56','#8f99a6','#e1e6ec'))
    # frame spar
    s.tube('M494,190 C460,206 400,262 342,326',17,('#6f7885','#b4bcc7','#f4f6f9'))
    s.tube('M498,206 C496,250 480,300 456,334',13,('#6f7885','#b4bcc7','#f4f6f9'))
    # ---- front wheel
    wheel(s,*FC,96,74,disc_r=36,cal_ang=-70,spokes=36,hub=10,rim_col=rimc)
    # ---- rear body (slim, angular)
    sd=s.seat
    if not ev:
        mu=s.lin([(0,"#f4f6f9"),(.3,"#c3cbd5"),(.7,"#7c8693"),(1,"#c9d0d9")])
        cap=s.lin([(0,"#3b4049"),(.4,"#1a1c21"),(1,"#0b0c0e")])
        # slim silencer with angled cut end
        s.add(f'<polygon points="344,284 228,258 226,282 346,306" fill="{mu}" stroke="#1a1d22" stroke-width="1.2" stroke-linejoin="round"/>')
        s.add(f'<polygon points="244,262 214,255 212,279 242,285" fill="{cap}" stroke="#000" stroke-width="1"/><polyline points="240,261 346,285" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" fill="none"/><line x1="276" y1="268" x2="276" y2="292" stroke="#323740" stroke-width="3"/>')
    plastic(s,[(232,222),(338,216),(352,244),(302,262),(250,256)],s.body,hl=[(234,223),(338,217)])
    plastic(s,[(244,228),(326,224),(336,243),(298,254),(256,248)],s.white,stroke='#7d8591',sop=.9)
    s.add(f'<text x="292" y="246" transform="rotate(-4 292 240)" text-anchor="middle" font-family="Impact,Haettenschweiler,Arial Black,sans-serif" font-weight="900" font-size="22" fill="#16181d">{num}</text>')
    plastic(s,[(98,186),(150,194),(214,208),(226,228),(190,228),(142,212)],s.body,hl=[(100,187),(150,195),(212,209)])
    s.add('<rect x="94" y="186" width="7" height="12" rx="2" fill="#d6281f"/>')
    plastic(s,[(204,214),(230,203),(340,198),(350,206),(338,218),(238,228),(206,224)],sd,stroke='#000',sop=.7)
    for i in range(10): s.add(f'<line x1="{240+i*10}" y1="{216-i*.4}" x2="{246+i*10}" y2="{204-i*.4}" stroke="#fff" stroke-opacity=".07" stroke-width="2.5"/>')
    s.add('<polyline points="232,206 340,201" stroke="#7c8491" stroke-opacity=".8" stroke-width="1.8" fill="none"/>')
    # ---- tank / shroud (angular)
    plastic(s,[(336,203),(392,191),(452,177),(486,168),(498,177),(498,202),(490,228),(476,256),(452,268),(428,254),(400,240),(370,226),(342,218)],s.body,hl=[(338,204),(392,192),(452,178),(486,169)])
    s.add(f'<polygon points="428,254 452,268 476,256 490,228 470,238 446,246" fill="#000" opacity=".22"/>')
    for i in range(4): s.add(f'<polygon points="{448+i*9},{236+i*3} {455+i*9},{234+i*3} {457+i*9},{244+i*3} {450+i*9},{246+i*3}" fill="#000" opacity=".4"/>')
    s.add(f'<polygon points="372,226 418,206 438,208 396,232" fill="{cfg.get("stripe","#ffffff")}" opacity=".92"/><polygon points="404,238 450,214 462,218 420,246" fill="{cfg.get("stripe","#ffffff")}" opacity=".7"/>')
    s.add('<ellipse cx="432" cy="182" rx="16" ry="5" fill="#1d2025"/><ellipse cx="432" cy="181" rx="16" ry="4.2" fill="#6d7581"/><ellipse cx="432" cy="180.5" rx="8" ry="2.2" fill="#15171b"/>')
    # ---- fork
    fk=cfg.get('fork',GOLD)
    s.tube('M503,188 L560,296',15,('#2b2f37','#8d95a1','#f2f5f8'))
    s.tube('M557,290 L601,374',19,fk)
    s.add('<polygon points="548,276 572,290 566,302 542,288" fill="#14161a" transform="rotate(-2 556 290)"/>')
    s.add(f'<polygon points="588,360 616,366 612,386 586,378" fill="{s.metal}" stroke="#20242a" stroke-linejoin="round"/>')
    s.add(f'<polygon points="476,152 512,140 518,166 482,178" fill="{s.black}" stroke="#000" stroke-linejoin="round"/><polygon points="486,184 516,190 518,208 490,204" fill="{s.black}" stroke="#000" stroke-linejoin="round"/>')
    # fender
    arc=[(FC[0]+math.cos(math.radians(a))*114,FC[1]+math.sin(math.radians(a))*114) for a in range(212,300,6)]
    d='M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in arc)
    s.add(f'<path d="{d}" fill="none" stroke="#05060a" stroke-opacity=".6" stroke-width="10" stroke-linejoin="miter"/><path d="{d}" fill="none" stroke="{s.body}" stroke-width="8" stroke-linejoin="miter"/><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" transform="translate(-1.5,-3)"/>')
    ex,ey=arc[-1]; s.add(f'<polygon points="{ex-3:.1f},{ey-4:.1f} {ex+22:.1f},{ey+8:.1f} {ex+16:.1f},{ey+20:.1f} {ex-6:.1f},{ey+6:.1f}" fill="{s.body}" stroke="#05060a" stroke-opacity=".55"/>')
    # plate, bars
    s.add(f'<g transform="translate(498,116) rotate(-8)"><rect width="74" height="56" rx="6" fill="#1a1c20"/><rect x="2" y="2" width="70" height="52" rx="5" fill="{s.white}"/><text x="37" y="41" text-anchor="middle" font-family="Impact,Haettenschweiler,Arial Black,sans-serif" font-weight="900" font-size="34" fill="#15171b">{cfg.get("plate",num)}</text></g>')
    s.tube('M490,152 C486,136 470,126 442,126',9,BLACK)
    s.add('<rect x="424" y="119" width="28" height="13" rx="5.5" fill="#101114"/><rect x="428" y="121" width="20" height="3" rx="1.5" fill="#4c525d"/>')
    plastic(s,[(440,110),(470,98),(500,104),(494,116),(468,112)],s.body,hl=[(442,110),(470,99),(498,105)])
    s.line(452,127,486,136,3,STEEL)
    s.add('</g>')
    s.add(f'<g filter="url(#{s.uid}sh)"><rect x="396" y="366" width="42" height="7" rx="2" fill="{s.metal}" stroke="#20242a"/><line x1="348" y1="352" x2="318" y2="372" stroke="#8d96a3" stroke-width="5" stroke-linecap="round"/></g>')
    return s

def surron(uid,name,P,cfg):
    s=S(uid); common_defs(s,P)
    RC=(215,382); FC=(557,382); R=88
    ground(s,100,670)
    s.add(f'<g filter="url(#{s.uid}sh)">')
    s.add('<path d="M215,364 L388,340" stroke="#0c0d10" stroke-width="4"/><path d="M215,400 L388,364" stroke="#0c0d10" stroke-width="4"/>')
    wheel(s,*RC,R,62,disc_r=30,cal_ang=-125,spokes=32,hub=9)
    sw=s.lin([(0,'#eef1f5'),(.45,'#aab3bf'),(1,'#59616d')])
    s.add(f'<polygon points="215,372 370,322 384,348 215,392" fill="{sw}" stroke="#2a2f37" stroke-width="1.2" stroke-linejoin="round"/><polyline points="224,372 366,326" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" fill="none"/>')
    s.add('<circle cx="215" cy="382" r="7" fill="#cfd5dc" stroke="#2a2f37"/>')
    spring(s,316,262,332,334,w=20,col=('#8a3a05','#ff8a1f','#ffd9a8'))
    bat=s.lin([(0,'#c8cfd8'),(.3,'#8b95a2'),(1,'#3b424c')])
    s.add(f'<polygon points="338,236 414,228 430,316 420,336 356,342 340,300" fill="{bat}" stroke="#171a1f" stroke-width="1.5" stroke-linejoin="round"/>')
    for i in range(4): s.add(f'<line x1="{356+i*18}" y1="240" x2="{360+i*18}" y2="336" stroke="#0f1115" stroke-width="2" opacity=".55"/>')
    s.add('<polygon points="366,276 412,272 414,306 370,310" fill="#14171c"/><polygon points="394,278 380,294 390,294 384,306 402,288 392,288" fill="var(--a1,#ff7a14)"/>')
    mot=s.lin([(0,'#c9d0d9'),(.5,'#808a97'),(1,'#3a414c')])
    s.add(f'<circle cx="386" cy="360" r="24" fill="{mot}" stroke="#171a1f" stroke-width="2"/><circle cx="386" cy="360" r="13" fill="#20242b"/><circle cx="386" cy="360" r="13" fill="none" stroke="var(--a1,#ff7a14)" stroke-width="2.5"/><circle cx="386" cy="360" r="4" fill="#aeb7c3"/>')
    s.tube('M452,196 C420,206 374,222 340,246',15,('#6f7885','#b4bcc7','#f4f6f9'))
    s.tube('M458,214 C450,270 430,320 400,346',13,('#6f7885','#b4bcc7','#f4f6f9'))
    plastic(s,[(130,236),(180,224),(330,218),(420,214),(428,222),(330,236),(180,246),(136,246)],s.seat,stroke='#000',sop=.7)
    s.add('<polyline points="150,232 330,222 418,218" stroke="#7c8491" stroke-opacity=".8" stroke-width="1.8" fill="none"/>')
    plastic(s,[(112,226),(156,226),(176,244),(128,248)],s.body,hl=[(114,227),(156,227)])
    s.add('<rect x="108" y="226" width="7" height="11" rx="2" fill="#d6281f"/>')
    plastic(s,[(418,214),(450,202),(472,206),(470,232),(446,244),(424,232)],s.body,hl=[(420,214),(450,203),(470,207)])
    wheel(s,*FC,R,62,disc_r=30,cal_ang=-70,spokes=32,hub=9)
    s.tube('M470,196 L520,306',13,('#2b2f37','#8d95a1','#f2f5f8'))
    s.tube('M516,298 L557,382',16,('#14161a','#3a3f48','#8f99a6'))
    s.add(f'<polygon points="440,176 474,166 480,190 446,198" fill="{s.black}" stroke="#000" stroke-linejoin="round"/>')
    arc=[(FC[0]+math.cos(math.radians(a))*104,FC[1]+math.sin(math.radians(a))*104) for a in range(212,300,6)]
    d='M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in arc)
    s.add(f'<path d="{d}" fill="none" stroke="#05060a" stroke-opacity=".6" stroke-width="9"/><path d="{d}" fill="none" stroke="#1f2227" stroke-width="7"/><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.6" transform="translate(-1.5,-3)"/>')
    s.add(f'<g transform="translate(468,126) rotate(-8)"><rect width="62" height="46" rx="6" fill="#1a1c20"/><rect x="2" y="2" width="58" height="42" rx="5" fill="{s.white}"/><rect x="20" y="14" width="22" height="9" rx="4" fill="#d9f4ff" stroke="#20242a"/></g>')
    s.tube('M456,172 C450,154 436,146 412,146',9,BLACK)
    s.add('<rect x="394" y="139" width="28" height="13" rx="5.5" fill="#101114"/>')
    s.add('</g>')
    s.add(f'<g filter="url(#{s.uid}sh)"><rect x="372" y="388" width="40" height="7" rx="2" fill="{s.metal}" stroke="#20242a"/></g>')
    return s

BLUE=('#9fd0ff','#2f7bff','#1747c9','#0c2a80')
RED=('#ffb09c','#ff3b2a','#c4141c','#7a0a12')
WHITE=('#ffffff','#eceff4','#b9c1cd','#7b8595')
BLK=('#8a93a2','#454b57','#272b34','#12151a')
ORG=('#ffd08a','#ff8a1f','#d9560a','#8f3306')
YEL=('#fff3a0','#ffd21f','#e0a400','#8a5a00')
GRN=('#b6ff9a','#4ccc2a','#2a8f14','#14540a')
LIME=('#f2ffb0','#c8ff2a','#8fd60a','#4c8a00')
def cw(name,P,a1=None):
    d={'p0':P[0],'p1':P[1],'p2':P[2],'p3':P[3]}
    if a1: d['a1']=a1
    return {'name':name,'vars':d}
BIKES=[
 dict(id='yz450f',title='Yamaha YZ450F',sub='Кроссовый мотоцикл · 450 см³',desc='Кроссовый (мотокросс) байк с большим ходом подвески: высокая золотая вилка, длинный амортизатор, 21/19 колёса.',tags=['450 см³','4-тактный','мотокросс'],
      fn=lambda: mx('a','Yamaha YZ450F','450',BLUE,{'muf':28}),cws=[cw('Синий',BLUE),cw('Чёрный',BLK),cw('Жёлтый',YEL)]),
 dict(id='crf250r',title='Honda CRF250R',sub='Кроссовый мотоцикл · 250 см³',desc='Лёгкий кроссовый 250-й: красный пластик, серебристая вилка, высокий клиренс и длинные ходы подвески.',tags=['250 см³','4-тактный','мотокросс'],
      fn=lambda: mx('b','Honda CRF250R','250',RED,{'muf':26,'fork':('#3c434e','#99a3b0','#eef1f5')}),cws=[cw('Красный',RED),cw('Зелёный',GRN),cw('Оранжевый',ORG)]),
 dict(id='raptor700',title='Yamaha Raptor 700',sub='Спортивный квадроцикл · 700 см³',desc='Спортивный ATV: широкие шины, пружинные амортизаторы на всех колёсах, двойные фары, мощный одноцилиндровый мотор.',tags=['700 см³','квадроцикл','ATV'],
      fn=lambda: atv('c','Yamaha Raptor 700',BLUE,{}),cws=[cw('Синий',BLUE),cw('Белый',WHITE),cw('Чёрный',BLK)]),
 dict(id='sur-ron-light-bee',title='Sur-Ron Light Bee',sub='Электро-эндуро · 6 кВт',desc='Лёгкий электрический эндуро-байк: большой съёмный аккумулятор в раме, цепной привод, компактная рама.',tags=['электро','~6 кВт','эндуро'],
      fn=lambda: surron('d','Sur-Ron Light Bee',BLK,{}),cws=[cw('Чёрный',BLK,'#ff7a14'),cw('Белый',WHITE,'#2f7bff'),cw('Оранжевый',ORG,'#ffffff')]),
 dict(id='stark-varg',title='Stark Varg',sub='Электро-мотокросс',desc='Электрический кроссовый байк: корпус аккумулятора вместо двигателя и выхлопа, мотор у маятника, мощный разгон.',tags=['электро','мотокросс','80 л.с.'],
      fn=lambda: mx('e','Stark Varg','',WHITE,{'ev':True,'fork':('#14161a','#3a3f48','#9aa3af')}),cws=[cw('Белый',WHITE,'#ff7a14'),cw('Чёрный',BLK,'#ff7a14'),cw('Лайм',LIME,'#ffffff')]),
]
if __name__=='__main__':
    os.makedirs('art/svg',exist_ok=True)
    cards=[]
    for b in BIKES:
        svg=finish(b['fn'](),b['title'],b['cws'][0]['vars'])
        open(f"art/svg/{b['id']}.svg",'w').write(svg)
        cards.append((b,svg))
    html=open('tools/page_template.html').read()
    items=''
    for b,svg in cards:
        chips=''.join(f'<button class="chip" data-vars=\'{json.dumps(c["vars"])}\' aria-pressed="{str(i==0).lower()}">{c["name"]}</button>' for i,c in enumerate(b['cws']))
        items+=f'<article class="card"><div class="stage">{svg}</div><div class="info"><h2>{b["title"]}</h2><p class="sub">{b["sub"]}</p><p>{b["desc"]}</p><div class="tags">{"".join("<span>"+x+"</span>" for x in b["tags"])}</div><div class="chips" role="group" aria-label="Цвет">{chips}</div><a class="dl" href="art/svg/{b["id"]}.svg" download>Скачать SVG</a></div></article>'
    open('bikes-realistic.html','w').write(html.replace('<!--CARDS-->',items))
    print('ok')
