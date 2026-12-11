#!/usr/bin/env python3
import sys
sys.exit("ЗАКРЫТО 11 декабря: скрипт первого запуска ходит в api.php Википедии (отсюда закрыт, 429). Используйте tools/fetchq.py и общий research/0.80/tools/wk.py.")
"""Загрузка вики-текста через API Википедии с кэшем на диске.

Кэш: /home/claude/work/cache-0.80/races-R2/<lang>/<safe-title>.json
  {"title":…, "revid":…, "text":…, "missing":bool, "redirect_from":…}
Запуск:  python3 -I wiki.py get en "1934 French Grand Prix" "1906 French Grand Prix"
         python3 -I wiki.py search en "Circuit des Ardennes 1904"
         python3 -I wiki.py ll en ru "1934 French Grand Prix" …
"""
import json, os, re, sys, time, urllib.parse, urllib.request

CACHE = "/home/claude/work/cache-0.80/races-R2"
UA = "AvtoimperiaResearch/0.80 (github.com/akechko-tech/avtoimperia)"
_last = [0.0]


def safe(title):
    return re.sub(r"[^0-9A-Za-zА-Яа-яёЁÀ-ɏ._-]", "_", title)[:150]


def api(lang, params, tries=8):
    params = dict(params, format="json", formatversion="2", maxlag="5")
    url = "https://%s.wikipedia.org/w/api.php?%s" % (lang, urllib.parse.urlencode(params))
    delay = 3.0
    for i in range(tries):
        wait = 1.2 - (time.time() - _last[0])
        if wait > 0:
            time.sleep(wait)
        _last[0] = time.time()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = json.loads(r.read().decode("utf-8"))
            if "error" in data and data["error"].get("code") == "maxlag":
                time.sleep(delay); delay *= 1.5
                continue
            return data
        except urllib.error.HTTPError as e:
            ra = e.headers.get("Retry-After")
            d = float(ra) if ra and ra.isdigit() else delay
            sys.stderr.write("HTTP %s, wait %.0fs\n" % (e.code, d))
            time.sleep(min(d, 90)); delay = min(delay * 1.8, 60)
        except Exception as e:  # noqa
            sys.stderr.write("ERR %s, wait %.0fs\n" % (e, delay))
            time.sleep(delay); delay = min(delay * 1.8, 60)
    raise RuntimeError("API failed: " + url)


def path(lang, title):
    d = os.path.join(CACHE, lang)
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, safe(title) + ".json")


def get(lang, titles):
    """Вернёт {запрошенное название: запись}. Берёт из кэша, остальное качает пачками по 40."""
    out, need = {}, []
    for t in titles:
        p = path(lang, t)
        if os.path.exists(p):
            out[t] = json.load(open(p, encoding="utf-8"))
        else:
            need.append(t)
    for i in range(0, len(need), 40):
        chunk = need[i:i + 40]
        data = api(lang, {"action": "query", "prop": "revisions", "rvprop": "content|ids",
                          "rvslots": "main", "redirects": "1", "titles": "|".join(chunk)})
        q = data.get("query", {})
        norm = {n["from"]: n["to"] for n in q.get("normalized", [])}
        red = {r["from"]: r["to"] for r in q.get("redirects", [])}
        pages = {p["title"]: p for p in q.get("pages", [])}
        for t in chunk:
            t2 = norm.get(t, t)
            t3 = red.get(t2, t2)
            pg = pages.get(t3)
            rec = {"asked": t, "title": t3, "lang": lang, "missing": True, "revid": None, "text": None}
            if pg and not pg.get("missing") and pg.get("revisions"):
                rv = pg["revisions"][0]
                rec.update(missing=False, revid=rv["revid"], text=rv["slots"]["main"]["content"])
            json.dump(rec, open(path(lang, t), "w", encoding="utf-8"), ensure_ascii=False)
            out[t] = rec
    return out


def search(lang, q, n=8):
    p = path(lang, "_search_" + q)
    if os.path.exists(p):
        return json.load(open(p, encoding="utf-8"))
    data = api(lang, {"action": "query", "list": "search", "srsearch": q, "srlimit": str(n)})
    res = [(h["title"], re.sub(r"<[^>]+>", "", h.get("snippet", ""))) for h in data.get("query", {}).get("search", [])]
    json.dump(res, open(p, "w", encoding="utf-8"), ensure_ascii=False)
    return res


def langlinks(lang, to, titles):
    out = {}
    need = []
    for t in titles:
        p = path(lang, "_ll_%s_%s" % (to, t))
        if os.path.exists(p):
            out[t] = json.load(open(p, encoding="utf-8"))
        else:
            need.append(t)
    for i in range(0, len(need), 40):
        chunk = need[i:i + 40]
        data = api(lang, {"action": "query", "prop": "langlinks", "lllang": to, "lllimit": "500",
                          "redirects": "1", "titles": "|".join(chunk)})
        q = data.get("query", {})
        norm = {n["from"]: n["to"] for n in q.get("normalized", [])}
        red = {r["from"]: r["to"] for r in q.get("redirects", [])}
        pages = {p["title"]: p for p in q.get("pages", [])}
        for t in chunk:
            t3 = red.get(norm.get(t, t), norm.get(t, t))
            pg = pages.get(t3) or {}
            ll = pg.get("langlinks") or []
            v = ll[0]["title"] if ll else None
            json.dump(v, open(path(lang, "_ll_%s_%s" % (to, t)), "w", encoding="utf-8"), ensure_ascii=False)
            out[t] = v
    return out


if __name__ == "__main__":
    cmd, lang = sys.argv[1], sys.argv[2]
    if cmd == "get":
        for t, r in get(lang, sys.argv[3:]).items():
            print("%s\t%s\t%s\t%s" % (t, r["title"], r["revid"], "MISSING" if r["missing"] else len(r["text"])))
    elif cmd == "search":
        for t, s in search(lang, " ".join(sys.argv[3:])):
            print(t, "|", s[:160])
    elif cmd == "ll":
        for t, v in langlinks(lang, sys.argv[3], sys.argv[4:]).items():
            print(t, "->", v)
