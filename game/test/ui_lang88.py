# 0.88 (88.9): выбор языка и английские экраны на ширине 360 px.
#   python3 game/test/ui_lang88.py          — собирает английскую страницу сам (tools/i18n), русскую берёт из docs/index.html
#   ALL=1 python3 …                         — когда перевод полный: ни одной русской буквы ни на одной вкладке
# Проверяется: без метки сборщика выбора нет; первый запуск — экран языка, предложен язык устройства; переход туда и обратно
# открывает ту же партию на той же вкладке; у кого партии уже есть — экрана нет, пункт в меню есть; страница не шире 360 px.
from playwright.sync_api import sync_playwright
from _paths import ROOT, OUT, save_code
import os, sys, json, re, subprocess, tempfile, shutil, functools, http.server, threading
sys.path.insert(0, os.path.join(ROOT, 'game'))
import build as B
out = OUT('ui_lang88'); ok = bad = 0
def T(n, c, x=None):
    global ok, bad
    if c: ok += 1
    else: bad += 1
    print(('  ok   ' if c else '  FAIL ') + n + ('' if c or x is None else ' — ' + str(x)[:400]))
if not os.environ.get('NOBUILD'): B.build_en()
tmp = tempfile.mkdtemp(prefix='lang88-')
for f in os.listdir(os.path.join(ROOT, 'docs')):
    if f not in ('index.html', 'sw.js'): os.symlink(os.path.join(ROOT, 'docs', f), os.path.join(tmp, f))
ru = open(os.path.join(ROOT, 'docs/index.html'), encoding='utf-8').read()
if 'const LANG88=' not in ru:   # страница собрана до 74a-lang88.js — собрать из исходников, не трогая docs
    js = '\n'.join(open(f, encoding='utf-8').read() for f in sorted(B.glob.glob(os.path.join(ROOT, 'game/src/js/*.js'))))
    ru = B.rd('wrap/docs_head.html') + B.rd('src/head.html') + '<style>\n' + B.rd('src/style.css') + '</style>\n' + B.rd('src/body.html') + '<script>\n' + js + '</script>\n' + B.rd('wrap/docs_tail.html')
off = ru.replace(B.LANG_HEAD, '')
open(os.path.join(tmp, 'off.html'), 'w', encoding='utf-8').write(off)
open(os.path.join(tmp, 'index.html'), 'w', encoding='utf-8').write(off.replace('</head><body>\n', '</head><body>\n' + B.LANG_HEAD, 1))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class S(http.server.ThreadingHTTPServer):
    def handle_error(self, *a): pass   # переход на другую страницу обрывает загрузку этой
srv = S(('127.0.0.1', 0), functools.partial(H, directory=tmp)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/' % srv.server_port
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
CYR = """()=>{const L=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(/[А-Яа-яЁё]/.test(n.nodeValue)&&!/SCRIPT|STYLE/.test(n.parentNode.nodeName)&&n.parentNode.offsetParent&&n.nodeValue.trim()!=='🌐 Русский')L.push(n.nodeValue.trim().slice(0,70));return L;}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx(loc):
        c = b.new_context(viewport={'width': 360, 'height': 780}, device_scale_factor=2, locale=loc); c.add_init_script(INIT); pg = c.new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e)[:300])); return c, pg, err
    c, pg, err = ctx('en-US'); pg.goto(U + 'off.html'); pg.wait_for_timeout(900)
    T('без метки сборщика нет ни экрана, ни пункта', pg.evaluate("()=>!document.getElementById('lang88')&&!document.querySelector('[data-act=lang88]')&&!lang88On()"))
    c.close()
    c, pg, err = ctx('ru-RU'); pg.goto(U + 'index.html'); pg.wait_for_timeout(900)
    T('первый запуск, телефон по-русски: предложен русский', pg.evaluate("()=>{const b=document.querySelector('#lang88 .btn.primary');return b&&b.dataset.k;}") == 'ru')
    pg.click('#lang88 [data-k=ru]'); pg.wait_for_timeout(200)
    T('выбран русский: экран закрыт, остались', pg.evaluate("()=>!document.getElementById('lang88')&&lang88Cur()==='ru'&&lang88Saved()==='ru'"))
    pg.reload(); pg.wait_for_timeout(900); T('второй запуск — без вопроса, пункт в меню есть', pg.evaluate("()=>!document.getElementById('lang88')&&!!document.querySelector('#menuScreen [data-act=lang88]')"))
    c.close()
    c, pg, err = ctx('en-US'); pg.goto(U + 'index.html'); pg.wait_for_timeout(900)
    T('телефон по-английски: предложен английский', pg.evaluate("()=>{const b=document.querySelector('#lang88 .btn.primary');return b&&b.dataset.k;}") == 'en'); pg.screenshot(path=out + 'first.png')
    pg.click('#lang88 [data-k=en]'); pg.wait_for_url('**/en.html'); pg.wait_for_timeout(1500)
    T('открылась английская страница, меню по-английски', pg.evaluate("()=>lang88Cur()==='en'&&/New game/.test(document.getElementById('menuScreen').innerText)&&document.documentElement.lang==='en'"))
    L = pg.evaluate(CYR); T('в меню нет русских букв', not L, L); pg.screenshot(path=out + 'menu.png')
    pg.goto(U + 'index.html'); pg.wait_for_url('**/en.html'); T('русский адрес при выбранном английском сразу ведёт на английскую', True)
    pg.wait_for_timeout(900)
    pg.click('[data-act=newgame]'); pg.wait_for_timeout(400); pg.screenshot(path=out + 'newgame.png'); L = pg.evaluate(CYR); T('новая игра — без русских букв', not L, L)
    f = pg.evaluate("()=>{const e=document.getElementById('cname');if(!e)return null;const at=e.getAttribute('value');return [at,e.value];}")
    T('имя фирмы в поле: на экране английское, игре — русское', bool(f) and not re.search('[А-я]', f[0]) and bool(re.search('[А-я]', f[1])), f)
    pg.evaluate("()=>{const b=[...document.querySelectorAll('#sheet [data-act]')].find(x=>/Found the company/.test(x.innerText));if(b)b.click();}"); pg.wait_for_timeout(700)
    g = pg.evaluate("()=>G&&[G.company,document.getElementById('co').innerText]"); T('партия начата: в сохранении имя русское, в шапке — английское', bool(g) and bool(re.search('[А-я]', g[0])) and not re.search('[А-я]', g[1]), g); pg.screenshot(path=out + 'start.png')
    pg.evaluate("async c=>{await loadCode(c);save();closeSheet();closePaper();hideMainMenu();tab='fin';render();}", save_code('duryea-1908-10')); pg.wait_for_timeout(400)
    st = pg.evaluate("()=>JSON.stringify([G.company,G.y,G.m,G.cash,G.log.length,tab])")
    for t in ['plant', 'models', 'fin', 'market', 'race', 'log']:
        pg.evaluate("t=>{closeSheet();closePaper();document.querySelector('.tab[data-t=\"'+t+'\"]').click();scrollTo(0,0);}", t); pg.wait_for_timeout(300); pg.screenshot(path=out + t + '.png')
        w = pg.evaluate("()=>document.documentElement.scrollWidth"); T('вкладка ' + t + ': не шире экрана', w <= 361, w)
        if os.environ.get('ALL'): L = pg.evaluate(CYR); T('вкладка ' + t + ': русских букв нет', not L, L[:12])
    pg.evaluate("()=>{tab='fin';render();ACT.menu({});}"); pg.wait_for_timeout(300); pg.screenshot(path=out + 'sheet.png')
    pg.click('#sheet [data-act=lang88]'); pg.wait_for_url(lambda u: 'index.html' in u); pg.wait_for_timeout(1500)
    s2 = pg.evaluate("()=>JSON.stringify([G&&G.company,G&&G.y,G&&G.m,G&&G.cash,G&&G.log.length,tab])"); T('на русский: та же партия, та же вкладка', st == s2, [st, s2]); T('и она по-русски', pg.evaluate("()=>/Финансы/.test(document.querySelector('.tab.on').textContent)"))
    pg.evaluate("()=>{lang88Go('en');}"); pg.wait_for_url('**/en.html'); pg.wait_for_timeout(1500)
    s3 = pg.evaluate("()=>JSON.stringify([G&&G.company,G&&G.y,G&&G.m,G&&G.cash,G&&G.log.length,tab])"); T('и обратно', st == s3, [st, s3])
    pg.evaluate("()=>{G.pending=[];step();save();render();afterStep();}"); pg.wait_for_timeout(700); pg.screenshot(path=out + 'month.png')
    T('ошибок страницы нет', not err, err[:3]); T('журнал ошибок игры пуст', pg.evaluate("()=>ERRLOG.list.length") == 0, pg.evaluate("()=>ERRLOG.list.slice(0,3).map(e=>e.msg+' '+e.where)"))
    c.close()
    c, pg, err = ctx('en-US'); pg.goto(U + 'off.html'); pg.evaluate("async c=>{await loadCode(c);save();}", save_code('duryea-1908-10')); pg.goto(U + 'index.html'); pg.wait_for_timeout(1200)
    T('партии уже есть — не спрашиваем, остаёмся на русском', pg.evaluate("()=>!document.getElementById('lang88')&&lang88Saved()==='ru'")); c.close(); b.close()
shutil.rmtree(tmp, ignore_errors=True)
print('ui_lang88: %d ok, %d плохо; снимки — %s' % (ok, bad, out)); sys.exit(1 if bad else 0)
