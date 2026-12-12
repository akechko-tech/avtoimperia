"""Распознавание слов 25 песен, ждущих решения автора (Р1), — для проверки смысла текста.
Запускается заданием CI «Слова песен» в ветке lyrics80. Для каждой записи: текст на языке песни
и перевод на английский (Whisper, модель medium). Итог — tools/media/lyrics80/out/<id>.txt.
"""
import os, subprocess, sys, urllib.request, whisper

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)
BASE = 'https://github.com/akechko-tech/avtoimperia/releases/download/music/'
model = whisper.load_model(os.environ.get('WHISPER_MODEL', 'medium'))
for line in open(os.path.join(HERE, 'list.txt'), encoding='utf-8'):
    p = line.split()
    if not p:
        continue
    sid, lang = p[0], (p[1] if len(p) > 1 else None)
    dst = os.path.join(OUT, sid + '.txt')
    if os.path.exists(dst):
        continue
    src = os.path.join('/tmp', sid + '.m4a')
    try:
        urllib.request.urlretrieve(BASE + sid + '.m4a', src)
    except Exception as e:
        open(dst, 'w', encoding='utf-8').write('ошибка загрузки: %s\n' % e)
        continue
    parts = ['# ' + sid + (' (' + lang + ')' if lang else '')]
    opts = dict(condition_on_previous_text=False, fp16=False)
    r = model.transcribe(src, language=lang, task='transcribe', **opts)
    parts.append('## Текст\n' + '\n'.join(s['text'].strip() for s in r['segments']))
    if lang != 'en':
        t = model.transcribe(src, language=lang, task='translate', **opts)
        parts.append('## Перевод на английский (машинный)\n' + '\n'.join(s['text'].strip() for s in t['segments']))
    open(dst, 'w', encoding='utf-8').write('\n\n'.join(parts) + '\n')
    print(sid, 'ok', flush=True)
