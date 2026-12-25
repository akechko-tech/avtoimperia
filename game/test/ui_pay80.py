# 0.80, блок 3 в браузере (ТЗ 8.34, 8.43): кредит с кнопки на сохранении автора «Хонда» — модель запускается одной кнопкой,
# долг вырос, проценты видны в «Финансах», закрытый кредит объясняет почему; черновик модели не теряется;
# «Тата» после выхода в Японию — строка «в убыток» и её кнопки.
#   python3 game/test/ui_pay80.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT, save_code
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui_pay80')
ok = 0; bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
def load(pg, name):
    r = pg.evaluate("async c=>{const ok=await loadCode(c);if(!ok)return false;try{closeSheet();}catch(e){}hideMainMenu();G.pending=(G.pending||[]).filter(e=>!(e.choices||[]).some(c=>c[1]==='tl83ok'));tab='plant';shownCash=null;lastDate='';G.pending=[];render();errClear();return true;}", save_code(name))
    pg.wait_for_timeout(300); return r
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'])
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=2)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    CK(load(pg, 'honda-1971-04'), 'сохранение автора «Хонда» (апрель 1971) загрузилось')
    CK(pg.evaluate("()=>PAY_CREDIT===true"), 'в игре кредит с кнопки включён')
    # ---------- новая модель: кассы не хватает на первый взнос, ссуда есть ----------
    r = pg.evaluate("""()=>{const s=G;s.loan=0;draftKeep=null;openDesigner('middle');const md={...draft,eq:eqOf(draft).slice()},dc=devCost(md,s),mo=devMonths(md),need=devNeed(dc,mo),first=devSplit(dc,mo).first;
      s.cash=Math.round(first*0.3);renderDesigner();const b=document.querySelector('#sheetBody [data-act=startdev]');
      return {dc,mo,need,first,cash:s.cash,room:maxLoan(s),dis:b.disabled,cr:+b.dataset.cr||0,txt:b.textContent,note:(document.querySelector('#sheetBody .cr80-note')||{textContent:''}).textContent,name:draft.name};}""")
    pg.wait_for_timeout(200)
    r2 = pg.evaluate("()=>{const b=document.querySelector('#sheetBody [data-act=startdev]');return {txt:b.textContent,note:(document.querySelector('#sheetBody .cr80-note')||{textContent:''}).textContent,cls:b.className};}")
    CK(not r['dis'] and r['cr'] > 0 and r['room'] > r['need'], 'кассы %d при первом взносе %d: кнопка «Начать разработку» работает, в кредит — %d' % (r['cash'], r['first'], r['cr']))
    CK('из них' in r2['txt'] and 'в кредит' in r2['txt'] and 'первый взнос' in r2['txt'], 'на кнопке сказано, сколько пойдёт в кредит: «%s»' % ' '.join(r2['txt'].split())[:150])
    tt = pg.evaluate("()=>{const b=document.querySelector('#sheetBody [data-act=startdev]');return {title:b.title,notes:document.querySelectorAll('#sheetBody .cr80-note').length,top:document.querySelectorAll('#sheetBody .cr81-top').length};}")
    CK('годовых' in tt['title'] and 'в месяц' in tt['title'] and 'Долг станет' in tt['title'] and 'лимита останется' in tt['title'] and tt['notes'] == 0 and tt['top'] == 1, '81.4: под кнопкой ничего; ставка, проценты, долг после покупки и остаток лимита — в подсказке кнопки и во втором нажатии, долг — строкой вверху окна: «%s»' % tt['title'][:160])
    pg.screenshot(path=out + 'startdev_credit.png')
    big = r['cr'] > r['room'] * 0.25
    n0 = pg.evaluate("()=>G.models.length")
    pg.click('#sheetBody [data-act=startdev]'); pg.wait_for_timeout(400)
    if big:
        CK(pg.evaluate("()=>G.models.length") == n0, 'крупная сумма (больше четверти лимита) — первое нажатие только спрашивает')
        pg.click('#sheetBody [data-act=startdev]'); pg.wait_for_timeout(400)
    r3 = pg.evaluate("()=>({n:G.models.length,loan:G.loan,cash:G.cash,st:G.models[G.models.length-1].status,pay:G.models[G.models.length-1].devPay,log:G.log.slice(0,6).concat(G.log.slice(-6)).map(l=>l.t||l.text||JSON.stringify(l)).join(' | '),keep:draftKeep})")
    CK(r3['n'] == n0 + 1 and r3['st'] == 'dev' and r3['loan'] > 0 and abs(r3['loan'] - r['cr']) <= 1000 and r3['cash'] >= 0, 'модель запущена одной кнопкой: долг вырос на %d, касса %d' % (r3['loan'], r3['cash']))
    CK('Покупка — в кредит' in r3['log'] and r3['pay'] and r3['pay']['left'] > 0, 'в журнале — «Покупка — в кредит»; остальной бюджет разработки пойдёт по месяцам (%d)' % (r3['pay']['left'] if r3['pay'] else 0))
    CK(r3['keep'] is None, 'черновик запущенной модели «продолжить» не предлагают')
    pg.evaluate("()=>{try{closeSheet();}catch(e){}tab='plant';render();}"); pg.wait_for_timeout(200)
    t = pg.evaluate("()=>document.getElementById('view').textContent")
    CK('Разработка новых моделей' in t or pg.evaluate("()=>/Разработка новых моделей/.test(devPayRowHTML(G,G.last))"), '«Финансы»: строка взносов на разработку')
    # месяц: проценты по новой ссуде видны
    pg.evaluate("()=>{G.pending=[];step();G.pending=[];tab='plant';render();}"); pg.wait_for_timeout(300)
    r4 = pg.evaluate("()=>({int:G.last.int,devp:G.last.devp||0,loan:G.loan,v:document.getElementById('view').textContent})")
    CK(r4['int'] > 0 and r4['devp'] > 0, 'месяц спустя: проценты по ссуде %d, взнос на разработку %d — в итоге месяца' % (r4['int'], r4['devp']))
    # ---------- банк закрыл кредит: кнопка объясняет ----------
    r = pg.evaluate("""()=>{window.__cs=creditState;creditState=function(){return {k:'crash',add:0.035,lim:0.4,closed:true,t:'Биржевой крах: кредит закрыт'};};
      G.cash=1000;draftKeep=null;openDesigner('middle');const b=document.querySelector('#sheetBody [data-act=startdev]');return {dis:b.disabled,no:+b.dataset.no||0};}""")
    pg.wait_for_timeout(200)
    r2 = pg.evaluate("()=>{const b=document.querySelector('#sheetBody [data-act=startdev]'),n=document.querySelector('#sheetBody .cr81-top');return {note:b.title,link:!!(n&&n.querySelector('[data-act=jump][data-t=plant][data-k=fin]')),btn:b.textContent};}")
    CK(r['dis'] and r['no'] > 0 and 'банк закрыл кредит' in r2['btn'] and 'биржевой крах' in r2['note'].lower() and r2['link'], '81.4: банк закрыл кредит — кнопка серая, в ней «не хватает … · банк закрыл кредит», почему — в подсказке, «Финансы» — в строке долга: «%s»' % r2['note'][:140])
    pg.screenshot(path=out + 'startdev_closed.png')
    # черновик не теряется: закрыли лист — «Продолжить черновик»
    pg.evaluate("()=>{draft.name='Мой черновик';closeSheet();creditState=window.__cs;G.cash=5e7;render();}"); pg.wait_for_timeout(200)
    pg.evaluate("()=>{tab='models';render();}"); pg.wait_for_timeout(200)
    pg.click('[data-act=design]'); pg.wait_for_timeout(300)
    CK(pg.locator('#sheetBody [data-act=draftBack]').count() == 1 and 'Мой черновик' in pg.inner_text('#sheetBody [data-act=draftBack]'), 'сходили из конструктора и вернулись: на первом шаге — «Продолжить черновик „Мой черновик“»')
    pg.click('#sheetBody [data-act=draftBack]'); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>!!draft&&draft.name==='Мой черновик'&&!!document.querySelector('#sheetBody [data-act=startdev]')"), 'черновик открылся в конструкторе с теми же узлами')
    pg.evaluate("()=>{closeSheet();draftKeep=null;}")
    # ---------- другие кнопки трат: мощности, дилеры, технологии ----------
    r = pg.evaluate("""()=>{const s=G;s.cash=2000;s.loan=0;tab='plant';render();const B=[...document.querySelectorAll('#view button[data-cr]')].map(b=>b.dataset.act);
      tab='market';mk9Set(s,s.country);render();const B2=[...document.querySelectorAll('#view button[data-cr]')].map(b=>b.dataset.act);return {plant:[...new Set(B)],market:[...new Set(B2)],notes:document.querySelectorAll('#view .cr80-note').length};}""")
    CK(len(r['plant']) >= 1 and len(r['market']) >= 1, 'при пустой кассе кнопки «Завода» (%s) и «Рынка» (%s) работают в кредит' % (', '.join(r['plant'][:5]), ', '.join(r['market'][:4])))
    c = pg.evaluate("()=>{tab='plant';render();const b=document.querySelector('#view button[data-act=whAdd][data-cr]')||document.querySelector('#view button[data-act=capAdd][data-cr]');if(!b)return null;return {act:b.dataset.act,n:b.dataset.n,cr:+b.dataset.cr,room:maxLoan(G)};}")
    if c:
        w0 = pg.evaluate("()=>({wh:(G.whBuild||[]).length,cap:(G.capBuild||[]).length,loan:G.loan})")
        sel = '#view button[data-act=%s][data-n="%s"]' % (c['act'], c['n'])
        pg.click(sel); pg.wait_for_timeout(300)
        if c['cr'] > c['room'] * 0.25: pg.click(sel); pg.wait_for_timeout(300)
        w1 = pg.evaluate("()=>({wh:(G.whBuild||[]).length,cap:(G.capBuild||[]).length,loan:G.loan,cash:G.cash})")
        CK((w1['wh'] > w0['wh'] or w1['cap'] > w0['cap']) and w1['loan'] > w0['loan'] and w1['cash'] >= 0, 'стройка в кредит одной кнопкой (%s): долг %d → %d' % (c['act'], w0['loan'], w1['loan']))
    else:
        CK(False, 'кнопка стройки с пометкой «в кредит» нашлась')
    # ---------- 8.43: «Тата» после выхода в Японию ----------
    CK(load(pg, 'tata-1961-05'), 'сохранение автора «Тата» (май 1961) загрузилось')
    pg.evaluate("()=>{const s=G;s.cash=Math.max(s.cash,185000);impUp(s,'jp');buyDealers(s,'jp',47);for(let i=0;i<8&&s.m===4;i++){s.pending=[];step();}s.pending=[];tab='models';subSet&&0;render();}"); pg.wait_for_timeout(400)
    r = pg.evaluate("()=>{const md=G.models.find(m=>m.name==='T Ek');const h=planCard(G);return {loss:md.lossIn,sum:/автоплан не возит в убыток: Япония/.test(h)||/loss80/.test(h),over:G.over,cash:G.cash,jp:((G.last.mk.jp||{}).msold)||0};}")
    CK(r['loss'] and r['loss'].get('jp', 0) > 0 and r['sum'] and not r['over'] and r['jp'] == 0, '«Тата», месяц после выхода в Японию: в убыток автоплан не возит (минус %s на мотоцикле), строка об этом — в «Выпуске и складе»' % (r['loss'] or {}).get('jp'))
    pg.evaluate("()=>{G.pending=[];try{closePaper();}catch(e){}G.ui=G.ui||{};if(!isOpen('planlist'))ACT.fold({k:'planlist'});tab='models';render();const e=document.querySelector('.loss80');if(e)e.scrollIntoView({block:'center'});}"); pg.wait_for_timeout(300)
    pg.screenshot(path=out + 'tata_loss.png')
    has = pg.evaluate("()=>({line:!!document.querySelector('#view .loss80'),ok:!!document.querySelector('#view .loss80 [data-act=lossOk]'),pmk:!!document.querySelector('#view .loss80 [data-act=pmk]'),txt:(document.querySelector('#view .loss80')||{textContent:''}).textContent})")
    CK(has['line'] and has['ok'] and has['pmk'] and 'В Японии каждый «T Ek» — минус' in has['txt'], 'на экране «Модели»: «%s»' % ' '.join(has['txt'].split())[:170])
    if has['pmk']:
        pg.click('#view .loss80 [data-act=pmk]'); pg.wait_for_timeout(300)
        CK(pg.evaluate("()=>pmkOf(G,'jp')>1&&!document.querySelector('#view .loss80')"), 'кнопка цены: в Японии цена выше домашней, строка «в убыток» ушла')
    CK(pg.evaluate("()=>ERRLOG.list.length") == 0 and not errs, 'журнал ошибок пуст, ошибок страницы нет %s' % (errs[:2] if errs else ''))
    ctx.close(); b.close()
print('OK: %d из %d' % (ok, ok + bad) if not bad else 'FAILED %d (прошло %d)' % (bad, ok))
sys.exit(1 if bad else 0)
