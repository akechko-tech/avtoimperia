"""Новые записи 0.80 (блок 11): отбор из research/0.80/music/recordings.jsonl → tools/media/music80/new.json.

Берётся только то, что свободно по строгому правилу игры (ТЗ 8.15, п. 1):
- запись — свободная лицензия правообладателя (CC0, CC BY, CC BY-SA), работа ведомства США или запись,
  свободная в США по году (по 1925 год на 2026; каждый январь +1 год — игра проверяет это сама по дате);
- сочинение — народное, автор умер больше 70 лет назад или издано в США по 1930 год;
- «чисто» по решению 31 (отметка помощника) и сверено со списком Минюста (задание minjust).
Песни со словами — в new.json с hold:1 (Р1): нарезаются и выкладываются, но в плейлист не идут до прослушивания автором.
Подписи (cap) по-русски, вид (st), настроение (mood), год сочинения (y) — мои; источник каждой записи — страница файла Commons.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))

# имя файла Commons (начало) → id, подпись, вид, настроение, год сочинения (None — по году записи), hold, срез секунд
A = [
 # Китай: кантонская музыка и эрху — исполнения 2011 года (Чжан Пэйцзянь), гуцинь — 2006 и 2013 (Чарли Хуан)
 ('雨打芭蕉', 'm80_cn_yuda', 'Цю Хэчоу. «Дождь стучит по банановым листьям» (гаоху; исполнение 2011 года)', 'folk', 'calm', 1917, 0),
 ('连环扣', 'm80_cn_lianhuan', 'Янь Лаоле. «Связанные кольца» (гаоху; исполнение 2011 года)', 'folk', 'lively', 1900, 0),
 ('二泉映月', 'm80_cn_erquan', 'Абин. «Луна в источнике Эрцюань» (эрху; исполнение 2011 года)', 'folk', 'sad', 1950, 0),
 ('Guqin-Yangguan Sandie', 'm80_cn_yangguan', '«Трижды у заставы Янгуань» (гуцинь; исполнение 2013 года)', 'folk', 'calm', 1900, 0),
 ('Guqin-Zuiyu Changwan', 'm80_cn_zuiyu', '«Вечерняя песня пьяного рыбака» (гуцинь; исполнение 2013 года)', 'folk', 'calm', 1900, 0),
 # Чехословакия
 ('Slavonic Dance No. 2', 'm80_cz_slavonic2', 'Дворжак. «Славянский танец» № 2 (струнные ВВС США, 1994)', 'classic', 'sad', 1878, 0),
 ('Smetana - polka a minor', 'm80_cz_smetana', 'Сметана. Полька ля минор из «Воспоминаний о Чехии» (фортепиано)', 'polka', 'calm', 1859, 0),
 ('Чешская полька', 'm80_cz_polka1908', '«Чешская полька» (хор гармонистов, 1908)', 'polka', 'lively', 1908, 0),
 ('Lví silou', 'm80_cz_lvisilou', 'Пельц. «Львиной силой», сокольский марш (1911)', 'march', 'triumph', 1882, 0),
 # Германия
 ('Dacapo-lyrophon-20581', 'm80_de_kollo1', 'Колло. Попурри из оперетты «Безумная графиня» (оркестр «Дакапо», 1917)', 'classic', 'lively', 1917, 0),
 ('Dacapo-lyrophon-20580', 'm80_de_kollo2', 'Колло. Вальс из оперетты «Три старые коробки» (оркестр «Дакапо», 1917)', 'waltz', 'calm', 1917, 0),
 ('Parlophon-p1923i-7986', 'm80_de_boccaccio1', 'Зуппе. «Боккаччо», часть I (оркестр Эдит Лоранд, 1925)', 'classic', 'lively', 1879, 0),
 ('Parlophon-p1923ii-7987', 'm80_de_boccaccio2', 'Зуппе. «Боккаччо», часть II (оркестр Эдит Лоранд, 1925)', 'classic', 'lively', 1879, 0),
 ('Die Parade der Zinnsoldaten - SMV', 'm80_de_zinn2', 'Йессель. «Парад оловянных солдатиков» (танцевальный оркестр)', 'march', 'comic', 1897, 0),
 # Франция: кадриль «Лансье» — современное исполнение
 ('Quadrille des lanciers 1', 'm80_fr_lanciers1', 'Кадриль «Лансье»: 1. «Ящики» (исполнение 2013 года)', 'folk', 'lively', 1856, 0),
 ('Quadrille des lanciers 2', 'm80_fr_lanciers2', 'Кадриль «Лансье»: 2. «Линии» (исполнение 2013 года)', 'folk', 'lively', 1856, 0),
 ('Quadrille des lanciers 3', 'm80_fr_lanciers3', 'Кадриль «Лансье»: 3. «Мельницы» (исполнение 2013 года)', 'folk', 'lively', 1856, 0),
 ('Quadrille des lanciers 4', 'm80_fr_lanciers4', 'Кадриль «Лансье»: 4. «Визиты» (исполнение 2013 года)', 'folk', 'calm', 1856, 0),
 ('Quadrille des lanciers 5', 'm80_fr_lanciers5', 'Кадриль «Лансье»: 5. «Уланы» (исполнение 2013 года)', 'folk', 'lively', 1856, 0),
 # Индия: песни Тагора на фортепиано (2023)
 ('Jodi tor daak shune keu', 'm80_in_ekla', 'Тагор. «Экла чало ре» — «Иди один» (фортепиано, 2023)', 'folk', 'drama', 1905, 0),
 ('Phule phule dhole dhole', 'm80_in_phule', 'Тагор. «Пхуле пхуле дхоле дхоле» (фортепиано, 2023)', 'folk', 'lively', 1900, 0),
 ('Tor apon jone chharbe tore', 'm80_in_tor', 'Тагор. «Тор апон джоне» (фортепиано, 2023)', 'folk', 'sad', 1905, 0),
 ('Dariye achho tumi amar', 'm80_in_dariye', 'Тагор. «Дарие аччхо туми амар» (фортепиано, 2023)', 'folk', 'calm', 1910, 0),
 ('Amar mukti aloy aloy', 'm80_in_mukti', 'Тагор. «Амар мукти алой алой» (фортепиано, 2023)', 'folk', 'lively', 1920, 0),
 ('Pran chai chokkhu na chay', 'm80_in_pran', 'Тагор. «Пран чай чоккху на чай» (фортепиано, 2023)', 'folk', 'calm', 1910, 0),
 ('Amaro porano jaha chay', 'm80_in_porano', 'Тагор. «Амаро порано джаха чай» (фортепиано, 2023)', 'folk', 'calm', 1910, 0),
 ('Jibono moroner simana charaye', 'm80_in_jibono', 'Тагор. «Дживоно мороне симана» (фортепиано, 2023)', 'folk', 'drama', 1910, 0),
 ('Hridoy amar prokash holo', 'm80_in_hridoy', 'Тагор. «Хридой амар прокаш холо» (фортепиано, 2023)', 'folk', 'calm', 1910, 0),
 # Япония
 ('Kimigayo and Kimigayo March 1909', 'm80_jp_kimigayo', '«Кимигаё» и «Марш Кимигаё» (оркестр флота, 1909)', 'march', 'triumph', 1900, 0),
 # Корея: народные мелодии — инструментальная серия Комиссии по авторскому праву Кореи (2020) и струнные армии США (2007)
 ('Arirang (USAS)', 'm80_kr_arirang_usas', '«Ариран» (струнные армии США, 2007)', 'folk', 'sad', 1900, 0),
 ('Jindo Arirang', 'm80_kr_jindo', '«Чиндо Ариран» (корейский ансамбль, 2020)', 'folk', 'lively', 1900, 0),
 ('Gangwondo Arirang', 'm80_kr_gangwon', '«Канвондо Ариран» (корейский ансамбль, 2020)', 'folk', 'calm', 1900, 0),
 ('Old Arirang', 'm80_kr_old', '«Старый Ариран» (корейский ансамбль, 2020)', 'folk', 'sad', 1900, 0),
 ('Doraji Taryeong', 'm80_kr_doraji', '«Тораджи тарён» (корейский ансамбль, 2020)', 'folk', 'lively', 1900, 0),
 ('Ganggangsullae', 'm80_kr_ganggang', '«Кангансуллэ» (корейский ансамбль, 2020)', 'folk', 'lively', 1900, 0),
 ('Dongdaemun nori', 'm80_kr_dongdaemun', '«Тондэмун нори» (корейский ансамбль, 2020)', 'folk', 'lively', 1900, 0),
 ('Gunbam Taryeong', 'm80_kr_gunbam', '«Кунбам тарён» (корейский ансамбль, 2020)', 'folk', 'lively', 1900, 0),
 ('Baennorae', 'm80_kr_baen', '«Пэнноре», песня гребцов (корейский ансамбль, 2020)', 'folk', 'calm', 1900, 0),
 # Россия
 ('Вальс "Тоска"', 'm80_ru_toska', 'Обычайко. Вальс «Тоска» («На Муромской дорожке»; оркестр «Зонофон», 1908)', 'waltz', 'sad', 1908, 0),
 ('Kak u nashix u vorot', 'm80_ru_vorot', '«Как у наших у ворот» (исполнение 2022 года)', 'folk', 'lively', 1900, 0),
 # Швеция: пластинки Шведского архива песни (CC0)
 ('Bakmes (Jämtland) Hambo', 'm80_se_bakmes', '«Бакмес», хамбу из Емтланда (скрипачи «Уттринге», 1907)', 'folk', 'lively', 1907, 0),
 ('Frisells vals', 'm80_se_frisell', '«Вальс Фризелля» («Дала-трио», 1909)', 'waltz', 'calm', 1909, 0),
 ('Mockfjärdspolska', 'm80_se_mockfjard', '«Полска из Мокфьярда» («Дала-трио», 1909)', 'folk', 'lively', 1909, 0),
 ('Bondbröllop', 'm80_se_bondbrollop', '«Крестьянская свадьба» (О. В. Сундквист, гармоника, 1909)', 'folk', 'lively', 1909, 0),
 ('Tjossan hambo', 'm80_se_tjossan', '«Тьоссан», хамбу (братья Сундквист, 1910)', 'folk', 'lively', 1910, 0),
 ('Skuttapolka', 'm80_se_skutta', '«Скутта-полька» (братья Сундквист, 1910)', 'polka', 'lively', 1910, 0),
 ('Oschi danji (rysk bostonvals)', 'm80_se_oschi', '«Очи данжи», русский вальс-бостон (ди Дзаццо и Порелли, 1910)', 'waltz', 'calm', 1910, 0),
 ('Kössvalsen', 'm80_se_koss', '«Кёсс-вальс» (братья Сундквист, 1914)', 'waltz', 'calm', 1914, 0),
 ('Frankes polka', 'm80_se_franke', '«Полька Франке» (Рагнар Сундквист, 1920)', 'polka', 'lively', 1920, 0),
 ('A Hupfata', 'm80_se_hupfata', '«А хупфата», лендлер (Сундквист и Хюлен, 1928)', 'folk', 'lively', 1928, 0),
 ('Fjällnäs-polska', 'm80_se_fjallnas', '«Полска из Фьелльнеса» (скрипачи, 1937)', 'folk', 'lively', 1937, 0),
 ('Västgöta-polska', 'm80_se_vastgota', '«Вестгётская полска» (скрипачи, 1937)', 'folk', 'calm', 1937, 0),
 ('Trekarls-Polska', 'm80_se_trekarl', '«Полска трёх парней» (скрипачи, 1937)', 'folk', 'lively', 1937, 0),
 ('Vallåt - Gåslåten', 'm80_se_vallat', 'Пастуший наигрыш и «Гусиная» (Хьорт Андерс Ульссон, 1947)', 'folk', 'calm', 1947, 0),
 ('Östgötapolska', 'm80_se_ostgota', '«Эстгётская полска» (скрипачи, 1949)', 'folk', 'lively', 1949, 0),
 ('Hambo af B. Hamberg', 'm80_se_hamberg', 'Хамберг. Хамбу (капелла Бруно Хамберга, 1916)', 'folk', 'lively', 1916, 0),
 ('Stockholmsschottis', 'm80_se_schottis', '«Стокгольмский шоттис» (Сундквист и Нильссен, 1913)', 'polka', 'lively', 1913, 0),
 ('Hammarby-polka', 'm80_se_hammarby', 'Р. Сундквист. «Хаммарби-полька» (братья Сундквист, 1909)', 'polka', 'lively', 1909, 0),
 ('Sundsvallsvalsen', 'm80_se_sundsvall', 'Р. Сундквист. «Сундсвалльский вальс» (братья Сундквист, 1910)', 'waltz', 'calm', 1910, 0),
 ('Gräskövalsen', 'm80_se_grasko', 'Р. Сундквист. «Грэскё-вальс» (1944)', 'waltz', 'calm', 1944, 0),
 ('Bågskytten', 'm80_se_bagskytt', 'Р. Сундквист. «Лучник» (аккордеон с ансамблем, 1950)', 'polka', 'lively', 1950, 0),
 ('Värmlandshambo', 'm80_se_varmland', 'Радберг. «Вермландский хамбу» (квинтет гармоник, 1930)', 'folk', 'lively', 1930, 0),
 ('Med henne, hambo av Häggbom', 'm80_se_medhenne', 'Хеггбом. «С ней», хамбу (1921)', 'folk', 'lively', 1921, 0),
 ('Det bor i varje hjärta en liten amorin', 'm80_se_amorin', '«В каждом сердце живёт амурчик» (оркестр Дайоша Белы, 1928)', 'fox', 'calm', 1928, 0),
 ('Kungl. Södermanlands Reg', 'm80_se_parad', 'Парадный марш Сёдерманландского полка (оркестр лейб-гвардии, 1941)', 'march', 'triumph', 1941, 0),
 ('Polka - SMV - MM78 1929B', 'm80_se_kellna', 'Полька («Келльна-трио», 1909)', 'polka', 'lively', 1909, 0),
 ('Polka potpurri - SMV - 78F 0679A', 'm80_se_potpurri1', 'Попурри из полек (Рагге Сундквист, аккордеон, 1950)', 'polka', 'lively', 1950, 0),
 ('Polka-potpurri - SMV - 78F 0687B', 'm80_se_potpurri2', 'Попурри из полек, часть 2 (Рагге Сундквист, 1950)', 'polka', 'lively', 1950, 0),
 # Британия
 ('Love Nest', 'm80_uk_lovenest', 'Хирш. «Любовное гнёздышко», фокстрот (джаз-бэнд Джека Хилтона, 1921)', 'fox', 'calm', 1920, 0),
 ('Idol Of Mine', 'm80_uk_idol', '«Мой кумир» (танцевальный оркестр «Квинс», 1921)', 'fox', 'calm', 1921, 0),
 # США
 ('Busy-bee-d47-3259', 'm80_us_connecticut', 'Ривз. Марш Второго полка Национальной гвардии Коннектикута (духовой оркестр, 1907)', 'march', 'triumph', 1880, 0),
 ('Busy-bee-d47-87', 'm80_us_boston', 'Картер. Марш «Бостонская командория» (духовой оркестр, 1907)', 'march', 'triumph', 1892, 0),
 ('Vocalion-b14287-8401', 'm80_us_threeoclock', 'Робледо. «Три часа ночи», вальс (оркестр «Бар-Харбор», 1921)', 'waltz', 'calm', 1919, 0),
 ('Arthur Gibbs and His Gang - Charleston', 'm80_us_charleston', 'Джеймс П. Джонсон. «Чарльстон» (Артур Гиббс и его оркестр, 1923)', 'charl', 'lively', 1923, 0),
 ('US Marine Band Rhapsody in Blue', 'm80_us_rhapsody', 'Гершвин. «Рапсодия в стиле блюз» (оркестр морской пехоты США)', 'jazz', 'drama', 1924, 0),
 ('US Army Jazz Ambassadors Sweet Georgia Brown', 'm80_us_sgb', '«Милая Джорджия Браун» (диксиленд армии США)', 'jazz', 'lively', 1925, 0),
 ('Frank Ferera, Helen Louise - Hawaiian Portuguese Tango', 'm80_us_hawaii', '«Гавайско-португальское танго» (Фрэнк Ферера и Хелен Луиза, 1916)', 'tango', 'calm', 1916, 0),
 ('Crows Nest - Dimensions in Blue', 'm80_us_crows', 'Бэндман. «Воронье гнездо» (джаз-ансамбль ВВС США, 1996)', 'jazz', 'lively', 1996, 0),
 ('The Way Things Ought to Be - Dimensions in Blue', 'm80_us_wayth', 'Бэндман. «Как должно быть» (джаз-ансамбль ВВС США, 1996)', 'jazz', 'calm', 1996, 0),
 ('Power of Suggestion - Dimensions in Blue', 'm80_us_power', 'Бэндман. «Сила внушения» (джаз-ансамбль ВВС США, 1996)', 'jazz', 'lively', 1996, 0),
 ('Come May - Dimensions in Blue', 'm80_us_comemay', 'Бэндман. «Приходи, май» (джаз-ансамбль ВВС США, 1996)', 'jazz', 'calm', 1996, 0),
 ('Valley of Yah - Dimensions in Blue', 'm80_us_valley', 'Бэндман. «Долина Ях» (джаз-ансамбль ВВС США, 1996)', 'jazz', 'calm', 1996, 0),
 ('Rubber Grommets and Liquor - Dimensions in Blue', 'm80_us_rubber', 'Бэндман. «Резиновые втулки и ликёр» (джаз-ансамбль ВВС США, 1996)', 'jazz', 'lively', 1996, 0),
 # Песни со словами — до прослушивания автором не звучат (Р1)
 ('Funiculì Funiculà Daddi', 'm80_it_funiculi', 'Денца. «Фуникули, фуникула» (Франческо Дадди, 1906)', 'song', 'lively', 1880, 1),
 ('ICBSA Anonimo - Graziella', 'm80_it_graziella', '«Грациелла», неаполитанская песня (Серджо Бруни, 1956)', 'song', 'calm', 1900, 1),
 ('ICBSA Anonimo - Angelarè', 'm80_it_angelare', '«Анджеларе», неаполитанская песня (Серджо Бруни, 1956)', 'song', 'lively', 1900, 1),
 ('ICBSA Anonimo - La luna chiena', 'm80_it_luna', '«Полная луна», неаполитанская песня (Доменико Фьорентино, 1956)', 'song', 'calm', 1900, 1),
 ('ICBSA Donizetti - Canzona marenara', 'm80_it_marenara', 'Доницетти. «Песня рыбаков» (Доменико Фьорентино, 1956)', 'song', 'calm', 1835, 1),
 ('Daisy Bell sung by Edward M. Favor', 'm80_uk_daisy', 'Дакр. «Дейзи Белл (велосипед на двоих)» (Эдвард Фейвор, 1894)', 'song', 'comic', 1892, 1),
 ('Vesta Tilley song 01', 'm80_uk_tilley1', '«Служба у полисмена такая» (Веста Тилли, 1907)', 'song', 'comic', 1907, 1),
 ('Hold your hand out, naughty boy', 'm80_uk_naughty', '«Протяни-ка руку, шалун» (Флорри Форд, 1913)', 'song', 'comic', 1913, 1),
 ('Hello! Hello! Who', 'm80_uk_hello', 'Фрагсон. «Алло, алло, кто твоя подружка?» (Стэнли Кёркби, 1914)', 'song', 'comic', 1913, 1),
 ('Yablochko Mikhail Vavitch 1923', 'm80_ru_yablochko', '«Яблочко» (Михаил Вавич, 1923)', 'song', 'lively', 1918, 1),
 ('Alexander Bragin - On the Hills of Manchuria', 'm80_ru_sopki_bragin', 'Шатров. «На сопках Маньчжурии» (А. М. Брагин, 1911)', 'song', 'sad', 1906, 1),
 ('Steinberg Kolokolciki-Bubenciki', 'm80_ru_kolokolchiki', 'Штейнберг. «Колокольчики-бубенчики» (Нина Дулькевич, 1914)', 'song', 'lively', 1914, 1),
 ('Ett bra medel mot kalla fötter', 'm80_se_rolf1', '«Хорошее средство от холодных ног» (Эрнст Рольф, 1913)', 'song', 'comic', 1913, 1),
 ('Ankarvalsen', 'm80_se_ankar', '«Якорный вальс» (Хильмер Боргелинг, 1931)', 'song', 'calm', 1931, 1),
 ('Hakonehachiri', 'm80_jp_hakone', 'Таки. «Хаконэ хатири» (любительский хор, 2016)', 'song', 'calm', 1901, 1),
 ('Thumari By Gauhar Jaan', 'm80_in_gauhar', 'Тхумри (Гаухар Джан, 1905)', 'song', 'calm', 1900, 1),
]

def main():
    R = [json.loads(l) for l in open(os.path.join(ROOT, 'research/0.80/music/recordings.jsonl'), encoding='utf-8')]
    out, miss = [], []
    for pre, cid, cap, st, mood, y, hold in A:
        r = next((r for r in R if r['commons'][5:].startswith(pre)), None)
        if not r:
            miss.append(pre)
            continue
        ry = r.get('rec_year')
        hist = 1 if (ry and ry < 1960) else 0
        dur = r.get('duration_s') or 0
        e = {'id': cid, 'title': r['commons'], 'cap': cap, 'st': st, 'mood': mood, 'y': y or ry or r.get('decade'),
             'ry': ry, 'c': r['country'], 'perf': r.get('performer') or '', 'lic': r['license'], 'credit': (r.get('author_credit') or '')[:200],
             'composer': r.get('composer') or '', 'clife': r.get('composer_life'), 'lyr': r.get('lyrics_lang') if hold else None,
             'hold': hold, 'hist': hist, 't': 0, 'd': min(240, dur) if dur else 240,
             'src': [s['url'] for s in r.get('sources', [])][:3]}
        out.append(e)
    json.dump(out, open(os.path.join(HERE, 'new.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('new', len(out), 'held', sum(e['hold'] for e in out), 'missing', miss)

if __name__ == '__main__':
    main()
