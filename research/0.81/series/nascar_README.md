# NASCAR: сводка по файлам (1949–1999)

## Файлы
- nascar.tsv: 1888 гонок высшего дивизиона (Strictly Stock 1949, Grand National 1950–70, Winston Cup 1971–99). Источник: Racing-Reference, страницы сезонов https://www.racing-reference.info/season-stats/ГГГГ/W/ (ссылка в каждой строке).
- nascar_champions.tsv: 51 чемпион (1949–1999) с маркой, владельцем, номерами, очками. Источник: https://en.wikipedia.org/wiki/List_of_NASCAR_Cup_Series_champions
- nascar_rules.md: правила допуска, взносы, фонд очков, чемпионат производителей.

## Число гонок по годам
1949: 8; 1950: 19; 1951: 41; 1952: 34; 1953: 37; 1954: 37; 1955: 45; 1956: 56; 1957: 53; 1958: 51; 1959: 44; 1960: 44; 1961: 52; 1962: 53; 1963: 55; 1964: 62; 1965: 55; 1966: 49; 1967: 49; 1968: 49; 1969: 54; 1970: 48; 1971: 48; 1972: 31; 1973: 28; 1974–76: 30; 1977–78: 30; 1979–81: 31, 31, 31; 1982–84: 30; 1985: 28; 1986–87: 29; 1988–92: 29; 1993: 30; 1994–96: 31; 1997: 32; 1998: 33; 1999: 34. (Точно по файлу: `awk -F'\t' 'NR>1{c[$1]++}END{for(y in c)print y,c[y]}' nascar.tsv`.)

## Оговорки к nascar.tsv (важно)
1. Колонка laps ВЫЧИСЛЕНА как round(race_miles / track_length_miles). Racing-Reference даёт дистанцию в милях (округлённую), а не круги, поэтому для старых гонок число кругов приблизительное (напр., Charlotte 1949: 197 вместо официальных 200). Колонка race_miles добавлена в конец файла.
2. Колонка state и название трассы для 10 строк (города без однозначной трассы/штата) заполнены не из источника, а по общим знаниям (город -> штат; для 65 гонок 1996–99 на странице Racing-Reference название трассы не указано — подставлено стандартное название, например Daytona International Speedway). Неоднозначные штаты (Air Base, Columbus, Powell) оставлены пустыми. Перед использованием в игре выборочно проверить.
3. race_name заполнено только там, где Racing-Reference даёт именованную ссылку (ок. 1409 из 1888 строк); в остальных пустое (в 1950-х большинство гонок безымянные).
4. surface: D=dirt, P=paved, R=road (Daytona Beach & Road Course 1949–58 помечен road; фактически пляж + шоссе A1A).
5. winner_make: как в Racing-Reference (встречаются Chrysler, T-Bird, Matador, Camaro, Mustang, Studebaker, Nash, Jaguar, Lincoln). 
6. Сезон 1955 включает гонку 07.11.1954 (сезон начался в 1954).
7. Даты заданы в формате YYYY-MM-DD, как на источнике (двузначный год приведён к 19xx).

## Другие серии (кратко)
- Convertible Division 1956–1959: NASCAR купил SAFE в конце 1955. Гонок: 1956 — 47, 1957 — 37, 1958 — 19, 1959 — 15 (итого 118 по сумме; Hall of Fame и MotorCities называют «117 гонок за четыре сезона» — расхождение источников). Чемпионы: 1956–58 Bob Welborn (Chevrolet), 1959 Joe Lee Johnson (Chevrolet). Рекорд побед — Curtis Turner (38). Последняя гонка 23.08.1959, Charlotte Fairgrounds (Ned Jarrett, Ford 1957). Источники: https://www.nascarhall.com/blog/curtis-turners-convertible ; https://www.nascarhall.com/blog/10-convertible-division-storylines ; https://en.wikipedia.org/wiki/NASCAR_Convertible_Division ; Racing-Reference, например https://www.racing-reference.info/season-stats/1959/V (список по сезону, суффикс /V). Подробный список гонок в TSV не собирался: Не найдено в рамках сессии (страницы /season-stats/1956..1959/V доступны).
- Grand American (Grand Touring 1968–69, Grand American 1969/70–72): «пони-кары» (Camaro, Mustang, Barracuda, Javelin), 109 гонок за историю, Tiny Lund 41 победа; чемпионы 1968 Tiny Lund, 1969 Ken Rush, 1970 Tiny Lund, 1971 Tiny Lund, 1972 Wayne Andrews. 1972: четыре гонки по Wikipedia, пять по Pure Thunder Racing (расхождение). Правила GT: машины США и иностранные 1968–70, двигатель до 305 куб. дюймов, два 4-камерных карбюратора (Popular Mechanics 1970, https://archive.org/stream/PopularMechanics1970/Popular%20Mechanics-01-1970_djvu.txt). Источники: https://en.wikipedia.org/wiki/Grand_American ; https://www.nascarhall.com/blog/10-past-nascar-series ; https://www.purethunderracing.com/2024/08/all-time-winners-it-depends.html . Распределение гонок по годам 1968–72: Не найдено.
- Short Track Division (11 гонок 1951, максимум 38 в 1956) и Eastern Late Model Division упомянуты в https://www.purethunderracing.com/2024/08/all-time-winners-it-depends.html ; в 1956 NASCAR санкционировал 56 GN + 47 Convertible + 38 Short Track = 141 событие.
- Grand National East (1972–73), Speedway Division (1952, Buck Baker): только упоминания, детали не собирались.
