# Расхождения паспортов с данными игры

Собрано `tools/report.py` из `passports.jsonl` (поле `diff`). Месяц игры — календарный.

## Не проводилась — 2

- `milan-1905-4` — в игре выставка есть, по источнику в этом году её не было: в таблице изданий итальянского салона 1905 год — только Турин (5-е издание, 21 января — 6 февраля); миланской выставки в этом году в таблице нет
- `paris-1911-9` — в игре выставка есть, по источнику в этом году её не было: по таблице салонов: 12-й — 3–18 декабря 1910 года, 13-й — 7–22 декабря 1912 года; салона 1911 года в счёте нет (вывод из нумерации источника)

## Месяц — 23

- `berlin-1898-8` — месяц: в игре сентябрь, по источнику май — 1898-05-24
- `berlin-1902-2` — месяц: в игре март, по источнику май — 1902-05-14
- `paris-1910-9` — месяц: в игре октябрь, по источнику декабрь — 1910-12-03
- `paris-1912-9` — месяц: в игре октябрь, по источнику декабрь — 1912-12-07
- `berlin-1923-9` — месяц: в игре октябрь, по источнику февраль
- `berlin-1924-9` — месяц: в игре октябрь, по источнику декабрь — 1924-12-10
- `milan-1928-4` — месяц: в игре май, по источнику апрель — 1928-04-12
- `berlin-1928-9` — месяц: в игре октябрь, по источнику ноябрь — 1928-11-08
- `berlin-1934-1` — месяц: в игре февраль, по источнику март — 1934-03-08
- `milan-1935-3` — месяц: в игре апрель, по источнику ноябрь — 1935-11-09
- `milan-1936-3` — месяц: в игре апрель, по источнику октябрь — 1936-10-28
- `milan-1937-3` — месяц: в игре апрель, по источнику октябрь — 1937-10-28
- `turin-1950-3` — месяц: в игре апрель, по источнику май — 1950-05-04
- `tokyo-1955-3` — месяц: в игре апрель, по источнику май — 1955-05-07
- `turin-1955-10` — месяц: в игре ноябрь, по источнику апрель — 1955-04-20
- `turin-1956-10` — месяц: в игре ноябрь, по источнику апрель — 1956-04-21
- `tokyo-1957-9` — месяц: в игре октябрь, по источнику май — 1957-05-09
- `chicago-1958-1` — месяц: в игре февраль, по источнику январь (слабое свидетельство: месяц — из выдержки поиска («… Show in <месяц> 1958»), статей с таким оборотом: 1)
- `turin-1974-3` — месяц: в игре апрель, по источнику октябрь — 1974-10-30
- `turin-1976-3` — месяц: в игре апрель, по источнику ноябрь — 1976-11-03
- `tokyo-1979-9` — месяц: в игре октябрь, по источнику ноябрь — 1979-11-01
- `turin-1984-3` — месяц: в игре апрель, по источнику ноябрь — 1984-11-14
- `london-1990-9` — месяц: в игре октябрь, по источнику сентябрь — 1990-09-22

## Место — 1

- `berlin-1899-8` — место: в игре «выставочный парк у Лертерского вокзала», по источнику Exerzierhaus des 2. Garde-Regiments zu Fuß, Karlstraße

## Факты и прочее — 9

- `paris-1898-5` — факт игры «первая в мире выставка автомобилей»: по fr-статье о салоне 1898 года это первая международная выставка Автомобильного клуба, но не самая первая — в июне 1895 года в Париже уже была Выставка автомобильного передвижения (галерея Рапп)
- `turin-1900-3` — факт игры «19 марок (10 итальянских, 8 французских, 1 немецкая)»: по it-статье — 25 участников из Италии, Франции и Германии, из них 11 итальянских
- `expo-1900-6` — факт игры «14 апреля — 12 ноября»: по fr-статье о Парижском салоне Всемирная выставка шла с 15 апреля по 12 ноября; автомобильные конкурсы в Венсенне в прочитанных источниках не описаны
- `paris-1901-0` — в 1901 году салонов два: 21 января — 10 февраля (он в игре) и 10–25 декабря (4-й салон; в игре его нет — следующая запись игры — декабрь 1902 года)
- `spb-1913-4` — факт игры «больше 300 экспонентов»: по ru-статье — больше 150 фирм и 386 автомобилей
- `paris-1913-9` — в игре октябрь; в таблице салонов (de) строка 14-го салона пуста — дата 1913 года не найдена, но салоны 1901–1912 годов шли в декабре (кроме январского 1901 года)
- `berlin-1921-8` — факт игры «90 машин» (так в en-статье): по de-статье — около 150 машин
- `ny-1935-10` — факт игры — перенос выставки на осень в 1935 году: de-статья относит перенос на ноябрь к концу двадцатых годов; прямого источника на 1935 год для Нью-Йорка не найдено (для Чикаго — ноябрь 1935 года, en)
- `paris-1946-9` — факт игры «809 тысяч посетителей», «33-й салон»: по fr-статье — 810 тысяч и 36-й салон по французскому счёту (33-й — по en и de)

## Расхождения между источниками — 23 записей

- `paris-1898-5` — date.from: 1898-06-15 (de:Mondial de l’Automobile); 1898-06-13 (fr:Mondial de l'automobile de Paris)
- `berlin-1921-8` — vehicles_about: 150 (de:Internationale Automobil-Ausstellung); 90 (en:International Motor Show Germany)
- `tokyo-1955-3` — date.to: 1955-05-18 (en:Tokyo Motor Show); 1955-05-16 (ja:東京モーターショー)
- `tokyo-1965-9` — date.to: 1965-11-11 (en:Tokyo Motor Show); 1965-11-01 (ja:東京モーターショー)
- `paris-1978-9` — date.from: 1978-10-05 (de:Mondial de l’Automobile); 1978-10-15 (en:Paris Motor Show)
- `ny-1987-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `ny-1988-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `ny-1989-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `tokyo-1989-9` — exhibitors: 338 (en:Tokyo Motor Show); 349 (ja:東京モーターショー)
- `ny-1990-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `ny-1991-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `tokyo-1991-9` — exhibitors: 336 (en:Tokyo Motor Show); 352 (ja:東京モーターショー)
- `ny-1992-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `ny-1993-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `tokyo-1993-9` — exhibitors: 357 (en:Tokyo Motor Show); 352 (ja:東京モーターショー)
- `ny-1994-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `ny-1995-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `ny-1996-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `ny-1997-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `tokyo-1997-9` — date.from: 1997-10-24 (en:Tokyo Motor Show); 1997-10-25 (ja:東京モーターショー)
- `ny-1998-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `ny-1999-3` — venue.name: Jacob K. Javits Convention Center (en:New York International Auto Show); New York Coliseum (de:New York International Auto Show)
- `tokyo-1999-9` — date.from: 1999-10-22 (en:Tokyo Motor Show); 1999-10-23 (ja:東京モーターショー)

## В источниках есть, в календаре игры нет

Полный список — `extra-in-sources.tsv`.

- frankfurt: 1971, 1988
- ny: 1950, 1957
- paris: 1920, 1925, 1977, 1979
- turin: 1919, 1947, 1949, 1975, 1977

## Пустые поля (из 478)

- stand_price — 473
- exhibitors — 417
- visitors — 409
- image — 405
- facts — 287
- organizer — 259
- date — 240
- debuts — 192
- venue — 81
- held — 2

## Авиасалоны — 105 записей

- air-farnborough — 33
- air-ila — 13
- air-maks — 5
- air-ny — 1
- air-olympia — 7
- air-paris — 44
- air-sbac — 2
