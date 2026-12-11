# 0.80, блок 12 в браузере: облики 1960–2000, формула, техника, мотороллер, легенды и их фото, Корея, Китай, Индия — со снимками
#   python3 game/test/ui_look80.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT, save_code
import sys, base64
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui_look80')
ok = 0; bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
# лист обликов: спрайт каждого вида сбоку и в ¾ — тем же рендером, что в гонке и в карточке модели
SHEET = """(specs)=>{const W=300,H=170,cv=document.createElement('canvas');cv.width=W*2;cv.height=H*specs.length;const g=cv.getContext('2d');g.fillStyle='#cfc8b4';g.fillRect(0,0,cv.width,cv.height);let err=[];
  specs.forEach((sp,r)=>{try{const M=carModel(Object.assign({key:'ui80'+r,color:sp.color||'#8e2a24',wheel:'disc',num:sp.num||0},sp));[1.5708,0.62].forEach((a,c)=>{const s=renderModel(M,a,0.3,48);const k=Math.min((W-8)/s.img.width,(H-20)/s.img.height,1.6);
    g.drawImage(s.img,c*W+(W-s.img.width*k)/2,r*H+H-4-s.img.height*k,s.img.width*k,s.img.height*k);});g.fillStyle='#000';g.font='12px sans-serif';g.fillText(sp.label,6,r*H+13);}catch(e){err.push(sp.label+': '+e.message);}});
  return {url:cv.toDataURL('image/png'),err};}"""
CARS = [dict(label='b70 компактный седан 1962', style='sedan', b='b70', y=1962), dict(label='b71 «пони-кар» 1965', style='sedan', b='b71', y=1965),
        dict(label='b72 хэтчбек 1976', style='sedan', b='b72', y=1976), dict(label='b84 хэтчбек 1993', style='sedan', b='b84', y=1993),
        dict(label='b73 клин 1976', style='sport', b='b73', y=1976), dict(label='b74 большой седан 1975', style='sedan', b='b74', y=1975),
        dict(label='b78 обтекаемый 1985', style='sedan', b='b78', y=1985), dict(label='b76 минивэн 1985', style='sedan', b='b76', y=1985),
        dict(label='b79 кроссовер 1995', style='sedan', b='b79', y=1995), dict(label='b81 суперкар 1988', style='sport', b='b81', y=1988),
        dict(label='b80 родстер 1990', style='sport', b='b80', y=1990), dict(label='b77 вездеход 1972', style='sedan', b='b77', y=1972),
        dict(label='b91 малолитражка 1958', style='sedan', b='b91', y=1958), dict(label='b75 кэй-кар 1968', style='sedan', b='b75', y=1968),
        dict(label='b88 фургон 1966', style='van', b='b88', y=1966), dict(label='грузовик 1952', style='truck', b='b8', y=1952),
        dict(label='грузовик 1970', style='truck', b='b8', y=1970), dict(label='b87 тягач 1985', style='truck', b='b87', y=1985)]
RACE = [dict(label='формула %d' % y, style='gp1925', b='b1', y=y, num=k + 1) for k, y in enumerate([1937, 1955, 1962, 1970, 1975, 1979, 1986, 1996])] + \
       [dict(label='прототип %d' % y, style='sport', b='b35', y=y, mq='X', num=7) for y in (1955, 1966, 1971, 1984, 1996)]
MIL = [dict(label=l, style='truck', b=b, y=y, cc=c, color='#5b6347') for l, b, y, c in [('полугусеничный 1941', 'b60', 1941, 'de'), ('БТР-60 1962', 'b60', 1962, 'ru'), ('M113 1965', 'b60', 1965, 'us'),
       ('StuG 1943', 'b61', 1943, 'de'), ('M109 1965', 'b61', 1965, 'us'), ('Tiger 1943', 'b62', 1943, 'de'), ('ИС-2 1944', 'b62', 1944, 'ru'), ('M103 1957', 'b62', 1957, 'us'),
       ('БМП-1 1967', 'b63', 1967, 'ru'), ('Marder 1972', 'b63', 1972, 'de'), ('Т-62 1965', 'b64', 1965, 'ru'), ('M1 1985', 'b64', 1985, 'us')]]
TWO = [dict(label='мотороллер 1950', style='moto', b='mb4', y=1950, me='me15', mf='mf10', mt='mt6', mw='mw3', color='#8fa8a0'),
       dict(label='мотороллер 1959', style='moto', b='mb4', y=1959, me='me15', mf='mf10', mt='mt6', mw='mw3'),
       dict(label='мопед 1954', style='moto', b='mb7', y=1954, me='me26', mf='mf2', mt='mt3', mw='mw2', color='#3a5a8a'),
       dict(label='мопед 1960', style='moto', b='mb7', y=1960, me='me17', mf='mf7', mt='mt7', mw='mw3', color='#2e4f7a')]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'])
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=2)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(800)
    for name, L in (('look80_cars', CARS), ('look80_race', RACE), ('look80_mil', MIL), ('look80_two', TWO)):
        r = pg.evaluate(SHEET, L)
        open(out + name + '.png', 'wb').write(base64.b64decode(r['url'].split(',')[1]))
        CK(not r['err'], name + ': все облики нарисованы ' + '; '.join(r['err'][:3]))
    # легенда «Тойопет Краун» на сохранении автора (Тоёда, апрель 1960 года): фото своего поколения и 3D по паспорту
    okl = pg.evaluate("async c=>{const ok=await loadCode(c);if(!ok)return false;try{closeSheet();}catch(e){}hideMainMenu();tab='models';render();errClear();return true;}", save_code('toyoda-1960-04'))
    CK(okl, 'сохранение «Тоёда» 1960 года загрузилось')
    st = pg.evaluate("()=>{const L=LEGEND_BY['ty_crown'];return {st:legendState(G,L),look:!!legendLook('ty_crown'),ph:PHOTO_FILE['L80 ty_crown']||'',titles:allTitles().includes('L80 ty_crown')};}")
    CK(st['look'] and st['ph'] and st['titles'], '«Краун»: паспорт облика, снимок Commons своего поколения — ' + st['ph'])
    h = pg.evaluate("()=>{const L=LEGEND_BY['ty_crown'];const x=legendLook3d(L,G);return x.length;}")
    CK(h > 1000, 'на карточке легенды — вид в 3D (' + str(h) + ' знаков картинки)')
    if st['st'] == 'open':
        pg.evaluate("()=>openLegend('ty_crown')"); pg.wait_for_timeout(500)
        CK(pg.evaluate("()=>!!document.querySelector('.leg3d img')"), 'карточка «Краун» открыта, 3D рядом с фото'); pg.screenshot(path=out + 'legend_crown.png')
        try: pg.evaluate("()=>closeSheet()")
        except Exception: pass
    # модели игрока: карточка с портретом — без ошибок
    pg.evaluate("()=>{tab='models';render();}"); pg.wait_for_timeout(400); pg.screenshot(path=out + 'models_toyoda.png')
    # Корея, Китай, Индия: дома и люди
    r = pg.evaluate("""()=>{const ks=['hanok','siheyuan','house_in','apt80'];const cv=document.createElement('canvas');cv.width=800;cv.height=420;const g=cv.getContext('2d');g.fillStyle='#cfc8b4';g.fillRect(0,0,800,420);
      ks.forEach((k,i)=>{const M=BLD[k](mulberry32(i+1),i);const s=renderModel(M,0.7,0.25,k==='apt80'?6:10);const kk=Math.min(390/s.img.width,200/s.img.height,1.4);g.drawImage(s.img,(i%2)*400+5,Math.floor(i/2)*210+5,s.img.width*kk,s.img.height*kk);});
      const P=c=>{const r=mulberry32(3);let n=0,t=0;for(let i=0;i<300;i++){const o=personLook51(r,c[1],'crowd',c[0]);t++;if(o.kimono||o.top==='robe'||(c[0]==='cn'&&o.top==='jacket')||(c[0]==='in'&&o.top==='shirt'))n++;}return n/t;};
      return {url:cv.toDataURL('image/png'),kr05:P(['kr',1905]),kr75:P(['kr',1975]),cn70:P(['cn',1970]),in50:P(['in',1950]),sets:[SCEN_SETS.kr.houses[0],SCEN_SETS.cn.houses[0],SCEN_SETS.in.houses[0]].join(',')};}""")
    open(out + 'look80_kci.png', 'wb').write(base64.b64decode(r['url'].split(',')[1]))
    CK(r['sets'] == 'hanok,siheyuan,house_in', 'улицы: ханок у Кореи, сыхэюань у Китая, бомбейский дом у Индии — ' + r['sets'])
    CK(r['kr05'] > 0.6 and r['kr75'] < 0.4 and r['cn70'] > 0.5 and r['in50'] > 0.4, 'толпа: Корея 1905 — ханбок %.2f, 1975 — %.2f; Китай 1970 — френч %.2f; Индия 1950 — курта %.2f' % (r['kr05'], r['kr75'], r['cn70'], r['in50']))
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала: ' + '; '.join(errs[:2]))
    b.close()
print('ui_look80: проверок', ok + bad, ', ошибок:', bad)
