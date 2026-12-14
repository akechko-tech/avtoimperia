# Годы построения примет (0.81, трассы)

Сделано: 39 строк из 1337 в years.tsv (пункт 1 пройден автоматом по 325 приметам, но совпали с Википедией только ~40; вручную добавлены ещё Эванстон, Брайтон, Сан-Франциско, Гудзон). Остаётся ~1310. Пакетный поиск (tools/auto2.py) сохранил результаты в auto.jsonl (338 записей: найденная статья, поля карточки, начало текста) — это сырьё, а не проверенные годы; общие названия вроде «Église Saint-Martin» не опознаются без города.

Wikidata с этого хоста закрыта (403), поэтому Q-номера не использовались; wk.py работал медленно из-за общей очереди.

## Приметы моложе первой гонки своей карты (7 + St Nicholas Evanston 1906 = 8; Musée Lapidaire — год открытия музея, здание старше, не считать)

карта | примета | год постройки | годы гонок | conf
---|---|---|---|---
evanston | Emanuel Congregation | 1954 | 1895–1895 | high
evanston | Bethany Evangelical Lutheran Church | 1914 | 1895–1895 | high
iom | Our Lady Star of Sea and Saint Maughold | 1910 | 1905–1922 | high
brighton | Brighton National Spiritualist Church | 1965 | 1896–1896 | high
avignon | Musée Lapidaire | 1933 | 1896–1896 | medium
brighton | Church of the Ascension | 1958 | 1896–1896 | high
sf1915 | Palace of Fine Arts | 1974 | 1915–1915 | high

Особые случаи: Palace of Fine Arts (sf1915) — в 1915 стоял временный оригинал, нынешний 1964–1974; Ramsey Tram Station — перестроена 1964; Dearborn Observatory — в 1895 стояла на 100 ярдов севернее.
