/* 0.80 (ТЗ 8.49, п. 8; 8.51, п. 9): род и падеж — по слову перед именем фирмы, а не по имени.
   Было: «Ferrari бросает вызов «Первый автозавод»», «„Первый автозавод“ испугалась». */
const CO_FORMS={m:{nom:'завод',gen:'завода',dat:'заводу',acc:'завод',ins:'заводом',pre:'заводе'},f:{nom:'фирма',gen:'фирмы',dat:'фирме',acc:'фирму',ins:'фирмой',pre:'фирме'}};
function coGender(s){const n=String((s&&s.company)||'');return /завод|комбинат|трест/i.test(n)||(s&&(s.soviet||s.plan80))?'m':'f';}
// «заводу «Первый автозавод»», «фирме «Хонда»»
function coName(s,cs){return CO_FORMS[coGender(s)][cs||'nom']+' «'+((s&&s.company)||'')+'»';}
// окончание глагола прошедшего времени: испугал(ся/ась)
function coPast(s,m,f){return coGender(s)==='m'?m:f;}
// «N машин» с правильным окончанием
// 0.82 (82.17 п. 2): от 10 000 число пишется «153 тыс.» — после «тыс.» и «млн» всегда родительный множественного: «153 тыс. мотоциклов», а не «мотоцикла»
function pluralT(n,a,b,c){return Math.abs(Math.round(n))>=1e4?c:plural(n,a,b,c);}
function carsWord(n,mo){return mo?pluralT(n,'мотоцикл','мотоцикла','мотоциклов'):pluralT(n,'машина','машины','машин');}
// глава марки жив и на посту в этом году? (PIONEERS: yrs 'рожд–смерть')
function heroAlive(P,y){if(!P||!P.yrs)return true;const m=/(\d{4})\s*[–-]\s*(\d{4})?/.exec(P.yrs);if(!m)return true;const b=+m[1],d=m[2]?+m[2]:null;return y>=b+18&&(d==null||y<=d)&&y-b<=82;}
/* 0.82 (82.17 п. 10): согласование в газете о гонке и на карточке приза */
// кто вручает — много людей? «устроители гонки», «Жорж Дюран и Шарль Фару», «редакции …»
function byMany82(by){const t=String(by||'');return /^(устроители|организаторы|редакции|хозяева|жители)/i.test(t)||/^[А-ЯЁ][а-яё-]+(?: де| д[иа]| фон)*(?: [а-яё]+){0,2} [А-ЯЁ][^,]* и [А-ЯЁ][а-яё]/.test(t);}
function byVerb82(by,one,many){return byMany82(by)?many:one;}   // byVerb82(a.by,'вручает','вручают')
// что играет оркестр — винительный падеж: «играет „Марсельезу“», «играет увертюру …»
function musAcc82(n){return String(n||'').replace(/^«Марсельеза»/,'«Марсельезу»').replace(/^увертюра/,'увертюру').replace(/^песня/,'песню').replace(/^мелодия/,'мелодию');}
// кто был за рулём: хозяин — только если он сам и записан пилотом (drvId «me»); «Еду сам» на машине нанятого — это заезд за него, имя — его (82.37 п. 3, 82.17 п. 9)
function wheelMe82(r){return !!(r&&r.player&&(r.drvId==='me'||(!r.drvId&&r.drv==='Вы')));}
function wheel82(s,r,none){return wheelMe82(r)?(meHead82(s)+' лично'):((r&&r.drv)||none||'Пилот компании');}
// имя хозяина в этом году: преемник, если он уже во главе (82.37 п. 1: в 1965 году это не Генри Форд-старший)
function wheelSub82(r){return wheelMe82(r)?meHead82(G):((r&&r.drv)||'пилот');}   // в кубке и торжестве — имя, а не «вы за рулём» (82.37 п. 3)
function meHead82(s){try{if(s&&!s.racer&&typeof headNow82==='function'){const h=headNow82(s);if(!h.f&&h.n)return h.n;}   // глава года — 43b2a-head82.js («календарь и серии»)
  if(s&&!s.racer&&s.succ80&&s.succ80.name)return s.succ80.name;}catch(e){errQuiet(e);}const P=PIONEERS[s.pioneer];return P&&P.name==='Свой персонаж'?`Хозяин «${s.company}»`:(P&&P.name)||s.company;}
// имя в кавычках: свои кавычки внутри — „лапки“ («ВАЗ-2101 „Жигули“»)
function qName82(n){return '«'+String(n||'').replace(/«/g,'„').replace(/»/g,'“')+'»';}
