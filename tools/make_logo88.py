import math
from playwright.sync_api import sync_playwright
C=512
def rays(n=32,cy=560,r=1000):
    o=''
    for i in range(0,n,2):
        a=2*math.pi*(i-.5)/n-math.pi/2;b=a+2*math.pi/n
        o+=f'<path d="M{C} {cy} L{C+r*math.cos(a):.1f} {cy+r*math.sin(a):.1f} L{C+r*math.cos(b):.1f} {cy+r*math.sin(b):.1f}Z" fill="url(#ray)"/>'
    return o
DEF='''<defs>
<radialGradient id="bg" gradientUnits="userSpaceOnUse" cx="512" cy="540" r="640"><stop offset="0" stop-color="#ff9a2e"/><stop offset=".2" stop-color="#e2461a"/><stop offset=".42" stop-color="#8f1526"/><stop offset=".72" stop-color="#15204a"/><stop offset="1" stop-color="#0a1530"/></radialGradient>
<radialGradient id="ray" gradientUnits="userSpaceOnUse" cx="512" cy="560" r="620"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".85"/><stop offset=".45" stop-color="#ff8a2a" stop-opacity=".32"/><stop offset="1" stop-color="#5c7cff" stop-opacity=".14"/></radialGradient>
<linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c6"/><stop offset=".22" stop-color="#f6cd68"/><stop offset=".5" stop-color="#c98a27"/><stop offset=".62" stop-color="#f3c65e"/><stop offset="1" stop-color="#7c4a10"/></linearGradient>
<linearGradient id="br2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d2"/><stop offset=".4" stop-color="#e9b346"/><stop offset=".75" stop-color="#96601a"/><stop offset="1" stop-color="#e0ab45"/></linearGradient>
<linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ee4a35"/><stop offset=".5" stop-color="#b51a1c"/><stop offset="1" stop-color="#5f0a12"/></linearGradient>
<radialGradient id="core" cx=".5" cy=".62" r=".72"><stop offset="0" stop-color="#4a2a18"/><stop offset=".6" stop-color="#1b1322"/><stop offset="1" stop-color="#0a0d1c"/></radialGradient>
<radialGradient id="lens" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff6cf"/><stop offset=".85" stop-color="#ffd56a"/><stop offset="1" stop-color="#d98f22"/></radialGradient>
<radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3bf" stop-opacity=".95"/><stop offset=".45" stop-color="#ffd76a" stop-opacity=".4"/><stop offset="1" stop-color="#ffb040" stop-opacity="0"/></radialGradient>
<linearGradient id="tyre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#080b16"/><stop offset=".5" stop-color="#323a50"/><stop offset="1" stop-color="#080b16"/></linearGradient>
<pattern id="hc" width="26" height="45.03" patternUnits="userSpaceOnUse" x="512" y="430"><path d="M13 0 L26 7.5 V22.5 L13 30 L0 22.5 V7.5Z M0 22.5 L0 22.5 M13 30 V45.03 M0 7.5 L0 0 M26 7.5 V0" fill="none" stroke="#e0a63f" stroke-width="3.4"/></pattern>
<clipPath id="rad"><path d="M392 470 Q392 408 452 402 Q486 398 512 380 Q538 398 572 402 Q632 408 632 470 V690 Q632 716 606 716 H418 Q392 716 392 690Z"/></clipPath>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#12040a" flood-opacity=".65"/></filter>
</defs>'''
K='#2b1206'
def wheel(s):
    x=C+s*236-48;o=f'<rect x="{x}" y="520" width="96" height="262" rx="42" fill="url(#tyre)" stroke="#04060d" stroke-width="6"/>'
    for i in range(6):
        y=556+i*38;o+=f'<path d="M{x+16} {y} L{x+48} {y+13} L{x+80} {y}" fill="none" stroke="#56617c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
    return o
def lamp(s):
    x=C+s*192;y=486
    return f'''<circle cx="{x}" cy="{y}" r="94" fill="url(#br2)" stroke="{K}" stroke-width="7"/><circle cx="{x}" cy="{y}" r="75" fill="{K}"/><circle cx="{x}" cy="{y}" r="70" fill="url(#lens)"/>
<g stroke="#d99a35" stroke-width="3.5" opacity=".6">{''.join(f'<path d="M{x+d} {y-math.sqrt(68**2-d*d):.1f} V{y+math.sqrt(68**2-d*d):.1f}"/>' for d in(-42,-21,21,42))}</g>
<circle cx="{x}" cy="{y}" r="26" fill="#fff"/><path d="M{x-62} {y-58} A85 85 0 0 1 {x-8} {y-84}" fill="none" stroke="#fffdf0" stroke-width="8" stroke-linecap="round" opacity=".9"/>'''
CROWN=f'''<g stroke="{K}" stroke-width="7" stroke-linejoin="round"><path d="M434 330 L418 232 L467 280 L512 198 L557 280 L606 232 L590 330Z" fill="url(#br)"/><rect x="428" y="322" width="168" height="30" rx="10" fill="url(#br2)"/>
<circle cx="418" cy="226" r="14" fill="url(#br2)"/><circle cx="512" cy="190" r="17" fill="#e8372a"/><circle cx="606" cy="226" r="14" fill="url(#br2)"/></g><path d="M446 314 L438 262 L468 292" fill="none" stroke="#fffbe2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>'''
R='M392 470 Q392 408 452 402 Q486 398 512 380 Q538 398 572 402 Q632 408 632 470 V690 Q632 716 606 716 H418 Q392 716 392 690Z'
def car():
    return f'''<g transform="translate(512 498) scale(.93) translate(-512 -482)"><g filter="url(#sh)">{wheel(1)}{wheel(-1)}
<path d="M250 676 Q512 742 774 676 L774 700 Q512 768 250 700Z" fill="url(#br2)" stroke="{K}" stroke-width="6"/>
<path d="M352 470 Q352 352 512 340 Q672 352 672 470 V560 H352Z" fill="url(#body)" stroke="{K}" stroke-width="7"/>
<path d="{R}" fill="url(#br)" stroke="{K}" stroke-width="58" stroke-linejoin="round"/><path d="{R}" fill="none" stroke="url(#br)" stroke-width="44" stroke-linejoin="round"/>
<path d="{R}" fill="url(#core)" stroke="{K}" stroke-width="6"/><g clip-path="url(#rad)"><rect x="380" y="370" width="264" height="356" fill="url(#hc)"/><path d="M380 370 H644 V440 Q512 470 380 560Z" fill="#fff" opacity=".10"/></g>
<path d="M378 640 V474 Q378 398 448 389 Q486 384 508 367" fill="none" stroke="#fffbe2" stroke-width="7" stroke-linecap="round" opacity=".85"/>
{CROWN}{lamp(1)}{lamp(-1)}</g><circle cx="{C-192}" cy="486" r="170" fill="url(#halo)" opacity=".55"/><circle cx="{C+192}" cy="486" r="170" fill="url(#halo)" opacity=".5"/></g>'''
BG=f'<rect width="1024" height="1024" fill="url(#bg)"/>{rays()}'
MONO=f'''<g fill="#000"><path d="M434 340 L418 232 L467 280 L512 198 L557 280 L606 232 L590 340Z"/><rect x="236" y="560" width="80" height="210" rx="36"/><rect x="708" y="560" width="80" height="210" rx="36"/>
<path fill-rule="evenodd" d="M366 470 Q366 384 446 376 Q486 372 512 352 Q538 372 578 376 Q658 384 658 470 V694 Q658 744 608 744 H416 Q366 744 366 694Z {R}"/>{''.join(f'<rect x="{x}" y="400" width="16" height="320"/>' for x in(424,464,504,544,584))}
<path fill-rule="evenodd" d="M226 486 a94 94 0 1 0 188 0 a94 94 0 1 0 -188 0Z M262 486 a58 58 0 1 1 116 0 a58 58 0 1 1 -116 0Z"/><path fill-rule="evenodd" d="M610 486 a94 94 0 1 0 188 0 a94 94 0 1 0 -188 0Z M646 486 a58 58 0 1 1 116 0 a58 58 0 1 1 -116 0Z"/></g>'''
def svg(i,w=1024,vb='0 0 1024 1024'):return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{w}" viewBox="{vb}">{DEF}{i}</svg>'
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page(viewport={'width':1024,'height':1024})
        for n,i in(('full',BG+car()),('bg',BG),('fg',car()),('mono','<g transform="translate(512 498) scale(.93) translate(-512 -482)">'+MONO+'</g>')):
            open(n+'.svg','w').write(svg(i));pg.set_content(f'<style>*{{margin:0}}svg{{display:block}}</style>{svg(i)}');pg.screenshot(path=n+'.png',omit_background=True)
        b.close()
    from PIL import Image,ImageDraw
    F=Image.open('full.png').convert('RGB');V=F.crop((165,165,859,859));W=Image.new('RGB',(1500,900),'#ddd');W.paste(V.resize((880,880),3),(8,8));x=920
    for s,y in((256,20),(144,300),(96,460),(48,580)):
        for k,dx in((.22,0),(.5,290)):
            m=Image.new('L',(s*4,s*4),0);ImageDraw.Draw(m).rounded_rectangle((0,0,s*4-1,s*4-1),s*4*k,fill=255);W.paste(V.resize((s,s),Image.LANCZOS),(x+dx,y),m.resize((s,s)))
    M=Image.open('mono.png').crop((165,165,859,859)).resize((200,200));W.paste('#345',(x,660),M);W.save('prev.png')
