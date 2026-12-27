#!/usr/bin/env python3
"""0.80, блок 12 (ТЗ 8.54): диктор — Vosk-TTS, голос 4. Задание CI `voice80` для ветки media.

Слово автора 11 декабря: «Выбор диктора — vosk tts 4». Все фразы (tools/media/voice_lines.json — фильмы, ролики, подсказки механика)
перечитываются моделью vosk-model-tts-ru-0.7-multi, диктор 4 — той же, что в пробе media/voice_probe2/vosk_4.mp3. Старые записи Silero
заменяются все, а не только новые: в одном ролике не должно быть двух голосов. Нормализация текста — прежняя (ru_norm.py).
Обработка звука — как у задания voice: срез низа, мягкий компрессор, громкость −17 LUFS (ровно с музыкой и звуками), mp3 24 кГц 48 кбит/с.

Что пишет:
  media/voice/<h>.mp3        — фраза (имя — тот же хэш h, игра ничего не меняет в указателе);
  media/voice/index.json     — длительности, как раньше;
  media/voice/engine.json    — {h: "vosk4"}: какой диктор прочёл фразу; задание дочитывает всё, что ещё не vosk4,
                               поэтому его можно запускать несколько раз (лимит времени CI) — каждый раз продолжит с места.
  media/voice/check80.json   — проверка 8.54, п. 4: сколько фраз всего, сколько прочитано Vosk, сколько осталось от прежнего диктора,
                               и выборка из 30 фраз для прослушивания автором (список h и текст).

Как подключить в ветке media (делает основной чат или автор — эта сессия пишет только в wip-0.80-3d):
  1. положить этот файл в tools/media/voice80.py;
  2. в tools/media/run.py после словаря JOBS добавить строку:
       try:
           from voice80 import voice80; JOBS['voice80'] = voice80
       except Exception as e: log('voice80 import', e)
  3. в tools/media/jobs.txt — строка `voice80` (и `publish`, чтобы голос ушёл в релизы);
  4. запускать, пока в check80.json не станет "left_old": 0 (5 554 фразы; Vosk на CPU — примерно 0,3–0,5 с на фразу).
Ударения: трудные слова (фамилии, марки, города) — в ACCENTS ниже (знак «+» перед ударной гласной, так понимает Vosk);
перечитать отдельные фразы — удалить их h из engine.json и запустить снова.
"""
import json, os, re, subprocess, sys, time, wave, random

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
MEDIA = os.path.join(ROOT, 'media')
ENGINE = 'vosk4'
SPEAKER = 4
MODEL = 'vosk-model-tts-ru-0.7-multi'
SR_OUT = 24000
TIME_LIMIT = float(os.environ.get('VOICE80_LIMIT', 4.2 * 3600))   # в задании CI 300 минут на всё; оставляем запас на публикацию
# трудные слова: как Vosk читает их без подсказки — проверяется на слух по выборке; поправки добавлять сюда
ACCENTS = {'Бенц': 'Б+енц', 'Даймлер': 'Д+аймлер', 'Левассор': 'Левасс+ор', 'Панар': 'Пан+ар', 'Бугатти': 'Буг+атти', 'Феррари': 'Ферр+ари',
           'Ламборгини': 'Ламборг+ини', 'Тоёда': 'Тоёда', 'Хонда': 'Х+онда', 'Тата': 'Т+ата', 'Сикорский': 'Сик+орский', 'Ле-Ман': 'Ле-М+ан',
           'Монца': 'М+онца', 'Индианаполис': 'Индиан+аполис', 'Дирборн': 'Д+ирборн', 'Ситроен': 'Ситро+ен', 'Пежо': 'Пеж+о'}

def log(*a):
    print(*a, flush=True)

def _pip(*pk):
    subprocess.run([sys.executable, '-m', 'pip', 'install', '--quiet', '--user', '--break-system-packages', *pk], check=False)

def accent(t):
    for w, a in ACCENTS.items():
        t = re.sub(r'(?<![\w+])' + re.escape(w), a, t)
    return t

def voice80():
    import numpy as np
    sys.path.insert(0, HERE)
    try: from norm85 import read85 as norm   # 0.85: дроби с сотыми, диапазоны, «млн», «см³», «…» — раньше такие фразы не записывались
    except Exception as e: log('norm85', e); from ru_norm import norm
    try:
        from vosk_tts import Model, Synth
    except Exception:
        _pip('vosk-tts', 'tokenizers<1')   # tokenizers 1.0 убрал implementations
        from vosk_tts import Model, Synth
    L = json.load(open(os.path.join(HERE, 'voice_lines.json'), encoding='utf-8'))
    D = os.path.join(MEDIA, 'voice'); os.makedirs(D, exist_ok=True)
    ip, ep = os.path.join(D, 'index.json'), os.path.join(D, 'engine.json')
    idx = json.load(open(ip, encoding='utf-8')) if os.path.exists(ip) else {}
    eng = json.load(open(ep, encoding='utf-8')) if os.path.exists(ep) else {}
    synth = Synth(Model(model_name=MODEL))
    tmp, raw = os.path.join(D, '_v80.wav'), os.path.join(D, '_v80r.wav')
    n, t0 = 0, time.time()
    for e in L:
        h = e['h']
        if eng.get(h) == ENGINE and os.path.exists(os.path.join(D, h + '.mp3')):
            continue
        if time.time() - t0 > TIME_LIMIT:
            log('voice80: время вышло, продолжим в следующий запуск'); break
        text = accent(norm(e['s']))
        try:
            parts = [p for p in re.split(r'(?<=[.!?…])\s+', text) if p.strip()]
            wavs, sr = [], 22050
            for p in parts:
                chunks = [p] if len(p) < 600 else [c for c in re.split(r'(?<=[,;:—])\s+', p) if c.strip()]
                for c in chunks:
                    synth.synth(c, raw, speaker_id=SPEAKER)
                    with wave.open(raw, 'rb') as w:
                        sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), 'int16').astype('float32') / 32767
                    wavs.append(a); wavs.append(np.zeros(int(sr * (0.32 if c is chunks[-1] else 0.14)), np.float32))
            a = np.concatenate(wavs[:-1]) if len(wavs) > 1 else wavs[0]
            pk = float(np.max(np.abs(a))) or 1.0; a = a / pk * 0.92
            with wave.open(tmp, 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a * 32767).astype(np.int16).tobytes())
            subprocess.run(['ffmpeg', '-v', 'error', '-i', tmp, '-af', 'highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=120,loudnorm=I=-17:TP=-1.5:LRA=9',
                            '-ac', '1', '-ar', str(SR_OUT), '-c:a', 'libmp3lame', '-b:a', '48k', '-y', os.path.join(D, h + '.mp3')], check=True)
            idx[h] = round(len(a) / sr, 2); eng[h] = ENGINE; n += 1
            if n % 25 == 0:
                json.dump(idx, open(ip, 'w'), indent=0); json.dump(eng, open(ep, 'w'), indent=0); log('voice80', n, 'фраз', round(time.time() - t0), 'с')
        except Exception as ex:
            log('voice80 error', h, repr(ex)[:200])
    for f in (tmp, raw):
        if os.path.exists(f): os.remove(f)
    json.dump(idx, open(ip, 'w'), indent=0); json.dump(eng, open(ep, 'w'), indent=0)
    left = [e['h'] for e in L if eng.get(e['h']) != ENGINE]
    rnd = random.Random(80); sample = rnd.sample([e for e in L if eng.get(e['h']) == ENGINE], min(30, sum(1 for e in L if eng.get(e['h']) == ENGINE)))
    json.dump({'total': len(L), 'vosk4': len(L) - len(left), 'left_old': len(left), 'speaker': SPEAKER, 'model': MODEL,
               'sample30': [{'h': e['h'], 's': e['s']} for e in sample]}, open(os.path.join(D, 'check80.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    log('voice80 done', n, 'новых; осталось от прежнего диктора', len(left))

if __name__ == '__main__':
    voice80()
