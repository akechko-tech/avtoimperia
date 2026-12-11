# Отчёт apply_patches.py (сухой прогон на 66ca2a6, 11 декабря)

Правок: 1412. Заполнено: 1319. Совпало: 84. Спорит: 8. Ошибок: 1.

| Файл правок | заполнено | совпало | спорит | ошибок |
|---|---|---|---|---|
| races-R1-distance.jsonl | 452 | 0 | 0 | 0 |
| races-R2-R4-goldenera.jsonl | 38 | 33 | 1 | 0 |
| races-R2-R4-last.jsonl | 14 | 0 | 0 | 1 |
| races-R2-grandprix.jsonl | 260 | 9 | 0 | 0 |
| races-R2-more.jsonl | 111 | 0 | 0 | 0 |
| races-R4-R5-jcc-panam-start.jsonl | 46 | 0 | 0 | 0 |
| races-R4-start.jsonl | 22 | 0 | 0 | 0 |
| races-R5-dakar-mc-distance.jsonl | 29 | 0 | 0 | 0 |
| races-R5-hillclimbs.jsonl | 204 | 42 | 7 | 0 |
| races-R5-montecarlo-dakar.jsonl | 143 | 0 | 0 | 0 |

## Спорит с тем, что уже стоит (не перезаписано, записано в conflict паспорта)

- acerbo-1930 — venue.dist_km: стоит «250.0» / research-0.80, пачка 17: «255.0» (https://www.goldenera.fi/gp3009.htm)
- shelsley-1907 — date.from: стоит «1907-07-14» / research-0.80, пачка 16: «1907-07-13» (https://www.goldenera.fi/hca6.htm)
- shelsley-1907 — date.to: стоит «1907-07-14» / research-0.80, пачка 16: «1907-07-13» (https://www.goldenera.fi/hca6.htm)
- shelsley-1921 — date.from: стоит «1921-09-10» / research-0.80, пачка 16: «1921-09-09» (https://www.goldenera.fi/hca6.htm)
- shelsley-1921 — date.to: стоит «1921-09-10» / research-0.80, пачка 16: «1921-09-09» (https://www.goldenera.fi/hca6.htm)
- shelsley-1922 — date.from: стоит «1922-08-29» / research-0.80, пачка 16: «1922-07-29» (https://www.goldenera.fi/hca6.htm)
- shelsley-1922 — date.to: стоит «1922-08-29» / research-0.80, пачка 16: «1922-07-29» (https://www.goldenera.fi/hca6.htm)
- klausen-1927 — date.from: стоит «1927-08-13» / research-0.80, пачка 16: «1927-08-14» (https://www.goldenera.fi/hca3.htm)

## Ошибки

- races-R2-R4-last.jsonl:7 — panam-1951: путь route.total_km ведёт не в словарь
