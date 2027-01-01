#!/bin/bash
# 0.88: веб-версия для iPhone (docs/proba в main, адрес …/avtoimperia/proba/) из коммита: tools/proba88.sh <коммит> <№>
# Готовит ветку proba-0.88 поверх origin/main, без пуша. Обе страницы (русская с выбором языка и английская), свои ключи хранения
# (сайт общий с основной игрой), без фото пилотов (как все веб-пробы: права — у владельцев снимков, сайт открытый).
set -e
C=$(git rev-parse "$1"); S=$(git rev-parse --short=7 "$C"); N=$2; W=${PROBA_DIR:-/tmp/proba88}; VER=0.88
git fetch -q origin main; rm -rf "$W"; git worktree prune; mkdir -p "$W"
git worktree add -q --detach "$W/b" "$C"
(cd "$W/b"; git rm -q --ignore-unmatch game/src/js/21a9-drvphoto81.js; python3 game/build.py --lang-ui | tail -1; python3 game/build.py --lang en | tail -1)
git worktree add -q -B proba-0.88 "$W/w" origin/main
P=$W/w/docs/proba
for d in $(cd "$W/b/docs"; ls -d */); do [ "$d" = proba/ ] && continue; rm -rf "$P/$d"; cp -r "$W/b/docs/$d" "$P/$d"; done
python3 - "$W/b/docs" "$P" "$VER" "$N" <<'PY'
import re,sys,json,shutil,os
D,P,ver,N=sys.argv[1:5]
for f,tag in(('index.html','новогодняя (веб '+N+')'),('en.html','New Year (web '+N+')')):
    s=open(f'{D}/{f}',encoding='utf-8').read()
    for a,b in(("const SAVE_PREFIX='avt8-'","const SAVE_PREFIX='avt8p-'"),("indexedDB.open('avtoimperia-saves'","indexedDB.open('avtoimperia-proba-saves'"),("localStorage.getItem('avtoimperia-v3')","localStorage.getItem('avtoimperia-proba-v3')")):
        if a not in s:sys.exit(f'{f}: нет строки {a}')
        s=s.replace(a,b)
    s=s.replace("'avtoimperia-v3'","'avtoimperia-proba-v3'")
    s,k=re.subn(r"(['\"`])avt-(?!engine)",r"\1avtp-",s)
    s,g=re.subn(r"const GAME_VER='[^']*'",f"const GAME_VER='{ver} · {tag}'",s)
    if g!=1:sys.exit(f'{f}: GAME_VER {g}')
    open(f'{P}/{f}','w',encoding='utf-8').write(s);print(f,'ключей',k,'размер',len(s))
sw=open(f'{D}/sw.js',encoding='utf-8').read()
sw,n=re.subn(r"const CACHE='[^']*';","// Веб-версия для iPhone (папка /proba): свой кэш; чужие кэши (основная игра) не трогает\nconst CACHE='avtoimperia-proba-v088-%s';"%N,sw,count=1)
sw,m=re.subn(r"ks\.filter\(k=>k!==CACHE\)","ks.filter(k=>k!==CACHE&&k.indexOf('avtoimperia-proba-')===0)",sw,count=1)
if n!=1 or m!=1:sys.exit('sw.js')
open(f'{P}/sw.js','w',encoding='utf-8').write(sw)
shutil.copyfile(f'{D}/manifest.webmanifest',f'{P}/manifest.webmanifest')
for f in('icon-512.png','icon-192.png','icon-maskable-512.png','apple-touch-icon.png'):shutil.copyfile(f'{D}/{f}',f'{P}/{f}')
PY
(cd "$W/w"; git add -A docs/proba; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "Веб-версия 0.88 №$N для iPhone: «Век моторов» / Motor Century, сборка wip-0.85 $S без фото пилотов (русский и английский, Новый год)"; git diff --stat HEAD~1 -- . ':!docs/proba' | tail -1; git diff --stat HEAD~1 | tail -1)
git log -1 --format='веб: %h %s' proba-0.88 | cut -c1-140
