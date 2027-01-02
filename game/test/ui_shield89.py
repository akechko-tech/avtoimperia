# 0.89 (89.18): щит достижения на экране — целиком на 360×740 и 884×1104, строки внутри щита на двух языках, оборот, закрытие, картина из файла и
# сцена игры, коллекция по две в ряд, «уменьшить движение». Снимки: python3 game/test/ui_shield89.py <папка>
from _ui88 import *
from playwright.sync_api import sync_playwright
RU=dict(id='cars',metal='red',rare='ЛЕГЕНДАРНАЯ',brand='Isotta Fraschini',sub=['Isotta Fraschini Automobili','Милан · Ломбардия · Италия'],head='Выпущено машин:',num='10 000 000',lines=['Вы повторили путь Isotta Fraschini:','титулы 1913, 1915 и 1917 годов на машинах этой марки','Впереди — Chevrolet и General Motors: 100 000 000'],plate='ISOTTA FRASCHINI TIPO 8A · 1926',plate2='Самая массовая модель',icon='car',hist=dict(who='Isotta Fraschini, Италия',story='Марка из Милана делала самые дорогие машины своего времени и ставила восемь цилиндров в ряд.',end='Автомобили выпускали до 1949 года.',src='https://en.wikipedia.org/wiki/Isotta_Fraschini'),mine=dict(carId='first',y=1908,m=9,race='',text='Ваша машина сошла с конвейера на 18 лет раньше.',ahead='100 000 000 машин.'))
EN=dict(RU,rare='Extraordinary',sub=['Isotta Fraschini Automobili','Milan · Lombardy · Italy'],head='Championship race wins:',num='10,000,000',lines=['You have matched Isotta Fraschini all the way:','titles of 1913, 1915 and 1917 with cars of this make','Next up — Chevrolet and General Motors: 100,000,000'],plate2='Best-selling model of all')
CRO=dict(RU,rare='Редкая',brand='Crosley',sub=['Crosley Motors','Marion · Indiana · USA'],num='10 000',lines=['Вы повторили путь Crosley:','около 84 тыс. машин за 1939–1952 годы','Впереди — Edsel: 100 000'],plate='CROSLEY CC · 1948',img='crosley-cc-1948')
REC=dict(CRO,id='records',metal='plat',rare='Мифическая',brand='Sunbeam',head='Рекорд скорости:',num='328',unit='км/ч',icon='gauge',img='нет-такой',plate='SUNBEAM 1000 HP · 1927')
SHOW="([s,o])=>{const m=G.models.find(x=>x.status==='prod')||G.models[0];if(s.mine)s.mine.carId=m.id;shield89Show(s,o);}"
WAIT="()=>!document.querySelector('.sh89-o .sh89-pic:empty')&&!SH89.q.length&&SH89.fonts===2"
# строка не выходит за своё место, а место — внутри щита
FIT="""()=>{const r=document.querySelector('.sh89-o .sh89-f').getBoundingClientRect(),bad=[];document.querySelectorAll('.sh89-o .sh89-t text').forEach(t=>{const b=t.getBoundingClientRect(),w=t.getComputedTextLength();if(w>+t.dataset.m+1)bad.push('шире места: '+t.textContent+' '+Math.round(w));if(b.left<r.left||b.right>r.right)bad.push('вне щита: '+t.textContent);});return bad;}"""
def main():
    t=T('ui_shield89')
    with sync_playwright() as p:
        b=p.chromium.launch(args=ARGS)
        for w,h in ((360,740),(884,1104)):
            pg=t.page(b,w,'duryea-1908-10',h)
            for nm,s in (('ru',RU),('en',EN),('crosley',CRO),('record',REC)):
                pg.evaluate(SHOW,[s,{}])
                try:pg.wait_for_function(WAIT,timeout=60000)
                except Exception:t.ck(False,f'{nm} {w}: картина не появилась')
                pg.wait_for_timeout(900)
                R=pg.evaluate("()=>{const r=document.querySelector('.sh89-o .sh89-f').getBoundingClientRect(),n=document.querySelector('.sh89-o .go').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,n.bottom,innerWidth,innerHeight,document.querySelector('.sh89-o').scrollHeight];}")
                t.ck(R[0]>=0 and R[1]>=0 and R[2]<=R[5]+.5 and R[3]<=R[6]+.5 and R[4]<=R[6]+.5 and R[7]<=R[6]+1,f'{nm} {w}: щит и кнопки целиком на экране {R}')
                bad=pg.evaluate(FIT);t.ck(not bad,f'{nm} {w}: {bad[:3]}')
                t.ck(pg.evaluate("()=>document.querySelector('.sh89-fr').naturalWidth")>=720,f'{nm} {w}: рамка загрузилась')
                k=pg.evaluate("()=>document.querySelector('.sh89-pic').firstElementChild.tagName");t.ck(k==('IMG' if nm=='crosley' else 'CANVAS'),f'{nm} {w}: картина {k}')
                t.shot(pg,f'{nm}-{w}',100)
                t.taps(pg,f'{nm} {w}','.sh89-o button');pg.click('.sh89-tb');pg.wait_for_timeout(900);t.ck(pg.evaluate("()=>document.querySelector('.sh89-o .sh89').classList.contains('back')"),f'{nm} {w}: перевернулся')
                if nm=='ru':
                    pg.wait_for_function("()=>!document.querySelector('.sh89-own:empty')&&!SH89.q.length",timeout=60000);pg.wait_for_timeout(400);o=pg.evaluate("()=>{const e=document.querySelector('.sh89-bi'),c=document.querySelector('.sh89-own canvas').getContext('2d').getImageData(620,420,1,1).data;return [e.scrollWidth<=e.clientWidth+1,c[3]];}");t.ck(o[0] and o[1]==255,f'оборот {w}: {o}');t.shot(pg,f'back-{w}',100)
                    o=pg.evaluate("()=>{const q=s=>document.querySelector('.sh89-o '+s),r=e=>e.getBoundingClientRect(),b=r(q('.sh89-bi'));const y=['.sh89-bt b','.sh89-bt span','.sh89-own','.sh89-sl','.sh89-bi h4','.sh89-ah','.sh89-old'].map(s=>r(q(s)).top);return {por:y.every((v,i)=>!i||v>=y[i-1]-1),sil:!!q('.sh89-sil canvas'),old:!!q('.sh89-old canvas'),oh:r(q('.sh89-old')).height,ow:r(q('.sh89-own')).width/b.width,x:r(q('.sh89-bi')).right<=innerWidth,top:r(q('.sh89-b')).top>=r(q('.sh89-x')).bottom-4||r(q('.sh89-b')).right<r(q('.sh89-x')).left};}")
                    t.ck(o['por'],f'оборот {w}: порядок макета');t.ck(o['sil'] and o['old'],f'оборот {w}: контур и старое фото {o}');t.ck(o['oh']>=70 and o['ow']>.97,f'оборот {w}: полоса и картина во всю ширину {o}');t.ck(o['x'] and o['top'],f'оборот {w}: крестик не на рамке {o}')
                    # длинный рассказ: полоса уменьшается, дальше — прокрутка
                    z=pg.evaluate("()=>{const q=s=>document.querySelector('.sh89-o '+s),p=q('.sh89-bi h4').nextElementSibling,t=p.textContent,h0=q('.sh89-old').offsetHeight;p.textContent=t.repeat(12);const e=q('.sh89-bi'),r=[h0,q('.sh89-old').offsetHeight,e.scrollHeight>e.clientHeight];p.textContent=t;return r;}");t.ck(z[1]<=z[0] and z[1]>=70 and z[2],f'оборот {w}: длинный рассказ {z}')
                if nm=='ru':pg.click('.sh89-o .go')
                elif nm=='en':pg.click('.sh89-x')
                elif nm=='crosley':pg.keyboard.press('Escape')
                else:t.ck(pg.evaluate("()=>window.androidBack()"),'«Назад» закрывает щит')
                pg.wait_for_timeout(150);t.ck(not pg.query_selector('.sh89-o'),f'{nm} {w}: закрылся')
            # очередь поздравлений: при открытом листе щит ждёт
            pg.evaluate("s=>{s.mine={};G.pending=[];openSheet('<p>x</p>');G.achShow81=[{spec:s}];achShow81();}",CRO);t.ck(not pg.query_selector('.sh89-o'),f'{w}: при открытом листе ждёт')
            pg.evaluate("()=>{closeSheet();achShow81();}");t.ck(bool(pg.query_selector('.sh89-o')) ,f'{w}: новое достижение — щитом');pg.evaluate("()=>sh89Close()")
            # коллекция
            pg.evaluate("""L=>{openSheet('<div class="sh89s">'+L.map((s,i)=>'<button>'+shield89HTML(s,{small:1,off:i>2})+'</button>').join('')+'</div>');}""",[CRO,REC,EN,RU])
            pg.wait_for_timeout(600);g=pg.evaluate("()=>[...document.querySelectorAll('.sh89s>button')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)];})");t.ck(g[0][1]==g[1][1] and g[2][1]>g[0][1]+50 and g[2][0]==g[0][0],f'{w}: две в ряд {g}')
            t.ck('НЕ ВЗЯТО' in pg.evaluate("()=>document.querySelector('.sh89s').textContent").upper(),f'{w}: не взятая подписана');pg.wait_for_timeout(3000);t.shot(pg,f'col-{w}',100);pg.evaluate("()=>closeSheet()");pg.close()
        cx=b.new_context(viewport={'width':360,'height':740},reduced_motion='reduce');pg=cx.new_page();pg.goto(DIST_URL);pg.wait_for_timeout(1500)
        pg.evaluate("s=>{s.mine={};shield89Show(s,{});}",CRO);a=pg.evaluate("()=>[getComputedStyle(document.querySelector('.sh89-box')).animationName,getComputedStyle(document.querySelector('.sh89-i')).transitionDuration,getComputedStyle(document.querySelector('.sh89-gl')).display]");t.ck(a[0]=='none' and a[1] in('0s','none') and a[2]=='none',f'уменьшить движение: {a}');b.close()
    t.end()
main()
