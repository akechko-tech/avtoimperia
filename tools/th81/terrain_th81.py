"""0.81 · авиация, П-2 4.14: настоящий рельеф театров боевых вылетов — задание CI «Рельеф театров» в ветке media.
Для каждого места из tools/th81/places.json (папка — вне tools/media: пуш сюда не запускает «Медиа» и «Рельеф» трасс) (координаты операций — research/0.80/sky/ops/ops.jsonl, сверены по источникам):
сетка высот Copernicus DEM GLO-30 (AWS Open Data) ±R км вокруг цели с шагом STEP м; x — на восток, z — на север (как в игре).
Результат: media/terrain/th81_<id>.json — {id, ll0, R, step, n, h (base64 int16, метры, построчно с юга на север, в строке — с запада на восток),
water (доля воды), min, max, src}. Вода (море) у Copernicus — высота 0: в игре h <= 0 — вода.
sync_media.py terrain переносит файлы в docs/terrain/th81_<id>.js (window.REAL_TRACKS[...]), игра берёт их в 49j5-th81.js."""
import json, os, sys, math, time, base64
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'media'))
import terrain as T   # dem_sampler, Proj — общие с «Рельефом» трасс
ROOT = os.path.dirname(os.path.dirname(HERE))   # tools/th81 → корень
R_KM = float(os.environ.get('TH81_R', '18')); STEP = float(os.environ.get('TH81_STEP', '300'))

def one(P, out_dir):
    lat0, lon0 = P['lat'], P['lon']; pr = T.Proj(lat0, lon0); R = R_KM * 1000; n = int(round(2 * R / STEP)) + 1
    la0, lo0 = pr.ll(-R - 500, -R - 500); la1, lo1 = pr.ll(R + 500, R + 500)
    sample, nt = T.dem_sampler(min(la0, la1), max(la0, la1), min(lo0, lo1), max(lo0, lo1))
    xs = -R + np.arange(n) * STEP; X, Z = np.meshgrid(xs, xs)   # строки — z (с юга), столбцы — x (с запада)
    lat = lat0 + Z / pr.kz; lon = lon0 + X / pr.kx
    H = sample(lat.ravel(), lon.ravel()).reshape(n, n)
    Hi = np.clip(np.round(H), -500, 9000).astype('<i2')
    d = {'id': P['id'], 'kind': 'th81', 'th': P.get('th'), 'ops': P.get('ops', []), 'place': P.get('place', ''), 'll0': [lat0, lon0], 'R': R, 'step': STEP, 'n': n,
         'h': base64.b64encode(Hi.tobytes()).decode(), 'water': round(float((Hi <= 0).mean()), 3), 'min': int(Hi.min()), 'max': int(Hi.max()), 'tiles': nt,
         'src': 'Copernicus DEM GLO-30 (© DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA)', 'at': time.strftime('%Y-%m-%d')}
    json.dump(d, open(os.path.join(out_dir, P['id'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('th81', P['id'], P.get('th'), 'n', n, 'tiles', nt, 'h', d['min'], '..', d['max'], 'water', d['water'], flush=True)

def run():
    out_dir = os.environ.get('TERRAIN_OUT') or os.path.join(ROOT, 'media', 'terrain'); os.makedirs(out_dir, exist_ok=True)
    places = json.load(open(os.path.join(HERE, 'places.json'), encoding='utf-8'))
    sh = os.environ.get('TERRAIN_SHARD', '0/1'); k_, n_ = [int(x) for x in sh.split('/')]
    for i, P in enumerate(places):
        if i % n_ != k_: continue
        try: one(P, out_dir)
        except Exception as e:
            import traceback; print('th81 fail', P.get('id'), repr(e)); print(traceback.format_exc()[-800:])

if __name__ == '__main__':
    run()
