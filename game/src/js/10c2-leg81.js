/* ===== 0.81 (ТЗ 81.7; 8.48 п. 9): легенды марки — без дублей, две на эпоху, «в разработке» видно со старта, прогноз до нажатия =====
   Слово автора 13 декабря («Вольво», 1927): «две легенды с одинаковым названием… Я хочу сразу, как стал „Вольво“, видеть, что у меня
   в разработке и что появится в будущем… давай две на эпоху — до 1930-х две, с 1930-х по 1960-е две, с 1960-х по 2000 год ещё две».
   1. Без дублей: легенда из исследования моделей героя (h80_…, 8.39 п. 4), которая повторяет основную легенду марки (тот же год ±1
      и общее слово названия, кроме имени марки), — не показывается; класс и бонус — у основной. Слито 11 пар (список — в журнале 0.81).
   2. Лимит: две легенды на эпоху (до 1930, 1930–1959, 1960–2000) по году, когда начата разработка; всего не больше шести;
      неиспользованное место эпохи не переносится. Стартовая модель-легенда места не занимает (на проверку автору).
   3. «Готовится к выпуску»: машины, которые по истории марки выйдут сами (HERO_START.next — «LV Serie 1» в феврале 1928 года),
      видны в «Моделях» с первого месяца, с датой; их можно ускорить на три месяца (за деньги), отложить на полгода или отменить.
      За месяц до выхода — строка в журнале.
   4. Две модели одного класса, и одна продаётся втрое хуже, — совет снять её.
   5. Лист легенды — с прогнозом до нажатия (8.48 п. 9): цена (в плане — цена государства), себестоимость при выпуске, спрос
      в месяц, маржа и когда окупится разработка — те же расчёты, что в карточке модели. */
const LEG81_GEN=new Set(['модель','model','type','тип','серия','series','serie','the','de','la','мотоцикл','см3','cc']);
function leg81Tok(n,brand){return String(n||'').toLowerCase().replace(/[«»„“"'()\[\]]/g,' ').split(/[^a-zа-яёöüäåéèçß0-9]+/i).filter(w=>w&&!brand.has(w)&&!LEG81_GEN.has(w)&&(/\d/.test(w)||w.length>=4));}
const LEG81_CACHE=new WeakMap();
function leg81Dedupe(L){if(!Array.isArray(L)||L.length<2)return L;const c=LEG81_CACHE.get(L);if(c&&c.n===L.length)return c.v;
  const freq={};L.forEach(x=>new Set(String(x.name||'').toLowerCase().split(/[^a-zа-яёöüäåéèçß0-9]+/i)).forEach(w=>{if(w)freq[w]=(freq[w]||0)+1;}));
  const brand=new Set(Object.keys(freq).filter(w=>freq[w]>=3&&!/\d/.test(w)));const base=L.filter(x=>!/^h80_/.test(x.id||''));
  const v=L.filter(x=>{if(!/^h80_/.test(x.id||''))return true;const t=leg81Tok(x.name,brand);return !base.some(b=>Math.abs((b.y||0)-(x.y||0))<=1&&leg81Tok(b.name,brand).some(w=>t.includes(w)));});
  LEG81_CACHE.set(L,{n:L.length,v});return v;}
{const f0=legendsOf;legendsOf=function(s){return leg81Dedupe(f0.apply(this,arguments));};}
// ---- две легенды на эпоху, всего шесть ----
const LEG81_ERAS=[[1895,1929],[1930,1959],[1960,2000]],LEG81_PER=2,LEG81_ALL=6;
function leg81Era(y){return y<1930?0:y<1960?1:2;}
function leg81Used(s,era){const L=s.legends||{};return Object.keys(L).filter(id=>L[id]&&!L[id].start&&(era==null||leg81Era(L[id].y||s.y)===era)).length;}
legendState=function(s,L){if((s.legends||{})[L.id])return 'done';if(leg81Used(s)>=LEG81_ALL||leg81Used(s,leg81Era(s.y))>=LEG81_PER)return 'limit';return legendMissing(s,L).length?'locked':'open';};
function leg81Label(s){const e=leg81Era(s.y),E=LEG81_ERAS[e];return `легенды эпохи ${E[0]===1895?'до 1930':E[0]+'–'+(E[1]===2000?'2000':E[1])}: выбрано ${leg81Used(s,e)} из ${LEG81_PER} · всего ${leg81Used(s)} из ${LEG81_ALL}`;}
{const f0=legendCardHTML;legendCardHTML=function(s){let h=f0.apply(this,arguments);try{if(h)h=h.replace(/(<h2>★ Легенды марки<\/h2><span class="label">)[^<]*(<\/span>)/,(m,a,b)=>a+leg81Label(s)+b);}catch(e){errQuiet(e);}return h;};}
// ---- «Готовится к выпуску»: машины истории марки, которые выйдут сами ----
function hn81Due(s,k,N){const sh=(s.hn81&&s.hn81[k])||0;return N.y*12+N.m+sh;}
function hn81List(s){const HS=typeof START1895!=='undefined'&&!START1895&&HERO_START[s.pioneer];if(!HS||!HS.next||s.over)return [];return HS.next.map((N,k)=>({N,k,t:hn81Due(s,k,N)})).filter(o=>!(s.heroNext&&s.heroNext[o.k]));}
function hn81Cost(s,N){try{return Math.round(devCost(autoDesign(N.kind,s),s)*0.3/100)*100;}catch(e){errQuiet(e);return 0;}}
function hn81CardHTML(s){const L=hn81List(s);if(!L.length)return '';const now=mi(s);
  const rows=L.map(o=>{const c=hn81Cost(s,o.N),left=o.t-now,yy=Math.floor(o.t/12),mm=o.t%12;return `<div class="kit-row kit81"><h3>«${esc(o.N.name)}» <span class="small muted">· ${esc(KIND_NAME[o.N.kind]||o.N.kind)}</span></h3><p class="small">Выйдет сам в ${MONTHS_N[mm]} ${yy} года${left>0?` — через ${left} ${plural(left,'месяц','месяца','месяцев')}`:''}: чертежи готовы, как было в истории марки.</p>
    <div class="kit-act" style="gap:6px;flex-wrap:wrap">${left>3?`<button class="btn sm" data-act="hn81" data-k="${o.k}" data-v="fast" ${noPay(s,c)?'disabled':''} ${crAttr(s,c)}>Ускорить на 3 мес. · ${money(c)}</button>`:''}<button class="btn sm" data-act="hn81" data-k="${o.k}" data-v="late">Отложить на полгода</button><button class="btn sm" data-act="hn81" data-k="${o.k}" data-v="drop">Отменить</button></div></div>`;}).join('');
  return `<section class="card" id="fc-hn81"><div class="row"><h2>Готовится к выпуску</h2><span class="pill muted">${L.length}</span></div>${rows}</section>`;}
function hn81Do(s,k,v){const HS=HERO_START[s.pioneer],N=HS&&HS.next&&HS.next[k];if(!N)return false;s.hn81=s.hn81||{};
  if(v==='drop'){s.heroNext=s.heroNext||{};s.heroNext[k]=-1;addLog(`«${N.name}» снята с подготовки.`);return true;}
  if(v==='late'){s.hn81[k]=(s.hn81[k]||0)+6;addLog(`«${N.name}» отложена на полгода.`);return true;}
  if(v==='fast'){const c=hn81Cost(s,N);if(noPay(s,c)||hn81Due(s,k,N)-mi(s)<=3)return false;s.cash-=c;s.hn81[k]=(s.hn81[k]||0)-3;addLog(`«${N.name}»: подготовку ускорили на три месяца за ${money(c)}.`);return true;}return false;}
