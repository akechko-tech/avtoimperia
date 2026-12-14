/* ================= 0.81 · трассы, 81.Т19: ПРИГЛАШЕНИЯ — ТОЛЬКО ТУДА, ГДЕ ИГРОК МОЖЕТ РАЗУМНО УЧАСТВОВАТЬ =================
   Слово автора (13 декабря): «Игрок получает доступ и приглашение к тем гонкам, в которых он может разумно участвовать.
   Нет машины класса, нет присутствия зарубежных — приглашений не должно быть».
   Было (0.80, решение 45, 44z-racefilter80.js): гонки своей страны, ВСЕГО своего региона и рынков присутствия; машина не проверялась.
   Стало:
   • в списке «Гонок» (для планирования) — гонки своей страны, стран присутствия (дилеры, ввоз, лицензия, завод, продажи — mkHere80)
     и этапы серий, на которые фирма записалась; «весь регион» — снято;
   • приглашение (запись, совет, вызовы, цели, «Гонки сезона») — только если вдобавок есть выпускаемая машина, которую пускают
     правила этой гонки и года (формула, класс, мотоцикл — raceCarsFor); нет — в карточке гонки написано почему. */
function racePresent81(rc,s){const h=rc.host||rc.c;if(!h)return true;if(h===s.country)return true;
  if(h==='intl'||!COUNTRIES[h])return regOf80(h)===regOf80(s.country);   // Монако и гонки без страны — по региону, как раньше
  try{return typeof mkHere80==='function'&&mkHere80(s,h);}catch(e){errQuiet(e);return false;}}
function raceCarOk81(rc,s){if(!s||s.mode==='racer'||rc.match||rc.dx)return true;try{return raceCarsFor(s,rc).length>0;}catch(e){errQuiet(e);return true;}}
{const f0=raceShown80;raceShown80=function(rc,s){try{if(!s||s.mode==='racer'||rc.match||rc.dx)return true;
    if(!lineOn(s,'car')&&s.models.every(m=>m.status!=='prod'||isMoto(m))&&!raceMoto(rc))return false;
    if(racePresent81(rc,s))return true;
    const id=serOf80(rc);if(id&&serJoined80(s,rc.y,id))return true;
    return !!(s.raceDone&&s.raceDone[rc.key]!==undefined);}catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
// серии по умолчанию — не «больше половины этапов в регионе», а этапы в стране присутствия
{const f0=serDefault80;serDefault80=function(s,y,id){try{const L=RACES.filter(r=>r.y===y&&serOf80(r)===id);if(!L.length)return false;
    return L.filter(r=>racePresent81(r,s)).length*2>L.length;}catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
{const f0=raceEligible;raceEligible=function(r,s){return f0.apply(this,arguments)&&raceCarOk81(r,s);};}
// карточка гонки: почему нет приглашения
{const f0=raceStatus;raceStatus=function(rc,s){let S;try{S=f0.apply(this,arguments);}catch(e){S=['Нужны дилеры','muted',false];}   // прежняя строка падала на гонке без страны (intl), когда приглашения нет
  try{
    if(S&&/^Нужны дилеры/.test(S[0])){const h=rc.host||rc.c;
      if(!racePresent81(rc,s)||!raceShown80(rc,s))return [`Нет присутствия: ${COUNTRIES[h]?COUNTRIES[h].name:h}`,'muted',false];
      if(!raceCarOk81(rc,s))return [raceMoto(rc)?'Нет мотоцикла класса':'Нет машины по правилам гонки','muted',false];}}catch(e){errQuiet(e);}return S;};}
