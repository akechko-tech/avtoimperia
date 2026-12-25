# 0.81 в браузере: интерфейс основной сессии (81.4 — сворачивание и кредит в кнопке; дальше — 81.1 и другие)
#   python3 game/test/ui81.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT, save_code
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui81')
ok = 0; bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
def load(pg, name):
    return pg.evaluate("async c=>{const ok=await loadCode(c);if(!ok)return false;try{closeSheet();}catch(e){}hideMainMenu();G.pending=(G.pending||[]).filter(e=>!(e.choices||[]).some(c=>c[1]==='tl83ok'));tab='plant';shownCash=null;lastDate='';render();errClear();return true;}", save_code(name))
TABS = ['plant', 'models', 'fin', 'market', 'race', 'log']
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    # ---------- 81.4: каждый подраздел вкладки сворачивается; «Свернуть всё»; состояние после хода ----------
    for sv in ['honda-1971-04', 'lamborghini-1968-05']:
        CK(load(pg, sv), 'сохранение %s загрузилось' % sv)
        for t in TABS:
            r = pg.evaluate("""t=>{tab=t;if(typeof subSet==='function'&&t==='log'){}render();window.scrollTo(0,0);const v=document.getElementById('view');
              const top=[...v.querySelectorAll('section.card,div.card')].filter(c=>{const up=c.parentElement&&c.parentElement.closest('.card');return !(up&&v.contains(up))&&c.offsetParent!==null;});
              const loose=top.filter(c=>!c.querySelector(':scope > .card-h')&&!c.classList.contains('f81')&&!c.classList.contains('nofold')&&!c.classList.contains('mcard')&&f81Head(c));
              return {n:top.length,f:top.filter(c=>c.querySelector(':scope > .card-h')||c.classList.contains('f81')).length,loose:loose.map(c=>(c.textContent||'').trim().slice(0,40)),all:!!v.querySelector('.f81-all'),h:document.documentElement.scrollHeight};}""", t)
            CK(not r['loose'], '%s · %s: подразделов %d, сворачиваются %d, без ▾ с заголовком — %s' % (sv, t, r['n'], r['f'], r['loose'] or 'нет'))
            if r['all']:
                h1 = pg.evaluate("()=>{ACT.fold81all({v:'0'});return document.documentElement.scrollHeight;}")
                h2 = pg.evaluate("()=>{ACT.fold81all({v:'1'});return document.documentElement.scrollHeight;}")
                CK(h1 < h2, '%s · %s: «Свернуть всё» — высота %d → %d (развёрнуто — %d)' % (sv, t, h2, h1, h2))
                pg.evaluate("()=>ACT.fold81all({v:'0'})")
        # свёрнутое остаётся свёрнутым после «Следующего месяца»
        r = pg.evaluate("""()=>{tab='fin';render();ACT.fold81all({v:'1'});const h=document.querySelector('#view .f81-h');if(!h)return null;const k=h.dataset.k;ACT.fold81({k});const a=isOpen(k,true);
          G.pending=[];step();G.pending=[];tab='fin';render();const h2=document.querySelector('#view [data-k="'+k+'"]');return {k,a,b:isOpen(k,true),folded:!!(h2&&h2.closest('.f81').classList.contains('folded'))};}""")
        CK(r and r['a'] is False and r['b'] is False and r['folded'], '%s: свёрнутый подраздел «Финансов» (%s) после хода остался свёрнутым' % (sv, r and r['k']))
        pg.evaluate("()=>ACT.fold81all({v:'1'})")
    # заголовки «Финансов» — как в «Заводе» (h2)
    r = pg.evaluate("""()=>{tab='fin';render();const L=[...document.querySelectorAll('#view .f81-t')].map(e=>({t:e.textContent.replace(/[▾▴]/g,'').trim(),fs:parseFloat(getComputedStyle(e).fontSize)}));
      tab='plant';render();const h=document.querySelector('#view h2');return {L,h2:h?parseFloat(getComputedStyle(h).fontSize):0};}""")
    CK(len(r['L']) >= 3 and all(abs(x['fs'] - r['h2']) < 0.5 for x in r['L']), '«Финансы»: заголовки подразделов того же размера, что h2 «Завода» (%s px): %s' % (r['h2'], ', '.join('%s %s' % (x['t'][:22], x['fs']) for x in r['L'])))
    pg.screenshot(path=out + 'fin_headers.png', full_page=True)
    # ---------- 81.4, п. 2: кредит — в кнопке, под кнопкой ничего ----------
    CK(load(pg, 'honda-1971-04'), 'сохранение honda-1971-04 загрузилось снова')
    r = pg.evaluate("""()=>{const s=G;s.cash=2000;s.loan=0;tab='plant';render();const v=document.getElementById('view');const B=[...v.querySelectorAll('button[data-cr]')];
      return {n:B.length,notes:v.querySelectorAll('.cr80-note').length,top:v.querySelectorAll('.cr81-top').length,cls:B.every(b=>b.classList.contains('cr81')),txt:B.slice(0,3).map(b=>b.textContent.replace(/\\s+/g,' ').trim()),title:B[0]?B[0].title:''};}""")
    CK(r['n'] >= 1 and r['notes'] == 0 and r['cls'] and all('в кредит · +' in t and '/мес.' in t for t in r['txt']), '«Завод» при пустой кассе: %d кнопок в кредит, своего вида, без абзаца под кнопкой: «%s»' % (r['n'], r['txt'][0][-70:] if r['txt'] else ''))
    CK(r['top'] == 1 and 'годовых' in r['title'] and 'Долг станет' in r['title'], 'долг — одной строкой вверху вкладки; подробности — в подсказке кнопки: «%s»' % r['title'][:120])
    pg.screenshot(path=out + 'plant_credit.png')
    r = pg.evaluate("""()=>{const s=G;s.cash=100;s.loan=maxLoan(s);tab='plant';render();const v=document.getElementById('view');const B=[...v.querySelectorAll('button[data-no]')];
      return {n:B.length,notes:v.querySelectorAll('.cr80-note').length,dis:B.every(b=>b.disabled),txt:B.slice(0,2).map(b=>b.textContent.replace(/\\s+/g,' ').trim()),fin:!!v.querySelector('.cr81-top [data-act=jump][data-k=fin]')};}""")
    CK(r['n'] >= 1 and r['notes'] == 0 and r['dis'] and all('не хватает' in t for t in r['txt']) and r['fin'], 'кредит исчерпан: кнопки серые, «не хватает …» в самой кнопке, «Финансы» — ссылкой в строке долга: «%s»' % (r['txt'][0][-60:] if r['txt'] else ''))
    # ---------- 81.16: строки с кнопкой траты — без наложений на 360, 390 и 412 px; оборудование КБ — описание во всю ширину ----------
    CK(load(pg, 'honda-1971-04'), 'сохранение honda-1971-04 — проверка вёрстки')
    for w in (360, 390, 412):
        pg.set_viewport_size({'width': w, 'height': 844})
        r = pg.evaluate("""()=>{const s=G;s.cash=Math.round(rdUpCost(s)*0.4);s.loan=0;setOpen('rdcard',true);setOpen('kitkb',true);setOpen('cap',true);const res={over:[],kit:[],nbtn:0};
          for(const t of ['plant','models','market','race']){tab=t;render();const v=document.getElementById('view');
            const B=[...v.querySelectorAll('button[data-cr],button[data-no],.kit81 .btn')].filter(b=>b.offsetParent!==null);res.nbtn+=B.length;
            for(const b of B){const rb=b.getBoundingClientRect(),card=b.closest('.card')||v;if(rb.right>innerWidth+1)res.over.push(t+': кнопка за краем «'+b.textContent.trim().slice(0,30)+'»');
              for(const e of card.querySelectorAll('h2,h3,p,.label')){if(e.contains(b)||b.contains(e)||e.offsetParent===null)continue;const re=e.getBoundingClientRect();
                const ix=Math.min(rb.right,re.right)-Math.max(rb.left,re.left),iy=Math.min(rb.bottom,re.bottom)-Math.max(rb.top,re.top);if(ix>2&&iy>2)res.over.push(t+': «'+b.textContent.trim().slice(0,24)+'» на «'+e.textContent.trim().slice(0,24)+'»');}}
            if(t==='models')for(const k of v.querySelectorAll('.kit81')){const p=k.querySelector('p.small');if(p&&p.getBoundingClientRect().width<k.getBoundingClientRect().width*0.9)res.kit.push(k.querySelector('h3').textContent);}}
          return res;}""")
        CK(r['nbtn'] > 0 and not r['over'] and not r['kit'], '%d px: кнопок траты %d, наложений нет%s; описание оборудования во всю ширину%s' % (w, r['nbtn'], (' — ' + '; '.join(r['over'][:3])) if r['over'] else '', (' — узко: ' + ', '.join(r['kit'][:3])) if r['kit'] else ''))
        if w == 390:
            pg.evaluate("()=>{tab='models';render();const e=document.querySelector('#view .kit81');if(e)e.scrollIntoView({block:'center'});}")
            pg.screenshot(path=out + 'kb_kit_390.png')
    pg.set_viewport_size({'width': 390, 'height': 844})
    # ---------- 81.1, 81.1-У: карточка модели — основной вид, «Компоненты», «Деньги» ----------
    CK(load(pg, 'honda-1971-04'), 'сохранение honda-1971-04 — карточка модели')
    r = pg.evaluate("""()=>{const s=G;tab='models';setOpen('comp81',false);setOpen('money81',false);const L=s.models.filter(m=>m.status==='prod'&&!isMoto(m));L.forEach(m=>setOpen('md'+m.id,true));render();
      const c=document.getElementById('mdc'+L[0].id);c.scrollIntoView();return {id:L[0].id,id2:L[1]?L[1].id:0,tri:c.querySelectorAll('.ptab80').length,how:c.querySelectorAll('details.how').length,pfc:c.querySelectorAll('.pfc').length,
        comp:!!c.querySelector('.comp81 [data-k=comp81]'),rows:c.querySelectorAll('.crow81').length,money:!!c.querySelector('.money81 [data-k=money81]'),dev:[...c.querySelectorAll('.fold-h')].some(b=>/^Устройство/.test(b.textContent.trim())),txt:c.innerText.slice(0,200)};}""")
    CK(r['pfc'] == 1 and r['tri'] == 0 and r['how'] == 0 and r['comp'] and r['rows'] == 0 and r['money'], '81.1-У, основной вид: цена и три числа, таблицы «В месяц» и «Нетто модели» нет, ниже — свёрнутые «Компоненты» и «Деньги»')
    pg.wait_for_timeout(200); pg.screenshot(path=out + 'card_1_main.png')
    r2 = pg.evaluate("""([id,id2])=>{ACT.fold({k:'comp81',def:'0'});const c=document.getElementById('mdc'+id);c.querySelector('.comp81').scrollIntoView();
      const R=[...c.querySelectorAll('.crow81')].map(e=>({t:e.innerText.replace(/\\s+/g,' ').trim(),tone:(e.querySelector('.cbar81 i')||{}).className||'',w:parseFloat(((e.querySelector('.cbar81 i')||{}).style||{}).width||0),sw:!!e.querySelector('[data-act=swap83]')}));
      const c2=id2?document.getElementById('mdc'+id2):null;return {R,head:(c.querySelector('.comp81 .fold-b p')||{textContent:''}).textContent,sec:c2?c2.querySelectorAll('.crow81').length:-1,dev:[...c.querySelectorAll('.fold-h')].some(b=>/^Устройство/.test(b.textContent.trim())),wide:document.documentElement.scrollWidth};}""", [r['id'], r['id2']])
    R = r2['R']
    CK(len(R) >= 5 and all(x['tone'] in ('good', 'warn', 'bad') and 0 < x['w'] <= 100 for x in R), '«Компоненты»: %d узлов, у каждого цветная полоса (%s)' % (len(R), ', '.join('%s %d%%' % (x['tone'], x['w']) for x in R)))
    CK(all(('предпочитают' in x['t'] or 'наравне' in x['t'] or 'тот же узел' in x['t']) for x in R) and any(('дороже' in x['t'] or 'дешевле' in x['t'] or 'цена та же' in x['t']) for x in R), 'под узлом — «предпочитают на N %%» и «дороже / дешевле соперника на $X»: «%s»' % (R[0]['t'][:110] if R else ''))
    CK(sum(1 for x in R if x['sw']) >= 4 and r2['head'].startswith('Против '), 'справа — «Изменить» (%d), над строками — «%s»' % (sum(1 for x in R if x['sw']), r2['head'][:60]))
    CK(r2['sec'] != 0 and not r2['dev'] and r2['wide'] <= 390, 'раскрытие общее для всех карточек (вторая — %d строк), «Устройства» в «Подробнее» нет, без прокрутки вбок (%d px)' % (r2['sec'], r2['wide']))
    pg.wait_for_timeout(1000); pg.screenshot(path=out + 'card_2_components.png')
    r3 = pg.evaluate("""id=>{ACT.fold({k:'money81',def:'0'});const c=document.getElementById('mdc'+id);const m=c.querySelector('.money81');m.scrollIntoView();return {tri:m.querySelectorAll('.ptab80').length,how:/Нетто модели/.test(m.textContent),dup:m.querySelectorAll('.crow81,[data-act=swap83]').length};}""", r['id'])
    CK(r3['tri'] == 1 and r3['how'] and r3['dup'] == 0, '«Деньги»: таблица трёх цен, «Нетто модели», без повторов «Компонентов»')
    pg.wait_for_timeout(200); pg.screenshot(path=out + 'card_3_money.png')
    pg.evaluate("()=>{setOpen('comp81',false);setOpen('money81',false);}")
    # ---------- 81.15, 6.7: узлы соперников в конструкторе — с цифрами и эффектом на проект ----------
    CK(load(pg, 'honda-1971-04'), 'сохранение honda-1971-04 — конструктор')
    r = pg.evaluate("""()=>{const P=patInit(G),t=mi(G);const fn=(P.fn||[]).filter(n=>t<n.until&&!patNodeMine(G,n));const k=(fn[0]||{}).k;if(!k)return null;openDesigner('middle');ACT.dsec({k});
      const R=[...document.querySelectorAll('#sheetBody .fn81')].map(e=>e.innerText.replace(/\\s+/g,' '));return {k,R};}""")
    R = (r or {}).get('R', [])
    CK(len(R) >= 1 and all('против «' in x and '%' in x and 'проекту: оценка покупателя' in x and ('Лицензия' in x or 'Скопировать' in x) for x in R), '81.15: у чужого узла — цифры против выбранного, разница в %%, что даст проекту, кнопки с условиями: «%s»' % (R[0][:150] if R else ''))
    pg.screenshot(path=out + 'designer_rival_parts.png')
    pg.evaluate("()=>{try{closeSheet();}catch(e){}draftKeep=null;}")
    # ---------- 81.13: «Рынок» → «Цена» — без процента в кнопках, порог по закону страны, строка «Сейчас» ----------
    CK(load(pg, 'ford-1957-06'), 'сохранение ford-1957-06 — цена на рынке')
    r = pg.evaluate("""()=>{const s=G,cs=Object.keys(COUNTRIES);const ab=cs.find(c=>c!==s.country&&dealerCount(s,c)>0&&!tradeBan(s,c));const hh=cPriceHTML80(s,s.country),hp=ab?cPriceHTML80(s,ab):'';
      return {ab,btn:/Держать долю/.test(hh)&&!/Держать 59|59 %/.test(hh+hp),now:/Сейчас:/.test(hh)&&/реклама/.test(hh)&&/скидка дилерам/.test(hh),us:/Порог здесь — 60 %/.test(hh),
        law:[hold81('us',1950)&&hold81('us',1950)[2],hold81('uk',1950)&&+hold81('uk',1950)[2].toFixed(3),hold81('uk',1975)&&hold81('uk',1975)[2],hold81('de',1960),hold81('de',1975)&&+hold81('de',1975)[2].toFixed(3),hold81('jp',1980)&&hold81('jp',1980)[2],hold81('se',1929)],more:/details class="more81"/.test(hh)};}""")
    CK(r['btn'] and r['now'] and r['more'], '81.13: кнопки «Взять долю · Держать долю · Максимум прибыли», строка «Сейчас: … реклама … скидка дилерам», пояснение — в «подробнее ▸»')
    CK(r['us'] and r['law'] == [0.6, 0.333, 0.25, None, 0.333, 0.5, None], 'порог по закону: США 1950 — 60 %%, Британия 1950 — треть, 1975 — четверть, ФРГ 1960 — нет, 1975 — треть, Япония 1980 — половина, Швеция 1929 — нет: %s' % r['law'])
    # ---------- 81.14: «Финансы» — долг первой строкой, порядок способов, зрелость для облигаций и акций ----------
    CK(load(pg, 'volvo-1931-12'), 'сохранение «Вольво» 1931 года — финансы')
    r = pg.evaluate("""()=>{const s=G;tab='fin';render();const v=document.getElementById('view');const secs=[...v.querySelectorAll('section.card')].map(e=>e.id);const src=document.getElementById('fc-finsrc80');
      const T=[...src.querySelectorAll('.card > b')].map(b=>b.textContent.trim());const M=mat81(s);return {secs,T,n:M.n,bond:M.bond.ok,ipo:M.ipo.ok,txt:src.innerText,debt:(document.getElementById('fc-findebt81')||{innerText:''}).innerText,loan:s.loan};}""")
    CK('fc-findebt81' in r['secs'] and r['secs'].index('fc-findebt81') < r['secs'].index('fc-finhead80') and all(x.startswith('fc-finadv') or x in ('fc-findebt81',) or not x.startswith('fc-fin') for x in r['secs'][:r['secs'].index('fc-findebt81')]) and 'долг банку' in r['debt'].lower() and ('Погасить' in r['debt'] or r['loan'] < 1), '81.14: первая строка «Финансов» — долг банку%s: «%s»' % (' и «Погасить»' if r['loan'] >= 1 else '', ' '.join(r['debt'].split())[:120]))
    CK([x.split('.')[0] for x in r['T']] == ['1', '2', '3', '4'] and 'Банк' in r['T'][0] and 'Партнёр' in r['T'][1] and 'облигации' in r['T'][2] and 'Акции' in r['T'][3], 'порядок: %s' % ' · '.join(r['T']))
    CK((r['ipo'] or 'трёх прибыльных лет подряд (у вас' in r['txt']) and (r['bond'] or 'двух прибыльных лет подряд (у вас' in r['txt']), 'зрелость: прибыльных лет подряд — %d; облигации %s, акции %s, закрытые — с причиной' % (r['n'], 'открыты' if r['bond'] else 'закрыты', 'открыты' if r['ipo'] else 'закрыты'))
    pg.screenshot(path=out + 'fin_volvo1931.png', full_page=True)
    # ---------- 81.45: настройки по телефону — старому игроку не меняем, «★ рекомендуется», «Вернуть рекомендованные» ----------
    r = pg.evaluate("""()=>{const before=JSON.stringify({gfx:AU.on.gfx,gq:AU.on.gq});try{hideMainMenu();}catch(e){}openSettings();const box=document.querySelector('#sheetBody .rec81-box'),st=document.querySelectorAll('#sheetBody .rec81').length;
      const after=JSON.stringify({gfx:AU.on.gfx,gq:AU.on.gq});ACT.rec81();const R=rec81Set();const ok=AU.on.gq===R.gq&&AU.on.gfx===R.gfx;try{closeSheet();}catch(e){}return {before,after,box:box?box.innerText:'',st,ok,cls:REC81.info&&REC81.info.cls};}""")
    CK(r['before'] == r['after'] and 'Ваш телефон' in r['box'] and r['st'] >= 2 and r['ok'], '81.45: старому игроку настройки не меняются; в «Настройках» — «Ваш телефон: %s…», ★ у рекомендованного, «Вернуть рекомендованные» ставит их' % r['cls'])
    ctx2 = b.new_context(viewport={'width': 390, 'height': 844}); pg2 = ctx2.new_page(); pg2.goto(GAME_URL); pg2.wait_for_timeout(5500)
    r2 = pg2.evaluate("()=>({first:REC81.first,info:REC81.info,gq:AU.on.gq,set:rec81Set()})")
    CK(r2['first'] and r2['info'] and r2['set'] and r2['gq'] == r2['set']['gq'], '81.45: первый запуск — замер (%s, %s кадров/с на пробной сцене), настройки по классу: %s' % (r2['info'] and r2['info']['cls'], r2['info'] and r2['info']['fps'], r2['gq']))
    pg2.reload(); pg2.wait_for_timeout(1500)
    CK(pg2.evaluate("()=>!REC81.first&&!!REC81.info&&AU.on.gq") == r2['gq'], 'после перезапуска замер не повторяется, настройки сохранились')
    ctx2.close()
    # ---------- UX-01: кнопки с клавиатуры — Tab, Enter, Esc, фокус в листе ----------
    pg.evaluate("()=>{G.pending=[];tab='plant';render();window.scrollTo(0,0);}"); pg.wait_for_timeout(200)
    r = pg.evaluate("""()=>{const h=document.querySelector('#view .f81-h');if(!h)return null;h.focus();return {ti:h.getAttribute('tabindex'),role:h.getAttribute('role'),k:h.dataset.k,f0:h.closest('.f81').classList.contains('folded'),act:document.activeElement===h};}""")
    CK(r and r['ti'] == '0' and r['role'] == 'button' and r['act'], 'UX-01: заголовок складки доходит по Tab (tabindex=0, role=button)')
    pg.keyboard.press('Enter'); pg.wait_for_timeout(150)
    f1 = pg.evaluate("k=>{const h=document.querySelector('#view .f81-h[data-k=\"'+k+'\"]');return h?h.closest('.f81').classList.contains('folded'):null}", r['k'] if r else '')
    pg.keyboard.press(' '); pg.wait_for_timeout(150)
    f2 = pg.evaluate("k=>{const h=document.querySelector('#view .f81-h[data-k=\"'+k+'\"]');return h?h.closest('.f81').classList.contains('folded'):null}", r['k'] if r else '')
    CK(r and f1 is not None and f1 != r['f0'] and f2 == r['f0'], 'UX-01: Enter сворачивает складку, пробел — раскрывает обратно')
    n0 = pg.evaluate("()=>[...document.querySelectorAll('[data-act]:not(button):not(a):not(input):not(select)')].filter(e=>e.getAttribute('tabindex')!=='0').length")
    CK(n0 == 0, 'UX-01: у всех нажимаемых не-кнопок есть tabindex (без него — %d)' % n0)
    r = pg.evaluate("""()=>{openSheet('<p>посторонний лист</p>');const b=[...document.querySelectorAll('#view button')].find(e=>e.offsetParent!==null&&!e.disabled);b.focus();const fb=document.activeElement===b;openSheet('<h2>Проба</h2><p id="ux1">лист</p><button class="btn">ОК</button>');return {inSheet:sb.contains(document.activeElement)||document.activeElement===sb,id:b.outerHTML.slice(0,60),fb};}""")
    pg.evaluate("()=>{G.pending=[];render();xpopShow('<p>подсказка</p>',document.getElementById('ux1'));}")  # render: кнопка-открыватель перерисована, как в CI; pg.wait_for_timeout(100)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    a1 = pg.evaluate("()=>({xp:!!document.getElementById('xpopBg'),sh:!sheet.hidden})")
    # событие месяца может прийти между нажатиями (в CI медленнее) — очищаем очередь и жмём Esc в одном шаге
    d2 = pg.evaluate("()=>{G.pending=[];G.achShow81=[];const t=document.activeElement||document.body;const sh0=!sheet.hidden;const ok=t.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));return {sh0,ok,tag:t.tagName,id:t.id||t.className||'',busy:kbd81Busy(),hid:sheet.hidden,ux:!!document.getElementById('ux1')};}"); pg.wait_for_timeout(150)
    pg.evaluate("()=>render()")  # и после закрытия — перерисовка (в CI бывает): фокус остаётся на той же кнопке
    a2 = pg.evaluate("()=>({dbg:JSON.stringify({R:!!R,FL:!!(FL&&FL.on),REEL:!!REEL,d:draft&&Object.keys(draft).slice(0,5),lock:draft&&draft.lock,ev:evHold,p:G.pending.length,ov:G.over}),sh:!sheet.hidden&&!!document.getElementById('ux1'),other:!sheet.hidden?sb.textContent.slice(0,60):'',back:document.activeElement&&document.activeElement.tagName==='BUTTON'&&!!document.activeElement.closest('#view'),act:(document.activeElement||{}).outerHTML?document.activeElement.outerHTML.slice(0,60):''})")
    CK(r['inSheet'] and not a1['xp'] and a1['sh'] and not a2['sh'] and (a2['back'] or a2['other']), 'UX-01: фокус — в лист; Esc закрывает подсказку, второй Esc — лист, фокус возвращается к кнопке (%s %s %s %s)' % (r, a1, d2, a2))
    pg.evaluate("()=>{G.pending=[{title:'проба',kicker:'',deck:'',opts:[]}];openSheet('<p>событие</p>');}")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
    CK(pg.evaluate("()=>{const v=!sheet.hidden;G.pending=[];closeSheet();return v;}"), 'UX-01: лист с неразобранным событием Esc не закрывает (как «Назад» Android)')
    CK(pg.evaluate("()=>ERRLOG.list.length") == 0 and not errs, 'журнал ошибок пуст, ошибок страницы нет %s' % (errs[:2] if errs else pg.evaluate("()=>ERRLOG.list.slice(0,2).map(e=>e.msg||JSON.stringify(e).slice(0,160))")))
    ctx.close(); b.close()
print('OK: %d из %d' % (ok, ok + bad) if not bad else 'FAILED %d (прошло %d)' % (bad, ok))
sys.exit(1 if bad else 0)
