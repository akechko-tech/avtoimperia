#!/usr/bin/env python3
import sys
sys.exit("ЗАКРЫТО 11 декабря: скрипт первого запуска ходит в api.php Википедии (отсюда закрыт, 429). Используйте tools/fetchq.py и общий research/0.80/tools/wk.py.")
"""Первый проход: какие статьи года есть в en-вики для заездов R2."""
import sys, csv
sys.path.insert(0, "/home/claude/avtoimperia/research/0.80/races-R2/tools")
import wiki
rows = list(csv.DictReader(open("/home/claude/avtoimperia/research/0.80/lists/races-R2.tsv", encoding="utf-8"), delimiter="\t"))
PAT = {
 "gpacf": "{y} French Grand Prix", "dieppe": "{y} French Grand Prix", "lyon1914": "{y} French Grand Prix",
 "lm1921": "{y} French Grand Prix", "europe1924": "{y} French Grand Prix",
 "itgp": "{y} Italian Grand Prix", "brescia": "{y} Italian Grand Prix", "monza1922": "{y} Italian Grand Prix",
 "degp": "{y} German Grand Prix", "nurb1927": "{y} German Grand Prix", "monaco": "{y} Monaco Grand Prix",
 "begp": "{y} Belgian Grand Prix", "swissgp": "{y} Swiss Grand Prix", "czgp": "{y} Masaryk Circuit",
 "tripoli": "{y} Tripoli Grand Prix", "tt": "{y} RAC Tourist Trophy", "eifel": "{y} Eifelrennen",
 "gb1903": "{y} Gordon Bennett Cup", "gb1904": "{y} Gordon Bennett Cup", "gb1905": "{y} Gordon Bennett Cup",
 "kaiser": "{y} Kaiserpreis", "ardennes": "{y} Circuit des Ardennes", "x24910": "{y} Coppa Florio",
 "x69903": "{y} Coppa della Velocità", "x38020": "{y} Grand Prix de France", "x13597": "{y} Coupe de la Sarthe",
 "x87929": "{y} Spanish Grand Prix", "x2844": "{y} Russian Grand Prix", "x44688": "{y} Circuito del Mugello",
 "x15626": "{y} Gran Premio delle Vetturette", "x59677": "{y} JCC 200", "x95919": "{y} Circuito del Savio",
 "x79680": "{y} San Sebastián Grand Prix", "x80394": "{y} Belgian Grand Prix", "x81442": "{y} San Sebastián Grand Prix",
 "x42022": "{y} Rome Grand Prix", "x30443": "{y} British Grand Prix", "x18018": "{y} Marne Grand Prix",
 "x38768": "{y} Tripoli Grand Prix", "x6663": "{y} Monza Grand Prix", "x22765": "{y} Irish Grand Prix",
 "segp": "{y} Swedish Summer Grand Prix", "nlgp": "{y} Zandvoort Grand Prix", "bgp": "{y} British Grand Prix",
}
titles = [PAT[r["id"]].format(y=r["year"]) for r in rows]
res = wiki.get("en", titles)
for r, t in zip(rows, titles):
    x = res[t]
    print("%s\t%s\t%s\t%s" % (r["key"], t, x["title"] if not x["missing"] else "MISSING", x["revid"]))
seasons = ["%d Grand Prix season" % y for y in range(1902, 1950)]
res = wiki.get("en", seasons)
print("seasons missing:", [t for t in seasons if res[t]["missing"]])
