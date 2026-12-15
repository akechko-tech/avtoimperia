# locations_c — пит-лейны, часть C (81.Т23)

Формат как в locations_a.tsv (13 колонок). Только факты из источников; пустая ячейка = не найдено; left/right/inside выведенные из косвенных данных помечены DERIVED в notes.

## Охвачено
Примерно 40 map_id из venues81_t23_1.tsv, около 85 строк по периодам. Лучше всего: Suzuka, Brands Hatch, Silverstone, Darlington, Martinsville, Riverside, Road America, Nürburgring (1972-96), Sears Point, Portland, Road Atlanta.

## Заметные находки
- Suzuka: стена между питом и трассой (1976), перестройка пита в январе 1987 (40 -> 48 боксов), вход смещён к 130R в 1991.
- Silverstone: пит на прямой Woodcote-Copse с 1952, отдельный пит-лейн 1964, комплекс на 44 бокса 1975, 40 боксов 1987.
- Darlington и Martinsville: два пит-роуда до 1999 (Darlington) и апреля 1999 (Martinsville).
- Riverside: пит снаружи трассы до 1963, затем инфилд. Источники расходятся (1963 или 1969).
- Nürburgring: старые пит-строения снесены в ноябре 1982, новые боксы GP-трассы с 12.05.1984 (20 боксов).
- Road Atlanta: в 1998 второй пит-комплекс на инфилд-стороне.
- Greenville-Pickens: вход в пит перенесён к 4-му повороту в 1987.

## Проблемы привязки
- m81s_north_carolina_motor_speedway: первый год 1925, а Rockingham открыт в 1965; вероятна ошибка привязки.
- m81s_nurburgring_5110: длина неоднозначна (GP-трасса 4.542 км).
- Сторона (left/right) выведена по современным описаниям для Mid-Ohio, Mosport, Thruxton, Road America (DERIVED).

## Не найдено
- North Wilkesboro 1949-96; Wisconsin State Fair Park 1912-66; Lime Rock; Laguna Seca (сторона, боксы); Portland 1909-60.
- Hockenheimring: сторона пита и число боксов (найдены только даты 1964-66 и 1980).
- Nashville: пит по периодам (есть только современное описание).
- Sebring по периодам; Pocono число боксов.
- Не охвачены (не хватило времени): Mine, Fuji, Oulton Park, Snetterton, Brainerd, Sugo, Symmons Plains, Bowman Gray, Sandown, Lakeside, Donington, Trois-Rivières, Zolder, DuQuoin, Barbagallo, Hickory, Le Mans 1932-71 и Watkins Glen (последние два есть в locations_a).
