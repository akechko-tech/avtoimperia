# Ladder of achievements, research 0.81 (partial)

Method: lifetime totals per make were collected from Wikipedia (en/de) and from manufacturer or museum pages found with Parallel Search; every row in `ladder.jsonl` carries its source URLs. Rows where the number could not be sourced went to `not-found.tsv` with leads.
Result: 20 rows (cars 18: step 1000 x5, 10000 x2, 100000 x3, 1000000 x4, 10000000 x4; motos 2: step 1000 x2) and 35 not-found lines. Work was stopped early because the search tool returns long pages, so coverage is far below the 60-90 target.
Covered (cars): us 1k, 10k, 100k, 10M; uk 1k, 10k, 10M; de 1k, 100k, 1M, 10M; fr 1k, 1M; se 1M; jp 10M. Motos: uk 1000 only. No rows for it, ru, cz, kr, cn, in.
Caveats: Saab total (4,603,192) is a sum of the Wikipedia annual table, not a quoted figure. Glas row counts only Goggomobil (284,491), the main model. Trabant is 3,096,999 on en.wikipedia, but the same page also says 3.7 million. Kaiser-Frazer (~760,000) covers Kaiser, Frazer and Henry J together.
10M rows show the year the milestone was reached (Ford 1924, Opel 1971, Toyota 1972, MINI 2019); Ford and Toyota counts include trucks. Alvis 21,263 is chassis. Bugatti is ~7,950 (Wikipedia says about 8,000; bugatti.com says about 7,900).
Wikipedia API was rate limited (HTTP 429) and non-Wikipedia hosts such as volvocars.com were blocked by the proxy, which is why not-found lists several leads for a second pass.
