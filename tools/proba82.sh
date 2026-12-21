#!/bin/bash
# 0.82: собрать пробу из коммита: tools/proba82.sh <коммит> <№> "<что нового>"  — готовит (без пуша) коммиты: веб — ветка proba-0.82
# (docs/proba поверх origin/main), APK — ветка trial-next (родитель origin/trial). Без фото пилотов (21a9-drvphoto81.js — ждёт ответа автора о правах).
set -e
C=$(git rev-parse "$1"); S=$(git rev-parse --short=7 "$C"); N=$2; T=$3; W=${PROBA_DIR:-/tmp/proba82}; VER=0.82
SIG=$'\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01RwF7WM2SC9ib4mC7EmpBCY'
git fetch -q origin main trial; rm -rf "$W"; git worktree prune; mkdir -p "$W"
git worktree add -q --detach "$W/b" "$C"
(cd "$W/b"; git rm -q --ignore-unmatch game/src/js/21a9-drvphoto81.js; python3 game/build.py | tail -1; git add -A; TREE=$(git write-tree)
 git branch -f trial-next $(git commit-tree "$TREE" -p origin/trial -m "Пробный APK $VER №$N: дерево wip-0.82 $S без фото пилотов ($T)$SIG"))
git worktree add -q -B proba-0.82 "$W/w" origin/main
P=$W/w/docs/proba
for d in $(cd "$W/b/docs"; ls -d */); do [ "$d" = proba/ ] && continue; rm -rf "$P/$d"; cp -r "$W/b/docs/$d" "$P/$d"; done
python3 tools/make_proba.py "$W/b/docs/index.html" "$P/index.html" $VER
sed -i "s/0\.8[0-9]/$VER/g" "$P/manifest.webmanifest"; sed -i "s/^const CACHE='[^']*'/const CACHE='avtoimperia-proba-v082-$N'/" "$P/sw.js"
(cd "$W/w"; git add -A docs/proba; git commit -qm "Веб-проба $VER №$N: сборка wip-0.82 $S без фото пилотов ($T)$SIG"; git diff --stat HEAD~1 -- . ':!docs/proba' | tail -1; git diff --stat HEAD~1 | tail -1)
git log -1 --format='веб: %h %s' proba-0.82 | cut -c1-120; git log -1 --format='APK: %h %s' trial-next | cut -c1-120
