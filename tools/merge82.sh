#!/bin/bash
# 0.82: влить ветку сессии в текущую: tools/merge82.sh <ветка или коммит> "<сообщение>"
# ERA=1 — ещё пересчитать рекорд эпохи (2 мин): после последнего слияния.
# Порождённые файлы (сборка, 97-guard80.js, 16a-era.js) пересобираются, suites.txt — обе правки. Другие конфликты — остановка.
set -e
B=$1; M=${2:-"0.82: влита $1"}
git merge --no-ff --no-commit "$B" >/tmp/merge82.log 2>&1 || true
for f in $(git diff --name-only --diff-filter=U); do case $f in
  docs/index.html|app/src/main/assets/index.html|game/src/js/97-guard80.js|game/src/js/16a-era.js) git checkout --ours -- "$f"; git add "$f";;
  game/test/suites.txt) sed -i '/^<<<<<<< /d;/^=======$/d;/^>>>>>>> /d' "$f"; awk '!(/^[a-z_0-9]+\.(js|py)/ && s[$1 FS $2]++)' "$f" > /tmp/suites.tmp && cp /tmp/suites.tmp "$f"; git add "$f";;
  *) echo "КОНФЛИКТ: $f"; bad=1;; esac; done
[ -n "$bad" ] && { echo 'решить вручную, затем: python3 tools/gen_guard80.py; node tools/gen_era.js; python3 game/build.py; git commit'; exit 1; }
python3 tools/gen_guard80.py; [ -n "$ERA" ] && node tools/gen_era.js >/dev/null; python3 game/build.py | tail -1; python3 game/test/order81.py | tail -2
git add -A; git commit -qm "$M

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RwF7WM2SC9ib4mC7EmpBCY"; git log --oneline -1
