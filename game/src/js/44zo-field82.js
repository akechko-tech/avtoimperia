/* ================= 0.82 · календарь и серии: 82.2, 82.5, 82.19 п. 4 — ПОЛЕ ГОНКИ И ДОПУСК МАШИН ПО ИСТОРИИ СЕРИИ И ГОДА =================
   Было: этап любой серии собирал общий raceField — 5 заводских команд «Формулы-1» и частник; в NASCAR 1980 года ехали Prost и Lancia, а «350 GT»
   пускали и в NASCAR, и в чемпионат СССР. Составы «Формулы-1» 1980 года брались по списку марок гонщика — Хоббс на Lancia, Мэнселл на Lotus.
   Стало:
   • Поле серии — её участники этого года (ROST82 — итоговые таблицы сезонов; победители этапов ±2 года — SER81_R), на марках серии; чего не хватает до
     настоящего числа стартующих (SIZE82, fields.tsv) — местные гонщики страны (те, кто в те годы гонялся в этой дисциплине, затем вымышленные «Мистер …»).
     В расчёте — всё поле (NASCAR 1980 — 36 машин), в живом заезде — 15 машин.
   • «Формула-1» 1950–1999 — составы команд по годам (F1L82, 2 296 строк), сила — по месту в кубке конструкторов этого года (F1S82) и мастерству.
   • Победитель этапа по истории — именно тот гонщик, а не любая машина его марки.
   • Машина в серии — по правилам серии и года (CARR82, carrules.tsv): NASCAR — американский закрытый серийный автомобиль, чемпионат СССР — советский. */
const SIZE82={nascar:[[1949,27],[1953,25],[1961,24],[1965,29],[1973,36],[1985,40]],champ:[[1905,8],[1911,12],[1935,22],[1946,20],[1960,24],[1979,24],[1984,26],[1993,28]],irl:[[1996,24]],
  transam:[[1966,36],[1971,32],[1979,34],[1983,27],[1991,26]],canam:[[1966,30],[1972,22],[1980,20]],imsa:[[1971,30],[1978,22],[1982,28],[1990,32]],n_btcc:[[1958,24],[1985,22],[1994,24]],n_atcc:[[1960,20]],
  n_drm:[[1972,28],[1980,18]],n_dtm:[[1984,22]],n_su_s:[[1955,20]],n_su_f:[[1955,20]],n_jp_f2:[[1973,18]],n_jtc:[[1985,30]],etrc:[[1985,18]],n_cs_h:[[1970,40]],wrc:[[1973,30]],wsc:[[1953,36],[1966,38],[1976,30],[1988,28]],imc:[[1970,30]],n_bric:[[1958,36]]};
function serSize82(id,y){const L=SIZE82[id];if(!L)return 20;let n=L[0][1];L.forEach(x=>{if(y>=x[0])n=x[1];});return n;}
// марки серии там, где участников с машинами в таблицах не нашлось (общеизвестное по эпохе — «оценка», на проверку автору)
const SERMK82={nascar:[[1949,'Oldsmobile,Ford,Plymouth,Hudson,Chrysler,Mercury'],[1957,'Chevrolet,Ford,Pontiac,Oldsmobile,Mercury'],[1961,'Ford,Pontiac,Chevrolet,Plymouth,Dodge,Mercury'],[1973,'Chevrolet,Dodge,Ford,Mercury,AMC'],[1977,'Chevrolet,Ford,Oldsmobile,Buick,Dodge,Mercury'],[1981,'Buick,Chevrolet,Ford,Pontiac'],[1993,'Ford,Chevrolet,Pontiac']],
  transam:[[1966,'Ford,Mercury,Chevrolet,Alfa Romeo,BMW'],[1970,'Ford,AMC,Chevrolet,Pontiac,Porsche'],[1973,'Porsche,Chevrolet,BMW,Ford'],[1983,'Chevrolet,Pontiac,Mercury,Porsche'],[1991,'Chevrolet,Ford,Oldsmobile,Pontiac']],
  canam:[[1966,'Lola,McLaren,Ferrari'],[1972,'McLaren,Lola,Porsche,Shadow'],[1977,'Lola,Spyder,Frissbee,VDS,March']],
  imsa:[[1971,'Porsche,Chevrolet,BMW,Datsun'],[1982,'Porsche,March,Ford,Mazda,Chevrolet'],[1989,'Nissan,Jaguar,Toyota,Porsche,Mazda'],[1994,'Ferrari,Riley & Scott,Oldsmobile,BMW,Porsche,Mazda']],
  champ:[[1905,'Buick,Stoddard-Dayton,National,Marmon,Lozier'],[1911,'Case,Stutz,Mercedes,Peugeot,Mercer,Duesenberg'],[1919,'Duesenberg,Frontenac,Miller,Ballot,Peugeot'],[1923,'Miller,Duesenberg'],[1935,'Miller,Stevens,Wetteroth,Adams'],[1946,'Kurtis,Wetteroth,Stevens,Bromme'],[1956,'Watson,Kurtis,Kuzma,Lesovsky,Epperly'],[1965,'Lola,Lotus,Brabham,Gerhardt,Eagle'],[1973,'Eagle,McLaren,Coyote,Parnelli'],[1979,'Penske,March,Wildcat,Eagle'],[1984,'March,Lola,Penske'],[1993,'Lola,Reynard,Penske']],irl:[[1996,'Dallara,G-Force,Lola,Reynard']],
  n_btcc:[[1958,'Jaguar,Austin,Ford,Morris,Riley'],[1966,'Ford,Austin,Hillman,Morris'],[1972,'Ford,Chevrolet,Hillman,BMW,Triumph'],[1978,'Ford,Mazda,Rover,Triumph,Mini'],[1984,'Rover,Ford,BMW,Austin,Colt'],[1988,'Ford,BMW,Vauxhall,Toyota,Mercedes-Benz'],[1991,'BMW,Vauxhall,Toyota,Nissan,Mitsubishi'],[1994,'Alfa Romeo,BMW,Ford,Renault,Volvo,Vauxhall,Peugeot,Nissan,Honda,Audi']],
  n_atcc:[[1960,'Jaguar,Holden,Ford,Morris'],[1966,'Ford,Holden,Chevrolet,Mini'],[1973,'Holden,Ford,Mazda,Chevrolet'],[1985,'BMW,Holden,Ford,Nissan,Volvo,Mitsubishi'],[1993,'Holden,Ford']],
  n_drm:[[1972,'Ford,BMW,Porsche,Alfa Romeo'],[1977,'Porsche,BMW,Ford,Toyota'],[1982,'Porsche,Ford,Sauber,URD']],n_dtm:[[1984,'BMW,Rover,Volvo,Ford,Alfa Romeo'],[1987,'BMW,Ford,Mercedes-Benz,Alfa Romeo'],[1990,'Audi,BMW,Mercedes-Benz,Opel'],[1993,'Alfa Romeo,Mercedes-Benz,Opel']],
  n_itst:[[1990,'BMW,Alfa Romeo,Peugeot,Audi,Opel']],n_frst:[[1976,'BMW,Ford,Alfa Romeo'],[1986,'Peugeot,BMW,Audi,Renault,Alfa Romeo'],[1993,'BMW,Peugeot,Opel,Audi,Alfa Romeo']],n_se:[[1959,'Volvo,Saab,Ford,Austin'],[1975,'Volvo,BMW,Opel,Ford'],[1996,'Volvo,BMW,Nissan,Audi,Opel']],
  n_es:[[1966,'SEAT,Mini,Alfa Romeo,Renault'],[1988,'BMW,Ford,SEAT,Alfa Romeo'],[1994,'Alfa Romeo,Audi,BMW,Opel']],n_be:[[1972,'BMW,Ford,Opel,Alfa Romeo']],n_nl:[[1963,'Ford,BMW,Opel,Mini']],n_su_s:[[1955,'Победа,Москвич'],[1963,'Волга,Москвич'],[1971,'ВАЗ,Москвич,Волга'],[1980,'ВАЗ,Москвич']],
  n_su_f:[[1955,'«Звезда»,Харьков,Москвич-Г'],[1961,'Эстония,Москвич-Г'],[1970,'Эстония,МАДИ,Турбо']],n_cs_h:[[1970,'Škoda,Lada,Tatra,BMW,Porsche']],n_jp_f2:[[1973,'March,Chevron,Nova,Martini,Kojima'],[1981,'March,Spirit,Ralt']],n_jp_f3k:[[1987,'March,Lola,Reynard,Ralt']],n_jp_fn:[[1996,'Lola,Reynard,G-Force']],
  n_jtc:[[1985,'BMW,Toyota,Nissan,Mitsubishi,Volvo,Ford'],[1990,'Nissan,BMW,Toyota,Honda'],[1994,'Toyota,Nissan,Honda,BMW,Opel']],n_ar_tc:[[1937,'Ford,Chevrolet'],[1967,'Torino,Ford,Chevrolet,Dodge']],n_br_sc:[[1979,'Chevrolet']],n_za_f:[[1960,'Cooper,Lotus,Brabham,McLaren']],n_za_tc:[[1992,'BMW,Opel,Toyota,Ford,Audi']],
  n_kr:[[1992,'Hyundai,Kia,Daewoo']],n_cn:[[1997,'Volkswagen,Citroen,Subaru']],n_bric:[[1958,'Austin,Ford,Saab,Triumph,Sunbeam'],[1968,'Ford,Saab,Porsche'],[1978,'Ford,Vauxhall,Talbot,Audi'],[1984,'Audi,Peugeot,Austin Rover,Ford'],[1988,'Ford,Vauxhall,BMW,Subaru,Mitsubishi'],[1996,'Ford,Subaru,Renault,Nissan,Seat,Volkswagen']],
  wrc:[[1973,'Alpine-Renault,Fiat,Lancia,Ford,Saab,Datsun,Porsche'],[1979,'Ford,Fiat,Datsun,Mercedes-Benz,Opel,Toyota,Talbot,Lancia'],[1983,'Audi,Lancia,Opel,Peugeot,Toyota,Nissan,Renault'],[1987,'Lancia,Audi,Mazda,Ford,Toyota,Mitsubishi,Subaru'],[1994,'Toyota,Subaru,Ford,Mitsubishi,Skoda,Seat,Peugeot,Citroen']],
  wsc:[[1953,'Ferrari,Jaguar,Lancia,Maserati,Aston Martin,Porsche,Cunningham,Mercedes-Benz,Gordini,Austin-Healey'],[1958,'Ferrari,Porsche,Aston Martin,Maserati,Lister,Lotus'],[1962,'Ferrari,Porsche,Ford,Aston Martin,Jaguar,Alfa Romeo,Shelby,Lotus'],[1966,'Ford,Ferrari,Porsche,Chaparral,Alfa Romeo,Lola,Matra,Alpine-Renault'],[1970,'Porsche,Ferrari,Alfa Romeo,Matra,Lola,Chevrolet'],[1974,'Matra,Alfa Romeo,Porsche,Gulf,Alpine-Renault,BMW,Lola'],[1976,'Porsche,BMW,Alfa Romeo,Ford,Inaltera,Rondeau,Mirage'],[1980,'Porsche,Lancia,BMW,Ferrari,Rondeau,Ford'],[1983,'Porsche,Lancia,Aston Martin,Rondeau,Sauber,Mazda,Lola'],[1987,'Jaguar,Porsche,Sauber,Mercedes-Benz,Nissan,Toyota,Mazda,Spice'],[1991,'Jaguar,Peugeot,Mercedes-Benz,Mazda,Toyota,Porsche,Spice']],
  imc:[[1970,'Porsche,Alpine-Renault,Lancia,Saab,Ford,Datsun,Fiat']],etrc:[[1985,'Mercedes-Benz,MAN,Volvo,Scania,Renault,Tatra,Iveco,Leyland']]};
function serMakes82(id,y){const L=SERMK82[id];if(!L)return [];let r=L[0][1];L.forEach(x=>{if(y>=x[0])r=x[1];});return r.split(',');}
const MKL82={us:'Ford,Chevrolet,Plymouth,Dodge,Pontiac,Oldsmobile,Mercury,Hudson,Buick,Chrysler,Lincoln,Cadillac,Nash,AMC,Rambler,Matador,Merkur,Eagle,Penske,Watson,Kurtis,Kuzma,Miller,Duesenberg,Coyote,Wildcat,Parnelli,Gerhardt,Frissbee,Spyder,VDS,Riley & Scott,Lesovsky,Epperly,Chaparral,Cunningham,Scarab,Shelby,Gulf',
  uk:'Lotus,Cooper,BRM,Brabham,McLaren,Tyrrell,Williams,March,Lola,Vanwall,Connaught,HWM,Surtees,Hesketh,Arrows,Ensign,Shadow,Toleman,Benetton,Jordan,Stewart,Reynard,Shadow,Mirage,Spice,Austin-Healey,Jaguar,Austin,Morris,Mini,Hillman,Rover,Triumph,Riley,Vauxhall,Sunbeam,Talbot,Aston Martin,Lister,Chevron,Ralt,Spirit,Footwork,Leyton House,Onyx,Simtek,Pacific,Austin Rover,Wolf,Hill,Penske',
  de:'Porsche,BMW,Mercedes,Mercedes-Benz,Audi,Opel,Volkswagen,ATS,Zakspeed,MAN,URD,NSU,Mercedes-AMG',it:'Ferrari,Alfa Romeo,Maserati,Lancia,Fiat,Osella,Minardi,Gordini-Osca,OSCA,Tecno,Dallara,Inaltera-IT,Iso-Marlboro,Merzario,Coloni,Scuderia Italia,EuroBrun,Life,Forti,Iveco,De Tomaso',fr:'Inaltera,Rondeau,Renault,Ligier,Matra,Talbot-Lago,Gordini,Peugeot,Citroen,Alpine-Renault,Larrousse,Prost,AGS,Simca-Gordini,Simca,Martini',
  jp:'Toyota,Nissan,Honda,Mazda,Mitsubishi,Subaru,Datsun,Kojima,Nova,Maki,Colt',se:'Volvo,Saab,Scania',ru:'ВАЗ,Lada,Москвич,Волга,Победа,Эстония,МАДИ,Турбо,«Звезда»,Харьков,Москвич-Г',cz:'Škoda,Skoda,Tatra',ch:'Sauber',au:'Holden',es:'SEAT,Seat',br:'Fittipaldi,Copersucar',ar:'Torino',kr:'Hyundai,Kia,Daewoo'};
const MKC82={};for(const c in MKL82)MKL82[c].split(',').forEach(m=>{if(!MKC82[m])MKC82[m]=c;});
function mkClean82(t){let x=String(t||'').replace(/\(.*?\)/g,'').split('/')[0].trim();if(!x)return '';const K=Object.keys(MKC82).filter(m=>{const a=x.toLowerCase(),b=m.toLowerCase();return a.startsWith(b)&&!/[a-zа-я]/.test(a[b.length]||'');}).sort((a,b)=>b.length-a.length)[0];return K||'';}
// пилот по имени в протоколе этапа
let NM82=null;
function byName82(n){if(!n)return null;if(!NM82){NM82=new Map();const nz=x=>String(x||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zа-я ]/g,'').trim();NM82.nz=nz;DRIVERS.forEach(d=>{let l='';try{l=lic81Lat(d);}catch(e){errQuiet(e);}[d.n,l].forEach(x=>{const k=nz(x);if(k&&(!NM82.has(k)||NM82.get(k).sk<d.sk))NM82.set(k,d);});});}
  return NM82.get(NM82.nz(String(n).split(/ [/&] | \+ |,/)[0]))||null;}
function h82(t){let h=2166136261;t=String(t);for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return ((h>>>0)%100003)/100003;}
// участники серии в этом году: [{d — пилот, mk — марка, rk — 1 звезда…4 местный}] — по силе
const SP82=new Map();
function serPeople82(id,y){const k=id+'|'+y;let L=SP82.get(k);if(L)return L;L=[];const seen=new Set(),D=SER81_DEF[id]||{},mks=serMakes82(id,y),mkOk=new Set(mks);let q=0;
  const put=(d,mk,rk)=>{if(!d||seen.has(d.id)||d.from>y||d.to<y||d.tester)return;seen.add(d.id);mk=mkClean82(mk);if(id==='wsc'&&mk&&rk>1&&L.filter(x=>x.mk===mk).length>=7)mk='';/* одной маркой не больше семи машин */if(!mk||mks.length&&!mkOk.has(mk))mk=mks.length?mks[Math.floor(h82(d.id+id)*mks.length)]:mk||'';L.push({d,mk,rk});q++;};
  // победители этапов этого года и соседних — звёзды серии
  const W=new Map();for(let yy=y-2;yy<=y+2;yy++)ser81Rounds(id,yy).forEach(r=>String(r[10]||'').split(' / ').forEach(nm=>{const d=byName82(nm);if(!d)return;const o=W.get(d.id)||{d,n:0,mk:'',near:9};o.n+=yy===y?3:1;if(r[11]&&Math.abs(yy-y)<=o.near){o.mk=r[11];o.near=Math.abs(yy-y);}W.set(d.id,o);}));
  [...W.values()].sort((a,b)=>b.n-a.n).forEach((o,i)=>put(o.d,o.mk,o.n>=6||i<3?1:2));
  const R=rosterIds82(id,y);[...R.entries()].sort((a,b)=>a[1][1]-b[1][1]).forEach(([i,x])=>put(drv82(i),x[0],x[1]));
  // свои гонщики страны серии, которые в эти годы гонялись в этой дисциплине
  const n=serSize82(id,y),disc=serDisc82(id),c=D.reg==='world'||D.reg==='eu'?null:D.reg;
  if(L.length<n){const F=DRIVERS.filter(d=>!seen.has(d.id)&&d.from<=y&&d.to>=y&&!d.tester&&(c?natOk82(d,c):true)&&(()=>{const o=dd82(d);return o&&(o.main===disc||id==='wsc'&&discIn82(d,'endurance',y));})()).sort((a,b)=>id==='wsc'?b.sk-a.sk:h82(a.id+y)-h82(b.id+y));F.slice(0,n-L.length).forEach((d,i)=>{const f=id==='wsc'?f1Team82(d.id,y):'';put(d,mkOk.has(f)?f:'',id==='wsc'&&d.sk>=.85?2:3);});}
  SP82.set(k,L);if(SP82.size>120)SP82.delete(SP82.keys().next().value);return L;}
// составы «Формулы-1»: по два-три пилота на команду, сила — место в кубке года
const F1P82=new Map(),F1MK82={Mercedes:'Mercedes-Benz'};   // марка — под именем игры
function f1People82(y){let L=F1P82.get(y);if(L)return L;L=[];const S=F1S82[y]||{},seen=new Set();(F1L82[y]||[]).forEach(r=>{if(!r[2]||seen.has(r[1]))return;const d=drv82(r[1]);if(!d)return;seen.add(r[1]);const a=S[r[0]],pos=a?a[0]:14;L.push({d,mk:F1MK82[r[0]]||r[0],pos});});
  L.forEach(x=>{x.str=clamp(1.17-.022*(x.pos-1),.8,1.17)+(x.d.sk-.8)*.22;});L.sort((a,b)=>b.str-a.str);F1P82.set(y,L);return L;}
function f1Is82(rc){return !!(rc&&rc.y>=1950&&!rc.match&&!rc.dx&&!rc.ser81&&rc.id!=='indy'&&F1L82[rc.y]&&rdisc82(rc)==='f1'&&(WC_IDS[rc.y]||[]).includes(rc.id));}
const RKS82={1:1.08,2:.98,3:.9,4:.82};
function amName82(rc,i){const c=hostOf82(rc),A=AMATEUR[c]||AMATEUR.us||AMATEUR.fr;return A[0]+' '+A[1+Math.floor(h82(rc.key+i)*(A.length-1))];}
// «Индианаполис 500»: первые 15 года на финише (INDY81_DATA, 81.Т13), дальше — участники чемпионата США этого года; поле — 33 машины (с 1933 года)
const IN82=new Map(),INX82={1952:[['Альберто Аскари','Ferrari']]};   // заметные участники вне первых пятнадцати
function indy82(y){let L=IN82.get(y);if(L)return L;L=[];const seen=new Set();((typeof INDY81_DATA!=='undefined'&&INDY81_DATA[String(y)])||[]).forEach((r,i)=>{const d=byName82(r[0])||{n:r[0],sk:clamp(.86-.014*i,.62,.9)};if(seen.has(r[0]))return;seen.add(r[0]);if(d.id)seen.add(d.id);L.push({d,mk:mkClean82(r[2])||String(r[2]||'').split(/[ /]/)[0],rk:i<5?1:i<10?2:3});});
  (INX82[y]||[]).forEach(r=>{const d=byName82(r[0]);if(d&&!seen.has(d.id)){seen.add(d.id);L.push({d,mk:r[1],rk:3});}});
  if(SER81_DEF.champ)serPeople82('champ',y).forEach(x=>{if(!seen.has(x.d.id)&&!seen.has(x.d.n)&&L.length<33){seen.add(x.d.id);L.push(Object.assign({},x,{rk:Math.max(2,x.rk)}));}});IN82.set(y,L);return L;}
function indyN82(y){return y<1912?40:y<1919?24:y<1933?30:33;}
// классические гонки чемпионата марок и мирового ралли: Ле-Ман, Себринг, Дейтона, «Тарга», «Милле Милья», Нюрбургринг; Сафари — поле своего чемпионата
function FCL82(rc){if(!rc||rc.ser81||rc.match||rc.dx)return '';if(rc.y>=1953&&/^(lemans|sebring|daytona24|targa|mille|nurb1000)$/.test(rc.id))return 'wsc';if(rc.y>=1973&&rc.id==='safari')return 'wrc';return '';}
let LIVE82=0,FRC82=null;
// победы марок в этапах серии в этом году — сила завода в гонках на выносливость (Porsche 1970 года — 9 из 10, а в «Формуле-1» её нет)
const WSW82=new Map();
function wsWins82(id,y){const k=id+'|'+y;let W=WSW82.get(k);if(W)return W;W={_n:0};(SER81_BY[k]||[]).forEach(i=>{const m=String(SER81_R[i][11]||'').trim();if(!m)return;const n=typeof mkClean82==='function'?mkClean82(m):m;W[n]=(W[n]||0)+1;W._n++;});WSW82.set(k,W);return W;}
// завод в этот год класс пропустил (Ferrari — спорткары 1968 года, 43d2-duel80.js) — и частники на его машинах в поле не выходят
// один человек в двух написаниях («Шорти Темплеман» и «Шорти Темплман») — ключ по согласным
function nmKey82(n){return String(n||'').toLowerCase().replace(/ё/g,'е').replace(/[аеиоуыэюяьъ.]/g,'').replace(/(.)\1+/g,'$1');}
function skip82(mk,rc){return RACE_TEAMS.some(t=>t.n===mk&&t.from<=rc.y&&t.to>=rc.y&&(t.skip||[]).some(k=>rc.y>=k.y[0]&&rc.y<=k.y[1]&&(k.t&&k.t.includes(rc.t)||k.ids&&k.ids.includes(rc.id))));}
// команды гонки: по одной записи на машину
function fld82(rc,s,nTeam){if(!rc)return null;let P=null,y=rc.y;if(rc.ser81)P=serPeople82(rc.ser81,y).map(x=>({d:x.d,mk:x.mk,str:(RKS82[x.rk]||.85)+(x.d.sk-.75)*.2-discPen82(x.d,rc)}));else if(f1Is82(rc))P=f1People82(y);else if(FCL82(rc)){const w=FCL82(rc),T0=RACE_TEAMS.filter(t=>t.from<=y&&t.to>=y);
    // сила: завод — три лучшие машины марки; остальные — частники на её машинах; гонщик марки игрока садится к другим уже частником
    const W=wsWins82(w,y),KM=mk=>W[mk]?1.04+.16*Math.sqrt(W[mk]/W._n):T0.some(q=>q.n===mk)?.97:0;P=serPeople82(w,Math.min(y,SER81_DEF[w].y1)).map(x=>({d:x.d,mk:x.mk,rk:x.rk,own:own82(x.mk,s)}));const CN={};
    P.sort((a,b)=>a.rk-b.rk||b.d.sk-a.d.sk).forEach(x=>{const n=CN[x.mk]=(CN[x.mk]||0)+1,k=KM(x.mk),w0=k&&!x.own?k*[1.02,1,.97,.93][Math.min(3,x.rk-1)]:(RKS82[x.own?3:x.rk]||.85)*.97;x.str=w0*(n>5?.92:n>3?.95:1)+(x.d.sk-.8)*.15;});}
  else if(rc.id==='indy'&&y>=1911)P=indy82(y).map(x=>({d:x.d,mk:x.mk,str:(RKS82[x.rk]||.85)+(x.d.sk-.75)*.2}));if(P){const K=new Set();P=P.filter(x=>{if(skip82(x.mk,rc))return false;const k=nmKey82(x.d.n);if(K.has(k))return false;K.add(k);return true;});}if(!P||!P.length)return null;
  const IN=rc.id==='indy'&&!rc.ser81,CL=FCL82(rc),N=rc.ser81?serSize82(rc.ser81,y):IN?indyN82(y):CL?serSize82(CL,y):P.length,mine=new Set(s&&s.drivers||[]),mks=rc.ser81||IN||CL?serMakes82(rc.ser81||CL||'champ',y).filter(m=>!own82(m,s)&&!skip82(m,rc)):[];
  const T=P.filter(x=>!mine.has(x.d.id)&&!(s&&aiOut(s,x.d.id))).map((x,i)=>{let mk=x.mk;if(own82(mk,s)){if(!rc.ser81&&!IN&&!CL)return null;mk=mks.length?mks[i%mks.length]:'Частная машина';}
    return {n:mk||'Частная машина',c:MKC82[mk]||hostOf82(rc),mq:[mk],str:x.str,t82:1,f182:rc.ser81||IN||CL?0:1,d82:x.d,from:y,to:y};}).filter(Boolean);
  if(rc.ser81||IN||CL){const all=mks.length?mks:['Частная машина'];for(let i=0;T.length<N-(nTeam||0)&&i<60;i++){const mk=all[i%all.length];T.push({n:mk,c:MKC82[mk]||hostOf82(rc),mq:[mk],str:.8+.06*h82(rc.key+'s'+i),t82:1,d82:{n:amName82(rc,i),sk:.56+.1*h82(rc.key+'k'+i)},from:y,to:y});}
    // марка живого соперника сильнее на его бюджет
  }
  T.sort((a,b)=>b.str-a.str);if(typeof botTeam==='function'&&s)return T.map(t=>{const b=botTeam(s,t);return b===t?t:Object.assign({},b,{t82:1,f182:t.f182,d82:t.d82});});return T;}
// прибавка победителю по истории: у серий с настоящим полем меньше — сила гонщиков уже своя (иначе один и тот же выигрывал 33 расчёта из 40)
function hwK82(hw){return hw&&hw.t82&&!hw.f182?1.05:1.12;}
function own82(mk,s){if(!mk||!s)return false;if(pkIs({n:mk,mq:[mk]},s))return true;if(RACE_TEAMS.some(t=>t.n===mk&&pkIs(t,s)))return true;for(const c in COMPS)if(COMPS[c].some(cp=>cp.n===mk&&ownComp(cp,s)))return true;return false;}
// победитель по истории: пилот этапа, а не любая машина его марки
function hist82(rc,T){let n='';if(rc.ser81){const r=SER81_R[ser81Idx(rc)];n=r&&String(r[10]||'').split(' / ')[0]||'';}else if(rc.id==='indy')n=((INDY81_DATA[String(rc.y)]||[])[0]||[])[0]||(rc.win?histDrv(rc.win):'');else n=rc.win?histDrv(rc.win):'';if(!n)return null;const d=byName82(n)||drvByName(n);return T.find(t=>t.d82&&(d&&t.d82.id===d.id||t.d82.n===n))||null;}
{const f0=histWinnerTeam;histWinnerTeam=function(rc,teams){try{if(teams&&teams.length&&teams[0].t82)return hist82(rc,teams);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=fieldTeams;fieldTeams=function(rc,s,nTeam){try{const T=fld82(rc,s,nTeam);if(T&&T.length){const N=LIVE82?Math.max(6,15-(nTeam||0)):T.length;if(T.length<=N)return T;
      const hw=hist82(rc,T),stars=T.filter(t=>t.d82.sk>=.88).slice(0,Math.ceil(N*.8)),L=stars.concat(T.filter(t=>!stars.includes(t))).slice(0,Math.ceil(N*.8)),rest=T.filter(t=>!L.includes(t)).sort((a,b)=>h82(a.d82.n+rc.key)-h82(b.d82.n+rc.key));if(hw&&!L.includes(hw))L.push(hw);for(const t of rest){if(L.length>=N)break;if(!L.includes(t))L.push(t);}return L;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=teamDrivers;teamDrivers=function(t,y,used){if(t&&t.t82){const d=t.d82;if(d&&!(d.id&&used&&used.has(d.id)))return [d];return [{n:(AMATEUR[t.c]||AMATEUR.us||AMATEUR.fr)[0]+' '+(AMATEUR[t.c]||AMATEUR.us||AMATEUR.fr)[1+Math.floor(h82(t.n+y)*3)],sk:.62}];}
    const L=f0.apply(this,arguments),rc=FRC82;if(!rc||rc.y!==y||y<1950||rc.match||rc.dx)return L;try{const M=L.filter(d=>discPen82(d,rc)<.05);if(M.length)return M;
      const k=rdisc82(rc);return DRIVERS.filter(d=>d.from<=y&&d.to>=y&&!d.tester&&!(used&&used.has(d.id))&&(()=>{const o=dd82(d);return o&&o.main===k;})()&&!(k!=='f1'&&f1Team82(d.id,y))).sort((a,b)=>b.sk-a.sk).slice(0,12);}catch(e){errQuiet(e);return L;}};}
{const f0=simRace;simRace=function(s,rc){const p=FRC82;FRC82=rc;try{return f0.apply(this,arguments);}finally{FRC82=p;}};}
{const f0=raceField;raceField=function(rc){const p=FRC82;FRC82=rc;try{return f0.apply(this,arguments);}finally{FRC82=p;}};}
// частники сверх поля: у серий и «Формулы-1» они уже в поле; серийная машина частника на Гран-при не выходит (82.5 п. 2)
{const f0=privRule;privRule=function(rc){const r=f0.apply(this,arguments);try{if(rc&&(rc.ser81&&rc.y>=1950||f1Is82(rc)||rc.id==='indy'&&rc.y>=1911||FCL82(rc)))return {n:0,k:'race',my:'none',txt:rc.id==='indy'?`На старте — ${indyN82(rc.y)} машины: участники «Инди» и чемпионата США этого года, многие машины — частных владельцев.`:rc.ser81||FCL82(rc)?`На старте — ${serSize82(rc.ser81||FCL82(rc),rc.y)} ${word82(serSize82(rc.ser81||FCL82(rc),rc.y),'машин')}: участники серии этого года и местные гонщики.`:`На старте — команды «Формулы-1» ${rc.y} года с их пилотами; частник — только на машине, построенной под формулу.`};}catch(e){errQuiet(e);}return r;};}
// облик машин серии — свой класс, а не одноместная «Формула»
const CLSB82={stock:[[1949,'b33'],[1972,'b74'],[1982,'b78']],sedan:[[1950,'b34'],[1964,'b71']],touring:[[1946,'b34'],[1960,'b70'],[1982,'b78'],[1991,'b84']],rally:[[1946,'b34'],[1960,'b70'],[1980,'b72']],gt:[[1948,'b35'],[1966,'b73']]};
const COL82=['#c9302c','#1d3f8f','#f4f4f0','#e0a526','#1b1d22','#2f7d4a','#d9762b','#5b3b8c','#8fb6d9','#7a1f1a'];
{const f0=raceField;raceField=function(rc,s){const L=f0.apply(this,arguments);try{if(rc&&rc.ser81&&rc.y>=1946){const cl=CLSB82[rc.cls81];if(cl){let b=cl[0][1];cl.forEach(x=>{if(rc.y>=x[0])b=x[1];});L.forEach((e,i)=>{if(!e||e.you||e.priv||!e.md)return;e.md=Object.assign({},e.md,{clsb82:b,paint:COL82[i%COL82.length]});e.color=e.md.paint;e.spec=1;});}}
    // живой заезд серии: машины одного класса почти равны — сила марки и гонщика меняет мотор вдвое слабее, чем в расчёте
    if(LIVE82&&rc&&(rc.ser81||rc.id==='indy')&&rc.y>=1946)L.forEach(e=>{if(e&&!e.you&&!e.priv&&e.pw>0)e.pw=Math.pow(e.pw,.45);});}catch(e){errQuiet(e);}return L;};}
// облик класса — только вид: масса, лобовая площадь и сцепление остаются от машины года (с чужим кузовом круг Дарлингтона выходил 27 с вместо 29,7)
{const f0=modelSpec;modelSpec=function(md){if(!md||!md.clsb82)return f0.apply(this,arguments);const a=[...arguments];a[0]=Object.assign({},md,{b:md.clsb82});return f0.apply(this,a);};}
{const f0=startRace;startRace=function(setup){const p=LIVE82;LIVE82=setup&&setup.mode!=='calc'?1:0;try{return f0.apply(this,arguments);}finally{LIVE82=p;}};}

/* ---------- 82.2 п. 2: какую машину пускают ---------- */
function mdLand82(m,s){const n=m&&m.from;if(n){for(const c in COMPS)if(COMPS[c].some(x=>x.n===n||x.fk===n))return c;}return s.country;}
function mdAge82(m,y){return y-(1895+Math.floor((m.launched||0)/12));}
const LNS82={us:'американский',ru:'советский',cz:'чехословацкий',ar:'аргентинский'};
// почему модель не проходит в серию; '' — проходит
function serCarWhy82(m,s,id,y){if(!m||isMoto(m))return 'мотоцикл';const D=SER81_DEF[id];if(!D)return '';const b=byId(BODIES,m.b)||{},seg=segOf(m),land=mdLand82(m,s),cls=D.cls;
  if(cls==='truck'||cls==='open'||cls==='single')return id==='n_su_f'&&s.country!=='ru'?'чемпионат СССР — только советские машины':'';
  if(b.truck||b.jeep)return 'грузовик и вездеход в легковую серию не пускают';
  if(cls==='stock'){if(land!=='us')return 'нужен американский серийный автомобиль';if(!b.closed||(b.seats||4)<4||seg==='sport'||seg==='exo')return 'нужен закрытый серийный седан или купе на 4–6 мест, а не спортивная машина';
    if(mdAge82(m,y)>8)return `модель ${y-mdAge82(m,y)} года устарела: по правилам кузов — не старше трёх лет (в игре — восьми: ежегодных обновлений у моделей нет)`;return '';}
  if(id==='n_su_s'){if(land!=='ru')return 'только советские серийные машины: ВАЗ, «Москвич», «Волга»';return b.closed?'':'нужен закрытый кузов';}
  if(id==='n_ar_tc'||id==='n_br_sc')return seg==='exo'||seg==='sport'||!b.closed?'нужен закрытый серийный автомобиль':'';
  if(cls==='sedan'){if(!b.closed)return 'нужен закрытый кузов';if(y<=1972&&(seg==='exo'||(b.seats||4)<4))return 'до 1973 года — серийные седаны и купе на четыре места (группа 2)';if(mdAge82(m,y)>10)return 'модель старше десяти лет: омологация кончилась';return '';}
  if(cls==='touring'){if(!b.closed||(b.seats||4)<4||seg==='exo'||seg==='sport')return id==='n_cs_h'?'в зачёте — серийные легковые машины':'нужна серийная легковая машина на четыре места, а не спортивное купе';if(mdAge82(m,y)>12)return 'модель старше двенадцати лет: омологация кончилась';return '';}
  if(cls==='gt'){if(seg!=='sport'&&seg!=='exo'&&!(b.closed&&(b.seats||4)<=5&&seg!=='mini'))return 'нужна спортивная машина или купе';if(mdAge82(m,y)>12)return 'модель старше двенадцати лет: омологация кончилась';return '';}
  if(cls==='rally'){if(mdAge82(m,y)>12)return 'модель старше двенадцати лет: омологация кончилась';return '';}
  return '';}
{const f0=ser81CarOk;ser81CarOk=function(m,cls,y){return f0.apply(this,arguments);};}
{const f0=ser81Cars;ser81Cars=function(s,id,y){return f0.apply(this,arguments).filter(m=>{const D=SER81_DEF[id];return !D||D.cls==='open'||D.cls==='single'?!(id==='n_su_f'&&s.country!=='ru'):!serCarWhy82(m,s,id,y);});};}
// обычные гонки с 1950 года: очень старая серийная модель гонку на выносливость и ралли не проходит (омологация)
function oldCar82(m,rc){return rc.y>=1950&&!rc.ser81&&!rc.match&&!rc.dx&&!rc.rec&&!isMoto(m)&&['endurance','rally'].includes(rc.t)&&mdAge82(m,rc.y)>14;}
{const f0=raceCarsFor;raceCarsFor=function(s,rc){const L=f0.apply(this,arguments);if(!rc||!s||s.mode==='racer'||!L.length)return L;try{if(rc.ser81){const D=SER81_DEF[rc.ser81];if(D.cls==='open'||D.cls==='single')return rc.ser81==='n_su_f'&&s.country!=='ru'?[]:L;return L.filter(m=>!serCarWhy82(m,s,rc.ser81,rc.y));}
      let F=false;try{F=formulaRace(rc);}catch(e){errQuiet(e);}if(!F&&rc.y>=1950)return L.filter(m=>!oldCar82(m,rc));}catch(e){errQuiet(e);}return L;};}
// карточка серии: почему записаться не на чем
function serNoCar82(s,id,y){const L=(s.models||[]).filter(m=>m.status==='prod'&&!isMoto(m));if(!L.length)return '';const m=L.slice().sort((a,b)=>raceRank(b,{y,t:'circuit',key:'x'})-raceRank(a,{y,t:'circuit',key:'x'}))[0],w=serCarWhy82(m,s,id,y);return w?`«${m.name}»: ${w}`:'';}
{const f0=ser81Card;ser81Card=function(s){let h=f0.apply(this,arguments);try{if(!s||s.mode==='racer'||!(s.rdept>0))return h;const y=s.m>=8?s.y+1:s.y,out=[];Object.keys(SER81_DEF).forEach(id=>{if(!CHAMPS[id]||!CHAMPS[id].years(y)||!ser81Here(s,id,y)||ser81Cars(s,id,y).length||!ser81Open(s,id,y))return;const D=SER81_DEF[id];if(D.cls==='open'||D.cls==='single'||D.cls==='truck')return;const w=serNoCar82(s,id,y);if(w)out.push(`<b>${esc(serNm82(id,y))}</b> — ${esc(w)}`);});
      if(out.length){const x=`<p class="small muted" style="margin-top:8px">Не на чем ехать: ${out.join('; ')}.</p>`;h=h?h.replace(/<\/section>$/,x+'</section>'):`<section class="card" id="sec-ser81"><h2>Запись в чемпионаты</h2>${x}</section>`;}}catch(e){errQuiet(e);}return h;};}

/* ---------- 82.4: ярлык чемпионата США — по году: AAA до 1955, USAC 1956–1978, CART с 1979; Гран-при «Формулы-1» — не этап чемпионата США ---------- */
function champShort82(id,y){return id==='aaa'||id==='champ'?(y>=1979?'CART':y>=1956?'USAC':'AAA'):CHAMPS[id].short;}
{const C=CHAMPS.aaa;if(C){const h0=C.has,n0=C.name,t0=C.title,r0=C.rules;C.has=rc=>h0(rc)&&!(rc.y>=1950&&rc.id!=='indy'&&(WC_IDS[rc.y]||[]).includes(rc.id))&&!(rc.y>=1950&&(rc.id==='usgp'||/^Гран-при/.test(rc.name||'')));
    C.name=y=>y>=1979?'Чемпионат CART':n0(y);C.title=y=>y>=1979?`Чемпион CART ${y}`:t0(y);
    // один чемпионат США вместо двух: у гонок игры он был «aaa», у этапов 0.81 — «champ», и в «aaa» попадали NASCAR, IMSA, Can-Am и Trans-Am («Чемпионат CART — 69 этапов»).
    // С 1950 года, где этапы сезона есть в данных, чемпионат — «champ» вместе с «Инди» (с 1996-го «Инди» — этап IRL); очки — по дистанции, как у AAA
    const US=y=>y>=1950&&(SER81_BY['champ|'+y]||[]).length>=3,yr0=C.years,h1=C.has,K=CHAMPS.champ,I=CHAMPS.irl;C.years=y=>yr0(y)&&!US(y);C.has=rc=>(!rc.ser81||rc.ser81==='champ')&&h1(rc);
    const irl=rc=>rc.id==='indy'&&rc.y>=1996&&I&&I.years(rc.y);if(K){const k0=K.has;K.has=rc=>k0(rc)||rc.id==='indy'&&US(rc.y)&&!irl(rc);K.w=C.w;K.hd=C.hd;K.name=y=>C.name(y);K.title=y=>C.title(y);}if(I){const i0=I.has;I.has=rc=>i0(rc)||irl(rc);}}}
{const f0=raceChamps;raceChamps=function(rc){const L=f0.apply(this,arguments);return rc&&rc.id==='indy'&&L.length>1&&L.includes('champ')?['champ'].concat(L.filter(x=>x!=='champ')):L;};}
{const v0=champValue;champValue=function(id,rc,place,dnf){if(id==='champ')return dnf?0:v0.call(this,'aaa',rc&&rc.km>0?rc:Object.assign({},rc,{km:240}),place,dnf);return v0.apply(this,arguments);};}
// боксы: в сериях и на «Инди» у каждой машины свой бокс (восемь Eagle одной «марки» — восемь команд; с одним боксом на марку они запирали пит-лейн),
// в гонках на выносливость — по боксу на две машины завода; в «Формуле-1» — как было, на команду
{const f0=plTeam81;plTeam81=function(c){const k=f0.apply(this,arguments);try{const rc=typeof R!=='undefined'&&R&&R.rc;if(!rc||c.you||c.priv||f1Is82(rc)||!(rc.ser81||rc.id==='indy'||FCL82(rc)))return k;
    return rc.ser81==='wsc'||FCL82(rc)==='wsc'?k:k.replace(/#\d+$/,'')+'#'+c.num;}catch(e){errQuiet(e);return k;}};}
