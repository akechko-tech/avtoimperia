/* ===== 0.80, блок 7 (решение автора 45, развилка 4): игроку приходят только гонки, которые ему по технике и по месту =====
   • По месту: своя страна, свой регион (Европа, Америка, Азия и Океания, Африка) или рынок присутствия (дилеры, ввоз, лицензия, свой
     завод, продажи — mkHere80); гонки серий, на которые игрок решил ехать в этом сезоне, — все этапы, где бы они ни шли.
   • По технике: у фирмы без автомобилей (только мотоциклы) автомобильных гонок нет — у неё «Мото».
   • Перед сезоном — решение по каждой серии этого года (чемпионаты), с ценой: взносы этапов и перевозки (оценка — взнос гонки ×
     число этапов вне региона ×1,5). По умолчанию — серии, у которых больше половины этапов в регионе игрока.
   • Остальные гонки мира — в газете (как и раньше — мировые итоги в хронике). */
const REG80={eu:['fr','de','it','uk','gb','be','nl','ch','at','es','mc','se','cz','cs','ru','su','pt','ie','dk','no','fi','pl','hu','yu','gr','dd','sm','ma','ly'],
  am:['us','ar','br','mx','ca','ve'],as:['jp','cn','in','kr','my','id','au','nz','th'],af:['za','ke','ci','eg']};
function regOf80(c){for(const k in REG80)if(REG80[k].includes(c))return k;return 'eu';}
function serOf80(rc){try{const L=typeof raceChamps==='function'?raceChamps(rc):[];return L.length?L[0]:null;}catch(e){errQuiet(e);return null;}}
function serJoined80(s,y,id){const S=s.ser80&&s.ser80[y];if(S&&S[id]!==undefined)return !!S[id];return serDefault80(s,y,id);}
function serDefault80(s,y,id){const L=RACES.filter(r=>r.y===y&&serOf80(r)===id);if(!L.length)return false;const reg=regOf80(s.country);return L.filter(r=>regOf80(r.host||r.c)===reg).length*2>L.length;}
function raceShown80(rc,s){try{if(!s||s.mode==='racer'||rc.match||rc.dx)return true;
    if(!lineOn(s,'car')&&s.models.every(m=>m.status!=='prod'||isMoto(m))&&!raceMoto(rc))return false;
    const h=rc.host||rc.c;if(h===s.country||rc.c==='intl'&&regOf80(h)===regOf80(s.country))return true;
    if(regOf80(h)===regOf80(s.country))return true;if(typeof mkHere80==='function'&&mkHere80(s,h))return true;
    const id=serOf80(rc);if(id&&serJoined80(s,rc.y,id))return true;
    return !!(s.raceDone&&s.raceDone[rc.key]!==undefined);}catch(e){errQuiet(e);return true;}}
{const f0=raceEligible;raceEligible=function(r,s){return f0.apply(this,arguments)&&raceShown80(r,s);};}
function serCost80(s,y,id){const L=RACES.filter(r=>r.y===y&&serOf80(r)===id),reg=regOf80(s.country);let c=0;L.forEach(r=>{try{c+=entryFee80(s,r)*(regOf80(r.host||r.c)===reg?1:1.5);}catch(e){errQuiet(e);}});return Math.round(c/100)*100;}
function entryFee80(s,rc){return Math.round((typeof racePrize==='function'?racePrize(rc):1000)*0.08/10)*10;}
function serCard80(s){if(!s||s.mode==='racer')return '';const y=s.m>=10?s.y+1:s.y,ids=[...new Set(RACES.filter(r=>r.y===y).map(serOf80).filter(Boolean))];if(!ids.length)return '';
  return `<section class="card" id="sec-ser80"><h2>Серии сезона ${y}</h2><p class="small muted" style="margin-top:4px">Гонки своей страны, региона и рынков приходят сами. Серии с этапами по всему миру — по вашему решению: тогда приходят все этапы.</p>
    ${ids.map(id=>{const on=serJoined80(s,y,id),n=RACES.filter(r=>r.y===y&&serOf80(r)===id).length,nm=CHAMPS[id]?CHAMPS[id].name(y):id;
      return `<div class="row" style="margin-top:6px"><div><b>${esc(nm)}</b><p class="small muted">${n} ${plural(n,'этап','этапа','этапов')} · взносы и перевозки ≈ ${money(serCost80(s,y,id))}</p></div><div class="chips"><button class="chip ${on?'on':''}" data-act="ser80" data-k="${esc(id)}" data-y="${y}" data-v="1">Едем</button><button class="chip ${on?'':'on'}" data-act="ser80" data-k="${esc(id)}" data-y="${y}" data-v="0">Нет</button></div></div>`;}).join('')}</section>`;}
SUB51.race.of['sec-ser80']='car';
{const f0=vRace;vRace=function(){const h=f0.apply(this,arguments);try{return h+serCard80(G);}catch(e){errQuiet(e);return h;}};}
