#!/usr/bin/env python3
"""Собрать папку веб-пробы из веб-сборки: python3 tools/make_proba_dir.py <docs> <выход/proba> <версия> [значки]
   index.html — через make_proba.py; свой кэш в sw.js (чужие кэши не трогает); манифест «Проба X»; значки с полосой «ПРОБА X»;
   данные (фото, кинохроника, музыка, звук, голос, сценарии, рельеф, текстуры) — копией, как у пробы 0.77."""
import os, re, shutil, subprocess, sys, json
D, O, ver = sys.argv[1], sys.argv[2], sys.argv[3]
ICONS = sys.argv[4] if len(sys.argv) > 4 else os.path.join(os.path.dirname(__file__), 'proba80')
if os.path.exists(O): shutil.rmtree(O)
os.makedirs(O)
# 0.81: все папки данных сборки (в 0.81 добавился рельеф театров th81), кроме самой пробы
for d in sorted(os.listdir(D)):
    if d != 'proba' and os.path.isdir(os.path.join(D, d)): shutil.copytree(os.path.join(D, d), os.path.join(O, d))
subprocess.check_call([sys.executable, os.path.join(os.path.dirname(__file__), 'make_proba.py'), os.path.join(D, 'index.html'), os.path.join(O, 'index.html'), ver])
sw = open(os.path.join(D, 'sw.js'), encoding='utf-8').read()
v = ver.replace('.', '')
sw, n = re.subn(r"const CACHE='[^']*';", "// Веб-проба для iPhone (папка /proba): свой кэш; чужие кэши (основная игра) не трогает\nconst CACHE='avtoimperia-proba-v%s';" % v.zfill(3), sw, count=1)
sw, m = re.subn(r"ks\.filter\(k=>k!==CACHE\)", "ks.filter(k=>k!==CACHE&&k.indexOf('avtoimperia-proba-')===0)", sw, count=1)
if n != 1 or m != 1: sys.exit('sw.js: %d %d' % (n, m))
open(os.path.join(O, 'sw.js'), 'w', encoding='utf-8').write(sw)
mf = json.load(open(os.path.join(D, 'manifest.webmanifest'), encoding='utf-8'))
mf.update({'name': 'Автоимперия · проба %s' % ver, 'short_name': 'Проба %s' % ver,
           'description': 'Пробная сборка %s (веб, для iPhone): тестовые и легендарные сценарии; свои сохранения, основную игру не трогает' % ver})
open(os.path.join(O, 'manifest.webmanifest'), 'w', encoding='utf-8').write(json.dumps(mf, ensure_ascii=False, indent=2) + '\n')
for f in ['icon-512.png', 'icon-192.png', 'icon-maskable-512.png', 'apple-touch-icon.png']:
    shutil.copyfile(os.path.join(ICONS, f), os.path.join(O, f))
print('проба', ver, '→', O)
