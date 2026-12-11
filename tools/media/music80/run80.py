"""Музыка 0.80 (блок 11) — задания CI на ветке wip-0.80-music.

Задания — строки файла tools/media/music80/jobs.txt:
  wikitext — вики-текст и метаданные страниц файлов Commons для указателя игры (index-records.json) и новых записей (new.json):
             год записи, исполнитель, лицензия — для паспорта каждой записи (ТЗ 8.15, п. 1). Результат — media80/wikitext/*.txt, media80/meta.json
  minjust  — Федеральный список экстремистских материалов (minjust.gov.ru, CSV) и сверка с ним всех названий музыки игры
             (решение 31, 8.15). Результат — media80/minjust.json (сверка) и media80/minjust.log
  cut      — новые записи (new.json): загрузка с Commons, бережная реставрация старых пластинок, AAC → media80/clips/<id>.m4a
  publish  — выложить media80/clips/*.m4a в релиз music: только новые имена m80_*; чужие файлы не перезаписываются
Всё, что пишут задания, коммитится в ту же ветку, в папку media80 (она не запускает workflow снова).
"""
import json, os, re, subprocess, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
OUT = os.path.join(ROOT, 'media80')
UA = {'User-Agent': 'Avtoimperia/0.80 music credits (github.com/akechko-tech/avtoimperia)'}
LOGL = []


def log(*a):
    s = ' '.join(str(x) for x in a)
    print(s, flush=True)
    LOGL.append(s)


def get(url, tries=5, timeout=90, raw=False):
    for k in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()
            return r if raw else r.decode('utf-8', 'replace')
        except Exception as e:
            log('get retry', k + 1, url[:120], repr(e)[:160])
            time.sleep((60 if '429' in repr(e) else 5) * (k + 1))
    raise RuntimeError('get failed: ' + url)


def capi(**p):
    p.update(format='json', formatversion='2')
    return json.loads(get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)))


def titles_all():
    L = []
    p = os.path.join(HERE, 'index-records.json')
    if os.path.exists(p):
        for r in json.load(open(p, encoding='utf-8')):
            L.append((r['id'], 'File:' + urllib.parse.unquote(r['page'].split('File:', 1)[1]).replace('_', ' ')))
    p = os.path.join(HERE, 'new.json')
    if os.path.exists(p):
        for r in json.load(open(p, encoding='utf-8')):
            L.append((r['id'], r['title']))
    return L


def wikitext():
    D = os.path.join(OUT, 'wikitext')
    os.makedirs(D, exist_ok=True)
    L = titles_all()
    meta = {}
    for i in range(0, len(L), 40):
        part = L[i:i + 40]
        d = capi(action='query', prop='revisions|imageinfo', rvprop='content', rvslots='main',
                 iiprop='url|size|mime|extmetadata', titles='|'.join(t for _, t in part))
        pages = {p['title']: p for p in d['query'].get('pages', [])}
        norm = {n['from']: n['to'] for n in d['query'].get('normalized', [])}
        for cid, t in part:
            p = pages.get(norm.get(t, t))
            if not p or p.get('missing'):
                log('missing', cid, t)
                meta[cid] = {'title': t, 'missing': True}
                continue
            txt = p['revisions'][0]['slots']['main']['content'] if p.get('revisions') else ''
            open(os.path.join(D, cid + '.txt'), 'w', encoding='utf-8').write(txt)
            ii = (p.get('imageinfo') or [{}])[0]
            em = ii.get('extmetadata') or {}
            meta[cid] = {'title': p['title'], 'url': ii.get('url'), 'size': ii.get('size'), 'mime': ii.get('mime'),
                         'page': ii.get('descriptionurl'),
                         **{k: re.sub(r'<[^>]+>', '', str((em.get(k) or {}).get('value', '')))[:400]
                            for k in ('LicenseShortName', 'Artist', 'DateTimeOriginal', 'Credit', 'UsageTerms', 'ImageDescription', 'Categories')}}
        time.sleep(1)
    json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    log('wikitext', len(meta), 'pages')


def minjust():
    """Список Минюста целиком (CSV) и сверка по названиям: точное вхождение нормализованного названия в строку списка."""
    urls = ['https://minjust.gov.ru/uploaded/files/exportfsm.csv', 'https://minjust.gov.ru/ru/extremist-materials/?download=csv']
    data = None
    for u in urls:
        try:
            data = get(u, tries=3, timeout=120, raw=True)
            if len(data) > 100000:
                log('minjust csv', u, len(data))
                break
        except Exception as e:
            log('minjust fail', u, repr(e)[:200])
        data = None
    res = {'fetched': time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime()), 'ok': bool(data)}
    if not data:
        json.dump(res, open(os.path.join(OUT, 'minjust.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        return
    for enc in ('utf-8-sig', 'cp1251'):
        try:
            text = data.decode(enc)
            break
        except Exception:
            continue
    # сам список в репозиторий не кладём: только число строк и совпадения
    rows = [ln for ln in text.splitlines() if ln.strip()]
    res['rows'] = len(rows)
    norm = lambda s: re.sub(r'[^0-9a-zа-яё]+', ' ', s.lower().replace('ё', 'е')).strip()
    NR = [norm(r) for r in rows]
    names = json.load(open(os.path.join(HERE, 'check-names.json'), encoding='utf-8'))
    hits = {}
    for key, variants in names.items():
        for v in variants:
            nv = norm(v)
            if len(nv) < 5:
                continue
            pat = re.compile(r'(?:^| )' + re.escape(nv) + r'(?: |$)')
            for i, r in enumerate(NR):
                if pat.search(r):
                    hits.setdefault(key, []).append({'variant': v, 'row': rows[i][:600]})
    res['checked'] = len(names)
    res['hits'] = hits
    json.dump(res, open(os.path.join(OUT, 'minjust.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    log('minjust rows', len(rows), 'checked', len(names), 'hits', len(hits))


def release_assets():
    r = subprocess.run(['gh', 'release', 'view', 'music', '--json', 'assets'], capture_output=True, text=True)
    return {a['name']: a['size'] for a in json.loads(r.stdout).get('assets', [])} if r.returncode == 0 else {}


def upload(path):
    r = subprocess.run(['gh', 'release', 'upload', 'music', path, '--clobber'], capture_output=True, text=True)
    if r.returncode != 0: log('publish failed', os.path.basename(path), (r.stderr or '')[-200:])
    return r.returncode == 0


def PUBLISHED():
    p = os.path.join(OUT, 'published.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(' '.join(cmd[:3]) + ': ' + (r.stderr or '')[-300:])
    return r.stdout


def cut():
    L = json.load(open(os.path.join(HERE, 'new.json'), encoding='utf-8'))
    D = os.path.join(OUT, 'clips')
    os.makedirs(D, exist_ok=True)
    manp = os.path.join(OUT, 'clips.json')
    man = json.load(open(manp, encoding='utf-8')) if os.path.exists(manp) else {}
    titles = sorted({e['title'] for e in L})
    info = {}
    for i in range(0, len(titles), 40):
        d = capi(action='query', prop='videoinfo', viprop='url|size|mime|derivatives', titles='|'.join(titles[i:i + 40]))
        norm = {n['from']: n['to'] for n in d['query'].get('normalized', [])}
        by = {p['title']: p for p in d['query'].get('pages', [])}
        for t in titles[i:i + 40]:
            p = by.get(norm.get(t, t))
            if p and (p.get('videoinfo') or p.get('imageinfo')):
                info[t] = (p.get('videoinfo') or p.get('imageinfo'))[0]
    tmp = '/tmp/_m80_src.bin'
    t_start = time.time(); budget = float(os.environ.get('CUT_MINUTES', '110')) * 60; done_n = 0
    pubp = os.path.join(OUT, 'published.json'); pub = PUBLISHED()
    for e in L:
        if time.time() - t_start > budget:
            log('cut: время вышло — остальное в следующий запуск'); break
        cid = e['id']
        out = os.path.join(D, cid + '.m4a')
        key = json.dumps([e['title'], e.get('t', 0), e.get('d'), e.get('hist', 0), e.get('kb', 0), 'v3'])
        if man.get(cid, {}).get('key') == key and (os.path.exists(out) or (cid + '.m4a') in pub):
            continue
        v = info.get(e['title'])
        if not v:
            log('cut: no info', cid, e['title'])
            continue
        try:
            # большой оригинал (wav, flac) — берём mp3-перекодировку Commons: быстрее и без лимита на объём
            url = v['url']
            if (v.get('size') or 0) > 8e6:
                mp3 = [x.get('src') for x in (v.get('derivatives') or []) if 'mp3' in (x.get('transcodekey') or x.get('type') or '')]
                if mp3: url = mp3[0]
            open(tmp, 'wb').write(get(url, raw=True, timeout=300))
            time.sleep(20)   # upload.wikimedia.org отвечает 429 на частые загрузки оригиналов — не чаще трёх файлов в минуту
            dur = float(sh(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', tmp]).strip() or 0)
            d = min(e.get('d') or dur, dur)
            t0 = e.get('t', 0)
            fo = 3.0 if t0 + d < dur - 1 else 0.8
            fade = 'afade=t=in:st=0:d=%.2f,afade=t=out:st=%.2f:d=%.2f' % (0.25 if t0 > 0 else 0.02, max(0, d - fo), fo)
            if e.get('hist'):
                # пластинка или валик: без гула и шипения, щелчки — бережно; моно
                af = 'highpass=f=60,lowpass=f=%d,adeclick=w=55:o=75,adeclip,afftdn=nr=12:nf=-40:tn=1,%s,loudnorm=I=-16:TP=-1.5:LRA=11' % (e.get('lp') or 8500, fade)
                ac, kb = '1', e.get('kb') or 64
            else:
                af = fade + ',loudnorm=I=-16:TP=-1.2:LRA=12'
                ac, kb = '2', e.get('kb') or 96
            sh(['ffmpeg', '-v', 'error', '-ss', '%.2f' % t0, '-i', tmp, '-t', '%.2f' % d, '-vn', '-af', af, '-ac', ac, '-ar', '44100',
                '-c:a', 'aac', '-b:a', '%dk' % kb, '-movflags', '+faststart', '-y', out])
            man[cid] = {'key': key, 'title': e['title'], 'page': v.get('descriptionurl'), 'd': round(d, 1), 'size': os.path.getsize(out)}
            log('cut', cid, round(d), 's', os.path.getsize(out))
            if upload(out):
                pub[cid + '.m4a'] = os.path.getsize(out); json.dump(pub, open(pubp, 'w', encoding='utf-8'), indent=1)
            done_n += 1
            if done_n % 8 == 0:
                json.dump(man, open(manp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); git_sync('cut ' + str(done_n))
        except Exception as ex:
            log('cut error', cid, repr(ex)[:300])
        json.dump(man, open(manp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if os.path.exists(tmp):
        os.remove(tmp)


def publish():
    D = os.path.join(OUT, 'clips')
    files = sorted(f for f in os.listdir(D) if f.endswith('.m4a') and f.startswith('m80_')) if os.path.isdir(D) else []
    have = release_assets()
    pub = {k: v for k, v in have.items() if k.startswith('m80_')}   # опись — по самому релизу
    for f in files:
        p = os.path.join(D, f)
        if have.get(f) == os.path.getsize(p):
            pub[f] = have[f]
            continue
        # только свои новые имена (m80_*): чужие записи релиза не трогаем
        r = subprocess.run(['gh', 'release', 'upload', 'music', p, '--clobber'], capture_output=True, text=True)
        if r.returncode == 0:
            pub[f] = os.path.getsize(p)
            log('published', f)
        else:
            log('publish failed', f, (r.stderr or '')[-200:])
        time.sleep(1.2)
    json.dump(pub, open(os.path.join(OUT, 'published.json'), 'w', encoding='utf-8'), indent=1)
    log('published total', len(pub), 'of', len(files))


def render():
    """свои пьесы страны × десятилетия (tunes80.json) → media80/clips/m80_own_*.m4a; сведения — media80/own80.json"""
    sys.path.insert(0, HERE)
    import anthem80
    D = os.path.join(OUT, 'clips'); os.makedirs(D, exist_ok=True)
    idx = anthem80.render80(os.path.join(HERE, 'tunes80.json'), D, log, set(PUBLISHED()))
    json.dump({k: {x: v[x] for x in v if x != 'key'} for k, v in idx.items()}, open(os.path.join(OUT, 'own80.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


JOBS = {'wikitext': wikitext, 'minjust': minjust, 'cut': cut, 'render': render, 'publish': publish}

def git_sync(msg=None):
    """в CI: описи прошлых запусков — из ветки (чтобы не резать и не сочинять заново то, что уже выложено); после задания — коммит описей"""
    if not os.environ.get('GITHUB_ACTIONS'): return
    br = os.environ.get('GITHUB_REF_NAME', 'wip-0.80-music')
    if msg is None:
        subprocess.run(['git', 'fetch', '-q', 'origin', br]); subprocess.run(['git', 'checkout', 'origin/' + br, '--', 'media80'])
        return
    subprocess.run('git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"; '
                   'git add -A media80 ":!media80/clips/*.m4a"; git commit -q -m "Музыка 0.80: %s" || true; '
                   'for k in 1 2 3; do git pull -q --rebase -X theirs origin %s && git push -q origin HEAD:%s && break; sleep 5; done' % (msg, br, br), shell=True)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    git_sync()
    jobs = [j.strip() for j in open(os.path.join(HERE, 'jobs.txt'), encoding='utf-8') if j.strip() and not j.startswith('#')]
    for j in jobs:
        log('== job', j)
        try:
            JOBS[j]()
        except Exception as e:
            log('job failed', j, repr(e)[:400])
        open(os.path.join(OUT, 'run80.log'), 'w', encoding='utf-8').write('\n'.join(LOGL) + '\n')
        git_sync(j)
    open(os.path.join(OUT, 'run80.log'), 'w', encoding='utf-8').write('\n'.join(LOGL) + '\n')
