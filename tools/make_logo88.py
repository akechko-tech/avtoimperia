import math,random
from playwright.sync_api import sync_playwright
C=512;CY=528
P=lambda r,a,cx=C,cy=CY:(cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a)))
K='#2b1206'
DEF='''<defs>
<radialGradient id="bgN" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#1d3a66"/><stop offset=".6" stop-color="#0f2140"/><stop offset="1" stop-color="#081226"/></radialGradient>
<radialGradient id="bgR" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#b3202a"/><stop offset=".6" stop-color="#7a1220"/><stop offset="1" stop-color="#3f0812"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c0"/><stop offset=".3" stop-color="#f2c65a"/><stop offset=".62" stop-color="#b97a1e"/><stop offset=".8" stop-color="#e9b84e"/><stop offset="1" stop-color="#7c4a10"/></linearGradient>
<linearGradient id="gold2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d2"/><stop offset=".45" stop-color="#e9b346"/><stop offset="1" stop-color="#8a5612"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101c45"/><stop offset=".45" stop-color="#2c2a6b"/><stop offset=".72" stop-color="#7a3c82"/><stop offset=".9" stop-color="#d9788a"/></linearGradient>
<radialGradient id="moon" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#ffe6a8"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9cdea"/></linearGradient>
<linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0503a"/><stop offset=".55" stop-color="#c2211f"/><stop offset="1" stop-color="#7a0e14"/></linearGradient>
<linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff4b8" stop-opacity=".9"/><stop offset="1" stop-color="#fff4b8" stop-opacity="0"/></linearGradient>
<linearGradient id="fir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8a57"/><stop offset="1" stop-color="#0f4a35"/></linearGradient>
<clipPath id="disc"><circle cx="512" cy="528" r="286"/></clipPath>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#02060f" flood-opacity=".6"/></filter>
</defs>'''
def rays(col,n=24):
    o=''
    for i in range(0,n,2):
        a=i*360/n;x1,y1=P(900,a-7.5);x2,y2=P(900,a+7.5);o+=f'<path d="M{C} {CY}L{x1:.0f} {y1:.0f}L{x2:.0f} {y2:.0f}Z" fill="{col}"/>'
    return o
def flakes(seed,n,r0,r1,clip=False):
    R=random.Random(seed);o=''
    for i in range(n):
        if clip:x,y=P(R.uniform(0,270),R.uniform(0,360));
        else:x,y=R.uniform(30,994),R.uniform(30,994)
        if not clip and math.hypot(x-C,y-CY)<400:continue
        o+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.uniform(r0,r1):.1f}" fill="#fff" opacity="{R.uniform(.55,1):.2f}"/>'
    return o
def firtree(x,y,h,snow=True):
    w=h*.62;o=''
    for k in range(3):
        yy=y-h*(.0+.3*k);ww=w*(1-.25*k);hh=h*.46
        o+=f'<path d="M{x-ww/2:.0f} {yy:.0f}L{x:.0f} {yy-hh:.0f}L{x+ww/2:.0f} {yy:.0f}Z" fill="#12403f"/>'
        if snow:o+=f'<path d="M{x-ww*.2:.0f} {yy-hh*.6:.0f}L{x:.0f} {yy-hh:.0f}L{x+ww*.2:.0f} {yy-hh*.6:.0f}Q{x:.0f} {yy-hh*.45:.0f} {x-ww*.2:.0f} {yy-hh*.6:.0f}Z" fill="#eaf2ff"/>'
    return o
def wheel(cx,cy,R):
    o=f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="#12131c" stroke="{K}" stroke-width="5"/><circle cx="{cx}" cy="{cy}" r="{R-15}" fill="#3a1a22" stroke="url(#gold2)" stroke-width="9"/>'
    for i in range(12):
        x,y=P(R-19,i*30+8,cx,cy);o+=f'<path d="M{cx} {cy}L{x:.1f} {y:.1f}" stroke="#f2c65a" stroke-width="4.5"/>'
    return o+f'<circle cx="{cx}" cy="{cy}" r="13" fill="url(#gold2)" stroke="{K}" stroke-width="4"/>'
def tree_on_car(x,y):
    # ёлка в кузове, чуть завалена назад ветром
    o=f'<g transform="rotate(-14 {x} {y})">'
    for k,(w,h) in enumerate(((150,70),(120,62),(88,56))):
        yy=y-42*k
        o+=f'<path d="M{x-w/2} {yy}L{x} {yy-h}L{x+w/2} {yy}Q{x} {yy+12} {x-w/2} {yy}Z" fill="url(#fir)" stroke="#0a2e22" stroke-width="5" stroke-linejoin="round"/>'
    for bx,by,c in((-38,-10,'#ffd23f'),(22,-18,'#ff5a4a'),(-12,-56,'#8fd3ff'),(26,-62,'#ffd23f'),(-4,-100,'#ff5a4a')):o+=f'<circle cx="{x+bx}" cy="{y+by}" r="9" fill="{c}" stroke="#0a2e22" stroke-width="3"/>'
    sx,sy=x,y-150
    st=' '.join(f'{sx+ (24 if i%2==0 else 10)*math.cos(math.radians(-90+i*36)):.1f},{sy+(24 if i%2==0 else 10)*math.sin(math.radians(-90+i*36)):.1f}' for i in range(10))
    return o+f'<polygon points="{st}" fill="#ffe27a" stroke="{K}" stroke-width="4" stroke-linejoin="round"/></g>'
def car():
    gy=706
    o=f'<path d="M716 596L1010 540V690L716 632Z" fill="url(#beam)"/>'
    o+=f'<ellipse cx="520" cy="{gy+8}" rx="250" ry="16" fill="#5a6f9c" opacity=".45"/>'
    o+=tree_on_car(352,590)
    # подарки
    o+=f'<rect x="292" y="560" width="46" height="40" fill="#ffd23f" stroke="{K}" stroke-width="5"/><path d="M315 560V600M292 578H338" stroke="#c2211f" stroke-width="7"/>'
    # кузов
    o+=f'<path d="M270 660Q268 606 322 596L420 590Q436 548 478 548L500 560L676 574Q708 578 708 606V664Q708 676 694 676H288Q270 676 270 660Z" fill="url(#red)" stroke="{K}" stroke-width="7" stroke-linejoin="round"/>'
    o+=f'<path d="M290 624Q296 606 326 604L420 598" fill="none" stroke="#ffb09a" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
    o+=''.join(f'<path d="M{x} 592L{x-10} 630" stroke="{K}" stroke-width="5" stroke-linecap="round"/>' for x in range(590,672,20))
    o+=f'<rect x="690" y="572" width="26" height="100" rx="6" fill="url(#gold)" stroke="{K}" stroke-width="6"/><circle cx="724" cy="612" r="17" fill="#fff6c8" stroke="{K}" stroke-width="6"/>'
    o+=f'<path d="M300 668H640" stroke="url(#gold2)" stroke-width="10" stroke-linecap="round"/>'
    # номер-M
    o+=f'<circle cx="540" cy="622" r="30" fill="#fff6e0" stroke="{K}" stroke-width="6"/><path d="M521 640V604H533L540 617L547 604H559V640H548V623L540 636L532 623V640Z" fill="#c2211f"/>'
    # гонщик
    o+=f'<path d="M446 560Q470 548 498 562" fill="none" stroke="{K}" stroke-width="7" stroke-linecap="round"/>'
    o+=f'<path d="M418 596Q414 540 452 534Q486 540 484 596Z" fill="#6b3d1e" stroke="{K}" stroke-width="6"/>'
    o+=f'<path d="M430 548Q370 520 300 548Q356 548 420 570Z" fill="#ffffff" stroke="{K}" stroke-width="5" stroke-linejoin="round"/>'
    o+=f'<circle cx="456" cy="508" r="30" fill="#f1c39c" stroke="{K}" stroke-width="6"/>'
    o+=f'<path d="M462 498H492V514H462Z" fill="#2a3140" stroke="{K}" stroke-width="5"/><path d="M428 504H462" stroke="{K}" stroke-width="7"/>'
    o+=f'<path d="M424 498Q426 462 462 462Q486 464 490 484L424 500Z" fill="#d6281f" stroke="{K}" stroke-width="6" stroke-linejoin="round"/><path d="M430 474Q396 462 372 486" fill="none" stroke="{K}" stroke-width="20" stroke-linecap="round"/><path d="M430 474Q396 462 372 486" fill="none" stroke="#d6281f" stroke-width="10" stroke-linecap="round"/><circle cx="368" cy="490" r="14" fill="#fff" stroke="{K}" stroke-width="5"/>'
    o+=f'<path d="M422 500Q456 486 494 490" fill="none" stroke="{K}" stroke-width="18" stroke-linecap="round"/><path d="M422 500Q456 486 494 490" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'
    o+=wheel(360,656,60)+wheel(640,656,60)
    # снежная пыль
    for x,y,r in((262,690,26),(232,676,18),(212,694,14),(286,704,18)):o+=f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".92"/>'
    o+=''.join(f'<path d="M{150+i*8} {610+i*26}H{240-i*6}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>' for i in range(3))
    return o
def plane(x,y,s=1):
    return f'<g transform="translate({x} {y}) scale({s}) rotate(-10)" fill="#1a1f45"><path d="M-70 -4H60Q84 -2 60 10H-40L-78 -22H-66Z"/><rect x="-30" y="-30" width="74" height="9" rx="4"/><rect x="-26" y="12" width="66" height="8" rx="4"/><path d="M-12 -24V14M26 -24V14" stroke="#1a1f45" stroke-width="5"/><path d="M82 -26V30" stroke="#1a1f45" stroke-width="5" stroke-linecap="round"/><circle cx="10" cy="28" r="9"/></g>'
def scene():
    o='<g clip-path="url(#disc)"><rect x="200" y="220" width="640" height="640" fill="url(#sky)"/>'
    o+=f'<circle cx="610" cy="430" r="230" fill="url(#halo)"/><circle cx="610" cy="430" r="118" fill="url(#moon)"/><circle cx="574" cy="400" r="16" fill="#f3d99a" opacity=".5"/><circle cx="650" cy="470" r="24" fill="#f3d99a" opacity=".4"/>'
    o+=plane(560,392,1.15)
    o+='<path d="M200 640Q330 560 470 620Q620 560 840 640V860H200Z" fill="#8ea7d6"/>'
    o+=firtree(266,640,120)+firtree(770,636,140)+firtree(718,640,84)+firtree(322,636,70)
    o+='<path d="M200 700Q360 668 520 690Q700 664 840 698V860H200Z" fill="url(#snow)"/>'
    o+=flakes(7,40,2.5,6,True)+car()+'</g>'
    return o
def wreath():
    o='';R=random.Random(3)
    for s in(1,-1):
        for i in range(34):
            a=103+i*4.35;aa=a if s==1 else 180-a
            for side,rr in((1,372),(-1,352)):
                if side==-1 and i%2:continue
                x,y=P(rr+R.uniform(-3,3),aa);rot=aa+90*s+side*s*34+(180 if s==-1 else 0)
                col=('#2f8a57','#1f6b45','#3d9f66')[(i+side)%3]
                o+=f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="27" ry="8.5" fill="{col}" stroke="#0a2e22" stroke-width="2.5" transform="rotate({rot:.1f} {x:.1f} {y:.1f})"/>'
        for a,c,r in((118,'#e63a2e',17),(148,'#ffd23f',14),(176,'#e63a2e',16),(204,'#8fd3ff',13),(230,'#ffd23f',15)):
            aa=a if s==1 else 180-a;x,y=P(364,aa)
            o+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" stroke="{K}" stroke-width="4"/><circle cx="{x-r*.3:.1f}" cy="{y-r*.3:.1f}" r="{r*.3:.1f}" fill="#fff" opacity=".8"/>'
    return o
def ring():
    o=f'<circle cx="{C}" cy="{CY}" r="312" fill="none" stroke="{K}" stroke-width="62"/><circle cx="{C}" cy="{CY}" r="312" fill="none" stroke="url(#gold)" stroke-width="50"/><circle cx="{C}" cy="{CY}" r="289" fill="none" stroke="#5a360c" stroke-width="6"/><circle cx="{C}" cy="{CY}" r="333" fill="none" stroke="#fff6d2" stroke-width="3" opacity=".7"/>'
    for i in range(24):
        x,y=P(312,i*15+7.5);o+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="#fff6d2" stroke="#7c4a10" stroke-width="2"/>'
    return o
CROWN=f'''<g transform="translate(512 176) scale(.92)" stroke="{K}" stroke-width="8" stroke-linejoin="round"><path d="M-84 40L-100 -58L-50 -10L0 -92L50 -10L100 -58L84 40Z" fill="url(#gold)"/><rect x="-90" y="32" width="180" height="32" rx="10" fill="url(#gold2)"/><circle cx="-100" cy="-64" r="14" fill="url(#gold2)"/><circle cy="-100" r="17" fill="#e8372a"/><circle cx="100" cy="-64" r="14" fill="url(#gold2)"/><circle cx="-44" cy="48" r="8" fill="#e8372a" stroke-width="4"/><circle cy="48" r="8" fill="#8fd3ff" stroke-width="4"/><circle cx="44" cy="48" r="8" fill="#e8372a" stroke-width="4"/><path d="M-96 34Q-60 14 -30 30Q0 12 30 30Q60 14 96 34L92 44Q60 30 30 44Q0 28 -30 44Q-60 30 -92 44Z" fill="#fff" stroke-width="4"/></g>'''
BOW=f'''<g stroke="{K}" stroke-width="6" stroke-linejoin="round"><path d="M512 846L440 800Q420 846 446 884Z" fill="#e63a2e"/><path d="M512 846L584 800Q604 846 578 884Z" fill="#e63a2e"/><path d="M500 856L462 940L492 928L512 952L532 928L562 940L524 856Z" fill="#c2211f"/><circle cx="512" cy="850" r="24" fill="url(#gold2)"/></g>'''
def art(wr=True,fl=True):
    return (flakes(11,90,4,9) if fl else '')+'<g filter="url(#sh)">'+(wreath() if wr else '')+ring()+scene()+CROWN+(BOW if wr else '')+'</g>'
def bgd(bg='N'):return f'<rect width="1024" height="1024" fill="url(#bg{bg})"/>'+rays('#ffffff0d' if bg=='N' else '#ffd27a14')
SAFE='<g transform="translate(512 512) scale(.74) translate(-512 -511)">'
def icon(bg='N',wr=True):return bgd(bg)+SAFE+art(wr)+'</g>'
MONO=SAFE+f'''<g fill="none" stroke="#000"><circle cx="512" cy="528" r="312" stroke-width="44"/></g><g fill="#000"><path d="M428 236L412 138L462 186L512 104L562 186L612 138L596 236Z"/><path d="M270 660Q268 606 322 596L420 590Q436 548 478 548L500 560L676 574Q708 578 708 606V664Q708 676 694 676H288Q270 676 270 660Z"/><circle cx="456" cy="508" r="34"/><path d="M300 590L352 440L404 590Z"/><circle cx="360" cy="656" r="64"/><circle cx="640" cy="656" r="64"/><circle cx="640" cy="400" r="70"/></g><g fill="#fff"><circle cx="360" cy="656" r="30"/><circle cx="640" cy="656" r="30"/></g></g>'''
V=[('А · синяя ночь',icon('N')),('Б · красный фон',icon('R'))]
if __name__=='__main__':
    cells=''
    for i,(n,s) in enumerate(V):
        open(f'{i}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{DEF}{s}</svg>')
        sv=lambda w,k=0:f'<svg width="{w}" height="{w}" viewBox="174 174 676 676" style="border-radius:{50 if k else 22.5}%"><svg viewBox="0 0 1024 1024" x="0" y="0" width="1024" height="1024">{DEF if w>400 and i==0 else ""}{s}</svg></svg>'
        cells+=f'<div class=c><div class=r>{sv(520)}<div>{sv(96)}<br>{sv(96,1)}<br>{sv(48)}</div></div><p>{n}</p></div>'
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page(viewport={'width':690,'height':900},device_scale_factor=1.5)
        pg.set_content('<style>*{margin:0}body{background:#eceff4;font:24px "DejaVu Sans",Arial;color:#18202e;padding:20px}.r{display:flex;align-items:flex-end;gap:14px}.c{margin-bottom:22px}p{margin-top:8px;font-weight:bold}</style>'+cells)
        pg.screenshot(path='sheet.png',full_page=True)
        pg.set_viewport_size({'width':1024,'height':1024})
        for n,s in(('full',icon('N')),('bg',bgd('N')),('fg',SAFE+art()+'</g>'),('mono',MONO),('menu',art(True,False))):
            vb='60 40 904 944' if n=='menu' else '0 0 1024 1024'
            sv=f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="{vb}">{DEF}{s}</svg>';open(n+'.svg','w').write(sv)
            pg.set_content('<style>*{margin:0}svg{display:block}</style>'+sv);pg.screenshot(path=n+'.png',omit_background=True)
        b.close()
