# China races research for 0.81 (Автоимперия)

Collected 2026-12-14 from web sources only (WebFetch, Parallel Search). Facts are as the sources state; gaps are marked "не найдено" and listed in not-found.tsv.

Files
- macau_gp.tsv: Macau GP main race 1954-1999 (46 rows). Winners/cars/countries/classes from en Wikipedia "List of Macau Grand Prix winners"; dates, laps and lengths from year articles and macau.grandprix.gov.mo history. Dates exist only for 1954 and 1983-1999 (minus 1993-95); laps are patchy before 1983.
- macau_moto.tsv: Macau Motorcycle GP 1967-1999 (33 rows), en Wikipedia table, spot-checked against organiser history.
- drivers_hk_cn.tsv: HK, Macau and PRC drivers/crews. Section "nationality NOT stated" holds 1981-82 entries whose nationality the source does not give: do not treat them as mainland drivers without more evidence.
- hk_beijing.tsv: Hong Kong-Beijing Rally. Held 1985, 1986, 1987, 1993, 1994, 1995, 1996 (7 editions; 1983 planned and cancelled). Dates and stage data from ewrc-results.
- china_rally.tsv: China Rally 1997-1999 (1997-98 APRC, 1999 WRC).
- cn_motorsport.md: PRC motorsport before 1985.
- not-found.tsv: what was not found and what was tried.

Known conflicts
- Circuit length: Wikipedia 6.120 km; touringcarracing.net 6.115 km; organiser history 3.9 mi until 1957, then 3.8 mi. 6.2 km not confirmed.
- Peter Heath: Wikipedia UK vs organiser "Thailand"; Mauro Bianchi: Wikipedia Belgium vs organiser "Italy"; Jan Bussell: Singapore (Wikipedia, 1968 organiser text) vs Malaysia (museum text, not fetched).
- Lu Ningjun's name: 芦宁军 (Wikipedia) vs 卢宁军 (Sina, Sohu, most Chinese press). His first Hong Kong-Beijing result is given as Group N 3rd (Sina) while ewrc shows 0 finishers for 1985.
- Lu Ningjun's Paris-Moscow-Beijing rally: 1992 (Sohu) vs 1996 (Wikipedia).
- Number of Chinese police instructors sent to the UK in 1985: 4 candidates (Lifeweek) vs 6 (AceGear).
- 1997 China Rally date/location: see not-found.tsv.
- 1999 Macau main-race distance: Wikipedia infobox says 30 laps / 165.27 km, which does not equal 30 x 6.120 km.
- Wikipedia "Hong Kong-Beijing Rally" page did not load; HKBR data comes from ewrc-results, Toyota, DirtFish, Chinese media.
- Guia Race is a separate touring-car race, not the Grand Prix; used here only for driver profiles.

Git was not touched.
