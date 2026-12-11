/* 0.80 (ТЗ 8.49, п. 8; 8.51, п. 9): род и падеж — по слову перед именем фирмы, а не по имени.
   Было: «Ferrari бросает вызов «Первый автозавод»», «„Первый автозавод“ испугалась». */
const CO_FORMS={m:{nom:'завод',gen:'завода',dat:'заводу',acc:'завод',ins:'заводом',pre:'заводе'},f:{nom:'фирма',gen:'фирмы',dat:'фирме',acc:'фирму',ins:'фирмой',pre:'фирме'}};
function coGender(s){const n=String((s&&s.company)||'');return /завод|комбинат|трест/i.test(n)||(s&&(s.soviet||s.plan80))?'m':'f';}
// «заводу «Первый автозавод»», «фирме «Хонда»»
function coName(s,cs){return CO_FORMS[coGender(s)][cs||'nom']+' «'+((s&&s.company)||'')+'»';}
// окончание глагола прошедшего времени: испугал(ся/ась)
function coPast(s,m,f){return coGender(s)==='m'?m:f;}
// «N машин» с правильным окончанием
function carsWord(n,mo){return mo?plural(n,'мотоцикл','мотоцикла','мотоциклов'):plural(n,'машина','машины','машин');}
// глава марки жив и на посту в этом году? (PIONEERS: yrs 'рожд–смерть')
function heroAlive(P,y){if(!P||!P.yrs)return true;const m=/(\d{4})\s*[–-]\s*(\d{4})?/.exec(P.yrs);if(!m)return true;const b=+m[1],d=m[2]?+m[2]:null;return y>=b+18&&(d==null||y<=d)&&y-b<=82;}
