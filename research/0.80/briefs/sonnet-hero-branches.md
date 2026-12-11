# Задание помощнику (Sonnet): отделения марок героев за границей и модели героев по истории (ТЗ 8.39)

Сначала прочти `research/0.80/briefs/sonnet-common.md` — общие правила. Папка результата — `research/0.80/refs/`, файлы с именем `hero-*`.

## Зачем

Игрок играет за основателя марки (список героев — `research/0.80/lists/heroes.tsv`; паспорта прежнего помощника — `research/0.80/heroes/rec/<id>.json`, прочти нужный перед работой над героем).
Сейчас заграничные отделения его же марки (Ford of Britain, Ford-Werke, Honda of America) стоят в игре соперниками. Нужно:
они становятся событием-возможностью в год, когда их открыла настоящая марка; а модели марки по истории — проектами героя.

## Что записать

1. `hero-branches.jsonl` — заграничные отделения, сборочные заводы и дочерние марки настоящей марки героя до 2000 года, строка на отделение:

       {"hero":"ford","brand":"Ford","country":"uk","name":"Ford Motor Company (England)","kind":"assembly|plant|sales|subsidiary|license",
        "opened":"1911-10","city":"Manchester (Trafford Park)","closed":null,"what":"сборка Model T из американских комплектов; с 1931 года — завод в Дагенхеме",
        "output":{"value":…,"year":…},"src":"https://…","note":""}

   Страны игры: us, uk, fr, de, it, ru, jp, se, cz, kr, cn, in. Отделения в других странах — тоже записать, с кодом страны `xx` и названием страны в `note`.
   Отдельно пометь лицензии (`kind:"license"`): кто и с какого года выпускал машины героя по лицензии (Austin 7 → Dixi/BMW, Rosengart, Datsun; Fiat → Polski Fiat, ВАЗ; и т. п.).

2. `hero-models.jsonl` — главные модели марки героя по истории, до 2000 года (5–20 на героя: первая модель, самые массовые, поворотные, знаменитые неудачи):

       {"hero":"honda","model":"Super Cub C100","class":"moped|moto|scooter|mini|people|middle|lux|sport|van|truck|bus|tractor|aircraft|aeroengine",
        "launched":"1958-08","made_to":"…","engine":{"cc":49,"hp":4.5,"stroke":4,"cyl":1},"gears":"3, центробежное сцепление","kg":55,"top_kmh":70,
        "price":{"value":55000,"cur":"JPY","year":1958},"made_total":…,"firsts":"что у модели было впервые (узел, патент)","failure":false,
        "src":{"launched":"https://…","engine":"https://…","price":"https://…"},"note":""}

   `firsts` — узлы, которые в истории разработала сама марка (у Хонды: четырёхтактный мотор 49 см³ и центробежное сцепление Super Cub, двухвальный мотор CB450, рядная четвёрка CB750, CVCC) — с годом и, если есть, патентом.

Герои — все из `heroes.tsv`, у которых была марка машин, мотоциклов или самолётов. Порядок: ford, honda, toyoda, durant, citroen, renault, agnelli, benz, austin, morris (если есть), porsche (если есть),
ferrari, lamborghini, harley, hendee, tata, chung, rao — затем остальные по списку. Сохраняй после каждого героя.

## Продолжение (11 декабря, 06:50 UTC)

Первый помощник сделал 16 героев: ford, honda, toyoda, durant, citroen, renault, agnelli, austin, benz, ferrari, lamborghini, harley, hendee, tata, chung, rao
(`hero-branches.jsonl` — 152 строки, `hero-models.jsonl` — 130). Прочти по два-три примера строк, чтобы держать ту же схему. Остальные герои поделены на три части;
каждая пишет в свои файлы `hero-branches-<часть>.jsonl` и `hero-models-<часть>.jsonl` (часть — B, C или D, названа в запуске), «не найдено» — в `not-found-hero.tsv` (дописывать).

- **B** (США, Германия, Британия, Франция): olds, packard, leland (Cadillac, Lincoln), dodge, nash, chrysler, opel, maybach (Daimler, Mercedes), horch (Horch, Audi), wanderer, morris, rolls, lanchester, peugeot, bugatti, dedion.
- **C** (Италия, Швеция, Чехословакия, Япония, Россия, мотоциклы): merosi (Alfa Romeo), bianchi, volvo, erikson (Scania-Vabis), laurin (Laurin & Klement, Škoda), ledwinka (Tatra), janecek (Jawa), hashimoto (DAT, Datsun, Nissan),
  bettmann (Triumph), meller (Дукс), frese (Фрезе), ryabush (АМО), а также пробелы у hendee (Indian: модели 1930–1953 и заграничные отделения) и harley (Aermacchi).
- **D** (авиация и гонщики): bleriot, farman, voisin, wright, curtiss, fokker, junkers, sopwith (Sopwith, Hawker), dehav (de Havilland), caproni, sikorsky, gakkel, grigorovich — у них «модели» — самолёты
  (class: "aircraft", мотор — л. с., скорость, тираж), «отделения» — заводы и лицензии за границей; затем r_lancia (Lancia), r_chevrolet (Chevrolet, Frontenac), r_rickenbacker (Rickenbacker), r_maserati (Maserati).

На героя — 3–12 главных моделей и все заграничные отделения, какие найдутся за два-три запроса; не застревай. Сохраняй после каждого героя.
