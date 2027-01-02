# 0.88: общее для ui_img88 и ui_marks88 — запуск, сохранение, проверка экрана (ширина, undefined, высота кнопок)
import sys,gzip,base64
sys.path.insert(0,__file__.rsplit('/',1)[0])
from _paths import DIST_URL,save_code
def raw(n):
    t=save_code(n);return gzip.decompress(base64.b64decode(t.split(':')[1])).decode() if t.startswith('AVTZ') else t
class T:
    def __init__(s,name):s.name=name;s.n=0;s.bad=[];s.er=[];s.out=sys.argv[1] if len(sys.argv)>1 else ''
    def ck(s,v,t):
        if v:s.n+=1
        else:s.bad.append(t);print('ПРОВАЛ:',t,flush=True)
    def page(s,b,w,save,h=800):
        cx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5);pg=cx.new_page();pg.on('pageerror',lambda e:s.er.append(str(e)[:300]))
        pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false}));localStorage.setItem('avt-tips3d','9')")
        pg.goto(DIST_URL);pg.wait_for_timeout(800);pg.mouse.click(10,10);pg.wait_for_timeout(300);pg.wait_for_selector('[data-act=newgame]',state='attached',timeout=120000);pg.evaluate("()=>document.querySelector('[data-act=newgame]').click()");# в CI меню с 3D рисуется медленно, обычный щелчок не дожидается
        pg.wait_for_timeout(200)
        for q in ('[data-act=ngDir][data-v=race]','[data-act=country][data-v=fr]','[data-act=rpick][data-v=custom]','[data-act=startracer]'):pg.evaluate("(q)=>document.querySelector(q).click()",q);pg.wait_for_timeout(200)
        if save:s.load(pg,raw(save))
        return pg
    def load(s,pg,t):
        pg.evaluate("(t)=>{SCN_OFF=true;G=migrate(JSON.parse(t));G.pending=[];evHold=0;closeSheet();try{closePaper()}catch(_){}try{jr84On();inject84(G)}catch(_){}tab='plant';render();scrollTo(0,0)}",t);pg.wait_for_timeout(500)
    def shot(s,pg,nm,ms=700):
        pg.wait_for_timeout(ms)
        if s.out:pg.screenshot(path=f'{s.out}/{nm}.png')
        w=pg.evaluate("()=>[document.documentElement.scrollWidth,innerWidth]");s.ck(w[0]<=w[1]+1,f'{nm}: шире экрана {w}')
        t=pg.evaluate("()=>document.body.innerText");s.ck('undefined' not in t and 'NaN' not in t,f'{nm}: undefined на экране')
    def taps(s,pg,nm,sel):
        """кнопки листа — не ниже 44 точек"""
        r=pg.evaluate("(q)=>[...document.querySelectorAll(q)].filter(e=>e.offsetParent&&e.getBoundingClientRect().height>0&&e.getBoundingClientRect().height<43.5).map(e=>(e.dataset.act||e.id||e.tagName)+' '+(e.dataset.k||'')+(e.dataset.v||'')+' '+Math.round(e.getBoundingClientRect().height)).slice(0,6)",sel);s.ck(not r,f'{nm}: мелкие кнопки {r}')
    def end(s):
        s.ck(not s.er,'ошибки страницы: '+' | '.join(s.er[:3]));print(f'{s.name}: '+(f'ПРОВАЛОВ: {len(s.bad)}, ' if s.bad else '')+f'ok {s.n}');sys.exit(1 if s.bad else 0)
ARGS=['--allow-file-access-from-files','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
# лицо, нарисованное в самой проверке: 4000×3000, как снимок телефона
FACE="""()=>{const cv=mkCanvas(4000,3000),g=cv.getContext('2d');g.fillStyle='#7d8f7a';g.fillRect(0,0,4000,3000);const x=2000,y=1400;g.fillStyle='#24324a';g.beginPath();g.ellipse(x,y+1300,1000,700,0,0,7);g.fill();g.fillStyle='#d8a07c';g.fillRect(x-160,y+300,320,420);g.beginPath();g.ellipse(x,y,400,540,0,0,7);g.fill();g.fillStyle='#3a2415';g.beginPath();g.ellipse(x,y-330,420,280,0,Math.PI,0);g.fill();
 for(const d of [-150,150]){g.fillStyle='#fff';g.beginPath();g.ellipse(x+d,y-40,70,40,0,0,7);g.fill();g.fillStyle='#1d2a3a';g.beginPath();g.arc(x+d,y-40,34,0,7);g.fill();g.fillStyle='#3a2415';g.fillRect(x+d-90,y-140,180,30);}g.fillStyle='#b87a5a';g.fillRect(x-30,y-20,60,170);g.fillStyle='#3a2415';g.fillRect(x-170,y+190,340,50);g.fillStyle='#a04a40';g.fillRect(x-110,y+270,220,34);window.FACE88=cv;return 1;}"""
