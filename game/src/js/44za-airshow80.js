/* 0.80, блок 8 (ТЗ 8.14): авиасалоны — см. шапку 18z-shows80.js. */
// ---- авиасалоны
const AIRSHOW_N80={'air-paris':'Парижский авиасалон','air-farnborough':'Авиасалон Фарнборо','air-ila':'ILA — авиасалон в Берлине','air-olympia':'Авиавыставка «Олимпия», Лондон',
  'air-maks':'МАКС, Жуковский','air-sbac':'Выставка SBAC','air-ny':'Авиавыставка в Нью-Йорке'};
function airshowName80(a){return (AIRSHOW_N80[a.h]||a.n)+' '+a.y;}
function airshowsYear80(y){return typeof AIRSHOWS80==='undefined'?[]:AIRSHOWS80.filter(a=>a.y===y);}
function airshowCost80(s,a){return Math.round(1500*tabAt(CPI,a.y)/100*(1+Math.max(0,a.y-1909)*0.08)*clamp(Math.pow(((s.air&&s.air.models||[]).length||1),0.5),1,3)/50)*50;}
function airshowGo80(s,k){const a=AIRSHOWS80.find(x=>x.k===k);if(!a||!s.air)return false;s.airsh80=s.airsh80||{};if(s.airsh80[k])return false;const c=airshowCost80(s,a);if(noPay(s,c))return false;s.cash-=c;
  const best=(s.air.models||[]).filter(m=>m.status==='prod'||m.status==='dev').length;const gain=Math.round((1.5+best*0.6)*10)/10;s.air.fame=(s.air.fame||0)+gain;s.airsh80[k]={c,gain,y:a.y};
  pushEvent({kicker:'Авиасалон',own:1,title:airshowName80(a),deck:`Стенд «${s.company}» и показ в воздухе`,text:`${(a.f||[]).slice(0,2).join(' ')}${a.deb&&a.deb.length?` На стендах: ${a.deb.slice(0,3).map(x=>x[0]).join(', ')}.`:''} Ваши аэропланы — на стенде и в воздухе: слава авиацеха растёт, заказчики присматриваются.`});
  addLog(`${airshowName80(a)}: стенд и показ в воздухе — ${money(c)}; слава авиацеха +${gain}.`,'good');return true;}
function airshowCard80(s){if(!s||!s.air||!(typeof airOn==='function'&&airOn(s)))return '';const L=airshowsYear80(s.y).concat(airshowsYear80(s.y+1)).slice(0,5);if(!L.length)return '';const now=mi(s);
  return `<section class="card" id="sec-airsh80"><h2>Авиасалоны</h2>${L.map(a=>{const t=(a.y-1895)*12+a.m,done=s.airsh80&&s.airsh80[a.k],can=!done&&t>=now&&t-now<=3;
    return `<div class="race-item"><div class="row"><div><span class="mo">${a.d?esc(a.d.split('-').reverse().join('.')):MONTHS[a.m]+' '+a.y}${a.city?' · '+esc(a.city):''}</span><h3 style="margin-top:2px">${esc(airshowName80(a))}</h3>${a.f&&a.f.length?`<p class="small muted">${esc(a.f[0])}</p>`:''}${done?`<p class="small good">Были: слава +${done.gain}</p>`:''}</div>${can?`<button class="btn sm primary" data-act="airsh80" data-k="${esc(a.k)}">Стенд · ${money(airshowCost80(s,a))}</button>`:''}</div></div>`;}).join('')}</section>`;}
SUB51.race.of['sec-airsh80']='air';
{const f0=airSkyCard;airSkyCard=function(s){const h=f0.apply(this,arguments);try{return h+airshowCard80(s);}catch(e){errQuiet(e);return h;}};}
// 8.14: снимок своего года у выставки — файл Commons из паспорта (с автором и лицензией в паспорте); загрузчик фото берёт его как точный файл
(function(){if(typeof SHOWS==='undefined'||typeof PHOTO_FILE==='undefined')return;SHOWS.forEach(sh=>{if(!sh.img80||!sh.img80.f)return;const k='show80:'+sh.id;PHOTO_FILE[k]=sh.img80.f;sh.img=k;});})();
