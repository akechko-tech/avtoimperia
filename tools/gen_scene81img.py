# Сцены карточек легендарных сценариев (81.41 п. 3–4): docs/img/sc81/<id>.jpg → game/src/js/60t6-scene81img.js (SCENE81_IMG[id] = data:image/jpeg;base64,…)
# Кадры снимает game/test/scene81snap.py. Файл идёт в сборку после 60t5-legart81.js (там объявлен SCENE81_IMG); так кадр есть и в вебе, и в APK.
#   python3 tools/gen_scene81img.py
import os, base64, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs', 'img', 'sc81'); OUT = os.path.join(ROOT, 'game', 'src', 'js', '60t6-scene81img.js')
ORDER = ['fordfer', 'lambofer', 'chevford', 'indharley', 'ford08', 'volvo27', 'vw45', 'toyota49', 'mini59', 'vaz66', 'hyundai68', 'tata54', 'rao56', 'honda58', 'bleriot09']
ids = [i for i in ORDER if os.path.exists(os.path.join(SRC, i + '.jpg'))]
rows = []
for i in ids:
    b = open(os.path.join(SRC, i + '.jpg'), 'rb').read()
    rows.append("  %s:'data:image/jpeg;base64,%s'" % (i, base64.b64encode(b).decode('ascii')))
js = ("/* ===== 0.81 · сценарии (81.41 п. 3–4): готовые кадры 3D-сцен для карточек легендарных сценариев =====\n"
      "   Снимает game/test/scene81snap.py моделями и светом игры (800×400, JPEG ≤ 90 КБ), собирает tools/gen_scene81img.py из docs/img/sc81/*.jpg.\n"
      "   Карточка (60t5-legart81.js, leg81SceneImg) берёт SCENE81_IMG[id] вместо своего плоского рисунка; без кадра — прежний рисунок. */\n"
      "Object.assign(SCENE81_IMG,{\n" + ",\n".join(rows) + "\n});\n")
open(OUT, 'w', encoding='utf-8').write(js)
print(len(ids), 'кадров;', OUT, round(len(js.encode()) / 1024), 'КБ')
