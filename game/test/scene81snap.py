# Сцены карточек легендарных сценариев (81.41 п. 3–4), снимок настоящей 3D-сценой игры:
#   python3 game/test/scene81snap.py [id,id,…]      → docs/img/sc81/<id>.jpg (800×400, ≤90 КБ) и лист /tmp/sc81/sheet.png
# Сборку делает game/build.py (game/dist/avtoimperia.html); код сцен — game/test/sc81/*.js (в игру не входит), в страницу подключается здесь.
import sys, os, io, base64, glob
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'docs', 'img', 'sc81'); TMP = '/tmp/sc81'
ORDER = ['fordfer', 'lambofer', 'chevford', 'indharley', 'ford08', 'volvo27', 'vw45', 'toyota49', 'mini59', 'vaz66', 'hyundai68', 'tata54', 'rao56', 'honda58', 'bleriot09']
ids = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] != 'all' else ORDER
os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
JS = [os.path.join(HERE, 'sc81', 'core.js'), os.path.join(HERE, 'sc81', 'lib.js')] + sorted(glob.glob(os.path.join(HERE, 'sc81', 'scenes_*.js')))
MAXB = 90 * 1024
def save_jpg(im, fn):
    for q in (82, 80, 78, 75, 72, 68, 64, 60):
        b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True, progressive=False, subsampling=0 if q >= 78 else 2)
        if b.tell() <= MAXB: break
    open(fn, 'wb').write(b.getvalue()); return b.tell(), q
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,demoV:36}))")
    pg.goto('file://' + os.path.join(ROOT, 'game', 'dist', 'avtoimperia.html')); pg.wait_for_timeout(800)
    for f in JS: pg.add_script_tag(content=open(f, encoding='utf-8').read())
    ims = {}
    if os.environ.get('SC81OPT'): pg.evaluate('o=>{SC81.opt=o}', __import__('json').loads(os.environ['SC81OPT']))
    for i in ids:
        try:
            r = pg.evaluate("id=>SC81.render(id).toDataURL('image/png')", i)
        except Exception as e:
            print('FAIL', i, str(e)[:400]); continue
        im = Image.open(io.BytesIO(base64.b64decode(r.split(',')[1]))).convert('RGB'); im.save(os.path.join(TMP, i + '.png')); ims[i] = im
        n, q = save_jpg(im, os.path.join(OUT, i + '.jpg')); print(i, im.size, n // 1024, 'КБ q', q)
    # лист: 3 колонки
    allid = [i for i in ORDER if os.path.exists(os.path.join(OUT, i + '.jpg'))]
    if allid:
        cw, ch = 560, 280; cols = 3; rows = (len(allid) + cols - 1) // cols; S = Image.new('RGB', (cols * cw, rows * ch), '#222'); d = ImageDraw.Draw(S)
        for k, i in enumerate(allid):
            im = Image.open(os.path.join(OUT, i + '.jpg')).resize((cw - 4, ch - 4)); S.paste(im, ((k % cols) * cw + 2, (k // cols) * ch + 2)); d.text(((k % cols) * cw + 8, (k // cols) * ch + 6), i, fill='#fff')
        S.save(os.path.join(TMP, 'sheet.png')); print('лист', os.path.join(TMP, 'sheet.png'))
    print('errors', errs[:8]); b.close()
