# Задание помощнику на Sonnet: ступени достижений, вторая порция (ТЗ 0.80, 8.9)

Сначала прочти `research/0.80/briefs/sonnet-common.md` и `research/0.80/briefs/sonnet-ach-milestones.md` (формат, показатели и ступени).
Первая порция уже лежит в `research/0.80/ach/milestones.jsonl` (70 строк) — не повторяй эти строки; дописывай в тот же файл новые строки,
«не найдено» — в `research/0.80/ach/not-found.tsv`. Рабочая папка — `/home/claude/work/sr/ach2/`.

Что осталось (по порядку важности):
1. `export` (вывоз за год: 10 000, 100 000, 1 000 000) — все страны: кто первым из марок страны вывез столько за год и когда (VW, Toyota, Nissan, Renault, Fiat, Austin/BMC, Volvo, Škoda, Hyundai, Lada).
2. `share` (25 % и 50 % рынка своей страны за год) — uk, fr, de, it, jp, se, cz, kr (кто и когда; для плановых стран — «не применимо» в not-found).
3. `wins` и `titles` — jp (Honda в Формуле-1 и мотогонках, Toyota в ралли), kr, cz (Škoda, Jawa, ČZ в мотокроссе), se (Saab, Volvo, Husqvarna в ралли и мотокроссе), ru (СССР — мотокросс, ралли «Москвич»/«Лада»), in, cn — где есть; McLaren 10/50/100 и Lotus 10 — с годами (statsf1: `statsf1.com/en/<команда>/victoire.aspx` через web_fetch с узким objective); довоенные победы Mercedes и Auto Union (de, 10 и 50).
4. `records` — мотоциклетные рекорды скорости по странам (uk Brough Superior, de BMW/NSU, it Gilera, jp, us Harley/Triumph — по гражданству марки), рекорды uk и fr на суше.
5. `air` — de (Гордон Беннетт аэростатов, перелёты), it, uk, fr, us — 5 побед где есть.
6. in — всё, что найдётся (Hindustan Ambassador, Maruti 800, Bajaj, Hero Honda — с годами).
Пиши после каждой страны или показателя. В конце — отчёт: сколько строк добавлено, сколько «не найдено», что осталось.
