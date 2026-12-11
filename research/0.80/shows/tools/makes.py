#!/usr/bin/env python3
"""Марка по началу названия модели и очистка строки премьеры. Список марок — только для разбора названий."""
import re
MAKES = """Abarth|AC|Acura|Adami|Adler|Alfa Romeo|Allard|Alpine|Alvis|AMC|Amilcar|Aquila Italiana|Armstrong Siddeley|Aston Martin|Auburn|Audi|Austin-Healey|Austin|Autobianchi|Auto Union|Autozam|Bentley|Benz|Berliet|Bertone|Bizzarrini|BMW|Bond|Borgward|Bristol|Brütsch|Bugatti|Buick|Cadillac|Chaparral|Checker|Chevrolet|Chiribiri|Chrysler|Cisitalia|Citroën|Citroen|Continental|Cord|Crosley|Daewoo|DAF|Daihatsu|Daimler|Datsun|De Dion-Bouton|De Tomaso|Delage|Delahaye|DeSoto|DKW|Dodge|Dornier|Duesenberg|Dutton|Eagle|Edsel|Facel Vega|Ferrari|Fiat-Abarth|Fiat|Fioravanti|Ford|Frazer Nash|Geo|Ghia|Glas|GMC|Goggomobil|Gordon-Keeble|Graham|Hanomag|Healey|Hillman|Hino|Hispano-Suiza|Holden|Honda|Horch|Hotchkiss|Hudson|Humber|Hyundai|Infiniti|Innocenti|Inter|Invicta|Iso|Isotta Fraschini|Isuzu|Itala|Italdesign|Jaguar|Jeep|Jensen|Jiotto|Jowett|Kaiser|Kia|Lagonda|Lamborghini|Lanchester|Lancia|Land Rover|Lea-Francis|Lexus|Ligier|Lincoln|Lloyd|LMX|Lotus|Maico|Marcos|Maserati|Matra|Maybach|Mazda|Mercedes-Benz|Mercedes|Mercury|Messerschmitt|MG|Mini|Mitsubishi|Monteverdi|Morgan|Morris|Moskvitch|Nash-Healey|Nash|Nissan|NSU|Oldsmobile|OM|Opel|OSCA|Packard|Panhard|Panther|Peel|Peerless|Pegaso|Peugeot|Pierce-Arrow|Pininfarina|Plymouth|Pontiac|Porsche|Prince|Proton|Range Rover|Reliant|Renault|Riley|Rolls-Royce|Rover|Röhr|Rumpler|Saab|Salmson|Saturn|Scion|SEAT|Siata|Simca|Singer|Škoda|Skoda|Smart|SPA|Standard|Steyr|Studebaker|Stutz|Subaru|Sunbeam-Talbot|Sunbeam|Suzuki|Talbot-Lago|Talbot|Tatra|Toyopet|Toyota|Trabant|Triumph|Tucker|TVR|Vanden Plas|Vauxhall|Vector|VELAM|Venturi|Voisin|Volkswagen|Volvo|Wanderer|Wartburg|Willys|Wolseley|Zagato|Zender|Zündapp|Rochet-Schneider|Chenard-Walcker|Delaunay-Belleville|Sizaire-Berwick|Sizaire-Naudin|Lion-Peugeot|Lorraine-Dietrich|De Dietrich|Darracq|Mors|Brasier|Clément-Bayard|Unic|Ballot|Bucciali|Tracta|Rosengart|Mathis|Donnet|La Licorne|Georges Irat|Deutsch-Bonnet|DB|Rovin|Le Zèbre|Darmont|Charron|Vermorel|Bellanger|Majola|SIMA-Violet|Lombard|Monica|Ligier|Alpine|CG|Sovam|Gordini|Heuliez|Pierce|Peerless|Locomobile|Winton|Oldsmobile|Marmon|Franklin|Hupmobile|Reo|REO|Essex|LaSalle|Imperial|Rambler|Nash|Kaiser|Frazer|Henry J|Muntz|Cunningham|Shelby|Excalibur|Avanti|Bricklin|DeLorean|Callaway|Saleen|Vector|Hummer|Geo|Daewoo|Ssangyong|Lada|Wartburg|Zastava|Yugo|Polski Fiat|FSO|Dacia|Isotta-Fraschini|Bianchi|Ansaldo|Diatto|Ceirano|SCAT|Nazzaro|Storero|Züst|Moretti|Stanguellini|Ermini|Nardi|ASA|ATS|Intermeccanica|Autobianchi|Vignale|Touring|Frua|Michelotti|Giannini|Puma|Horch|Stoewer|Brennabor|NAG|Protos|Hansa|Röhr|Simson|Dixi|Aga|Presto|Dürkopp|Mauser|Phänomen|Framo|Goliath|Gutbrod|Champion|Kleinschnittger|Fuldamobil|Heinkel|Victoria|Argyll|Arrol-Johnston|Crossley|Napier|Star|Swift|Talbot|Trojan|Bean|Clyno|Brough Superior|Railton|SS|Squire|HRG|Frazer-Nash|Healey|Paramount|Dellow|Fairthorpe|Turner|Elva|Ginetta|Gilbern|Ogle|Trident|Clan|Caterham|Lister|Noble|McLaren|ГАЗ|Москвич|Руссо-Балт|Лесснер""".split('|')
MAKES.sort(key=len, reverse=True)
TAGS = [(r'\bfacelift|\brefresh|restyl', 'рестайлинг'), (r'\bconcept\b', 'концепт'), (r'\bprototype\b', 'прототип'), (r'world premiere|worldwide launch|world debut', 'мировая премьера'),
        (r'\bUK launch|British debut|UK debut|United Kingdom Introduction', 'британская премьера'), (r'North American debut', 'североамериканская премьера'), (r'European debut|Europe Introduction', 'европейская премьера'),
        (r'pre-production', 'предсерийный'), (r'\bUS debut', 'премьера в США'), (r'auto show debut', 'первый показ на выставке')]


def maker_of(car):
    c = re.sub(r'^\d{4}\s+', '', car)
    for m in MAKES:
        if c.lower().startswith(m.lower()) and (len(c) == len(m) or not c[len(m)].isalnum()):
            return {'Citroen': 'Citroën', 'Skoda': 'Škoda', 'Toyopet': 'Toyota', 'Mercedes': 'Mercedes-Benz'}.get(m, m)
    return None


def clean_car(t):
    """(название, пометка): хвосты после « – » и в скобках убираются; из них берётся только род показа (концепт, рестайлинг…)."""
    t = re.sub(r"\[\[|\]\]|''+", '', t).strip(' *.:;')
    t = re.sub(r'<[^>]+>', '', t)
    note = None
    low = t.lower()
    for rx, ru in TAGS:
        if re.search(rx, t, re.I):
            note = ru
            break
    car = re.split(r'\s+[–—-]\s+|\s*\(', t)[0].strip()
    car = re.sub(r'\s+(?:World premiere|world premiere|concept|Concept|prototype|\(.*)$', '', car).strip()
    if len(car) > 70 or not car:
        return None, None
    return car, note


AIRMAKES = sorted("""Potez|Caudron|Farman|Blériot|Bleriot|Breguet|Bréguet|SPAD|Nieuport|Morane-Saulnier|Dewoitine|Latécoère|Lioré et Olivier|Bloch|Amiot|Hanriot|CAMS|SPCA|Borel|Coandă|Dunne|Levasseur|Bernard|Wibault|Loire|Gourdou-Leseurre|Couzinet|Antoinette|Bristol|Vickers|Avro|de Havilland|De Havilland|Short|Junkers|Fokker|Dornier|Heinkel|Messerschmitt|Sud Aviation|Sud-Est|Sud-Ouest|SNCASE|SNCASO|SNCAN|Nord|Dassault|Fouga|Max Holste|Aérospatiale|Airbus|Boeing|Lockheed|Douglas|McDonnell|Convair|North American|Northrop|Grumman|Sikorsky|Bell|Hawker|Supermarine|Gloster|English Electric|Handley Page|Fairey|Saunders-Roe|Westland|Blackburn|Armstrong Whitworth|BAC|British Aerospace|Saab|Fiat G|Macchi|Aermacchi|Savoia-Marchetti|Caproni|Piaggio|Tupolev|Ilyushin|Antonov|Sukhoi|Mikoyan|Yakovlev|Mil|Kamov|Beriev|Letov|Aero|Avia|PZL|Koolhoven|Pander|Stampe|Renard|Romano|Mauboussin|Salmson|Morane|Deperdussin|REP|Voisin|Sommer|Astra|Clément-Bayard|Paulhan|Ponnier|Tellier|Zodiac|Schreck|FBA|Lorraine|Gnome|Hispano-Suiza|Renault|Clerget|Anzani|Embraer|Bombardier|Canadair|Fairchild|Cessna|Beechcraft|Piper|Learjet|Gulfstream|Eurocopter|Eurofighter|Panavia|SEPECAT|Transall|ATR|CASA|IAI|Pilatus|MBB|VFW|Rockwell|General Dynamics|Vought|Republic""".split('|'), key=len, reverse=True)


def airmaker_of(title):
    for m in AIRMAKES:
        if title.lower().startswith(m.lower()) and (len(title) == len(m) or not title[len(m)].isalnum()):
            return m
    return None
