#!/usr/bin/env python3
"""Загрузка вики-текста через API Википедии с кэшем на диске.
Использование: wiki.py <lang> <Название> [<Название> ...]   (или --file список.txt)
Кэш: /home/claude/work/cache-0.80/races-R3/wiki/<lang>/<safe-title>.json
"""
import json, os, sys, time, urllib.parse, urllib.request, urllib.error, hashlib, re

CACHE = "/home/claude/work/cache-0.80/races-R3/wiki"
UA = "AvtoimperiaResearch/0.80 (github.com/akechko-tech/avtoimperia)"

def safe(t):
    s = re.sub(r"[^A-Za-z0-9_.-]+", "_", t)[:120]
    return s + "-" + hashlib.md5(t.encode()).hexdigest()[:8]

def path(lang, title):
    return os.path.join(CACHE, lang, safe(title) + ".json")

def api(lang, params):
    url = "https://%s.wikipedia.org/w/api.php?%s" % (lang, urllib.parse.urlencode(params))
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    err = None
    for attempt in range(12):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            err = e
            if e.code == 429:
                wait = int(e.headers.get("retry-after") or 20) + 3 + attempt * 5
                sys.stderr.write("429, wait %d\n" % wait)
                time.sleep(wait)
            else:
                time.sleep(3 + attempt * 3)
        except Exception as e:
            err = e
            time.sleep(3 + attempt * 3)
    raise err

def fetch(lang, titles, force=False):
    """Возвращает {title: {"title","revid","text","missing","redirect_from"}}"""
    out = {}
    need = []
    for t in titles:
        p = path(lang, t)
        if os.path.exists(p) and not force:
            out[t] = json.load(open(p, encoding="utf-8"))
        else:
            need.append(t)
    os.makedirs(os.path.join(CACHE, lang), exist_ok=True)
    for i in range(0, len(need), 25):
        chunk = need[i:i + 25]
        d = api(lang, {"action": "query", "prop": "revisions|langlinks", "rvprop": "content|ids|timestamp",
                       "rvslots": "main", "format": "json", "formatversion": "2", "redirects": "1",
                       "lllang": "ru", "lllimit": "500", "titles": "|".join(chunk)})
        q = d.get("query", {})
        norm = {n["from"]: n["to"] for n in q.get("normalized", [])}
        red = {r["from"]: r["to"] for r in q.get("redirects", [])}
        pages = {p["title"]: p for p in q.get("pages", [])}
        for t in chunk:
            t2 = norm.get(t, t)
            t3 = red.get(t2, t2)
            p = pages.get(t3)
            rec = {"asked": t, "title": t3, "lang": lang, "missing": True, "revid": None, "text": None, "ru": None}
            if p and not p.get("missing") and p.get("revisions"):
                rv = p["revisions"][0]
                rec.update(missing=False, revid=rv["revid"], ts=rv.get("timestamp"),
                           text=rv["slots"]["main"]["content"])
                ll = p.get("langlinks") or []
                if ll:
                    rec["ru"] = ll[0]["title"]
            json.dump(rec, open(path(lang, t), "w", encoding="utf-8"), ensure_ascii=False)
            out[t] = rec
        time.sleep(1.5)
    return out

def search(lang, q, n=10):
    d = api(lang, {"action": "query", "list": "search", "srsearch": q, "format": "json", "srlimit": str(n)})
    return [s["title"] for s in d["query"]["search"]]

if __name__ == "__main__":
    lang = sys.argv[1]
    if sys.argv[2] == "--search":
        for t in search(lang, " ".join(sys.argv[3:])):
            print(t)
        sys.exit()
    if sys.argv[2] == "--file":
        titles = [l.strip() for l in open(sys.argv[3], encoding="utf-8") if l.strip()]
    else:
        titles = sys.argv[2:]
    res = fetch(lang, titles)
    for t, r in res.items():
        print("%s\t%s\t%s\t%s\t%s" % ("MISSING" if r["missing"] else "ok", t, r["title"], r["revid"], len(r["text"] or "")))
