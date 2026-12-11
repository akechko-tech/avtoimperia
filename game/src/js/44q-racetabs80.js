/* ===== 0.80, блок 7 (ТЗ 8.7): «Гонки» — четыре кнопки наверху: «Команда», «Авто», «Мото», «Авиа» =====
   Слово автора: «Наверху сделать то же самое, что в моделях… отдельно гоночный цех или гоночная команда, авто, мото, авиа… И всё, что
   ниже, соответствует этому разделу». Вкладка рисуется как раньше, subApply (30e-sub51.js) прячет чужие карточки.
   • «Команда» — гоночный отдел, пилоты, механики, контракты, общие трофеи.
   • «Авто» — формульная машина, рекорды скорости на суше и суточный, чемпионаты, календарь, анонс.
   • «Мото» — мотогонки года (пока — мотоциклетные классы в общих гонках; свои мотогонки и чемпионаты — 4.17, 8.24), рекорд мотоцикла.
   • «Авиа» — «Небо»: авиамитинги, перелёты, рекорды скорости, высоты и дальности, лётчики.
   Кнопки «Мото» и «Авиа» — когда у фирмы есть такое дело. Пари и советы раздела — над любой кнопкой. */
SUB51.race={def:'car',bar:[['team','👥 Команда'],['car','🏁 Авто'],['moto','🏍 Мото'],['air','✈ Авиа']],
  of:{'sec-team':'team','fc-trophy':'team','sec-moto80':'moto','sec-recm80':'moto','sec-sky80':'air'}};
function raceBar80(s){return SUB51.race.bar.filter(x=>x[0]==='moto'?motoVis(s):x[0]==='air'?(typeof airOn==='function'&&airOn(s)):x[0]==='car'?(lineOn(s,'car')||!motoVis(s)):true);}
{const f0=subSel;subSel=function(s,t){if(t!=='race')return f0.apply(this,arguments);const B=raceBar80(s);let v=s.ui&&s.ui.sub&&s.ui.sub.race;
    return B.some(x=>x[0]===v)?v:(B.find(x=>x[0]==='car')||B.find(x=>x[0]==='moto')||B[0]||['car'])[0];};}
{const f0=subBarHTML;subBarHTML=function(s,t){if(t!=='race')return f0.apply(this,arguments);const sel=subSel(s,t);
    return `<div class="subbar" id="subbar"><div class="chips sub-tabs">${raceBar80(s).map(x=>`<button class="chip ${x[0]===sel?'on':''}" data-act="sub" data-t="race" data-k="${x[0]}">${x[1]}</button>`).join('')}</div></div>`;};}
{const f0=subKeyOf;subKeyOf=function(s,t,el){if(t!=='race')return f0.apply(this,arguments);if(el.id==='subbar'||el.classList.contains('line-switch'))return null;
    if(el.classList.contains('advisor')||el.classList.contains('chal'))return null;   // советы и принятый вызов — над любой кнопкой
    return SUB51.race.of[el.id]||'car';};}
// рекорды — у каждого вида свои: на суше и суточный — «Авто», мотоцикла — «Мото»
function recCard80(s,keys,id,title){if(!s||s.mode==='racer'||s.y<1898)return '';const L=keys.filter(k=>REC_CLS[k]&&s.y>=REC_CLS[k].y0).map(k=>{const c=recCur(s,k);return `${REC_CLS[k].ic} ${esc(REC_CLS[k].n)}: ${fmtN(Math.round(c.v))} ${esc(REC_CLS[k].un)}${c.mine?' — <b class="good">ваш</b>':''}`;});
  if(!L.length)return '';return `<section class="card" id="${id}"><div class="row"><div><h2>${title}</h2><p class="small muted">${L.join('<br>')}</p></div><button class="btn sm" data-act="recOpen">Открыть</button></div></section>`;}
{const f0=recCardHTML;recCardHTML=function(s){try{if(subOn(s))return recCard80(s,['lsr','h24'],'sec-recs','Мировые рекорды')+recCard80(s,['mlsr'],'sec-recm80','Рекорд мотоцикла');}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// «Мото»: гонки года, куда можно записать мотоцикл
function motoRaceCard80(s){if(!motoVis(s)||s.mode==='racer')return '';const y=s.y,L=RACES.filter(r=>r.y===y&&raceMoto(r));
  const rows=L.map(rc=>{try{return raceItem(rc,s);}catch(e){errQuiet(e);return '';}}).join('');
  return `<section class="card" id="sec-moto80"><h2>🏍 Мотогонки ${y} года</h2>${rows||`<p class="small muted" style="margin-top:6px">В ${y} году гонок с мотоциклетным зачётом нет.</p>`}
    <p class="small muted" style="margin-top:6px">Мотоцикл в заявке едет в своём классе. Свои мотогонки — Турист Трофи на острове Мэн, этапы чемпионата мира с 1949 года, большие национальные гонки — со своими датами и классами года.</p></section>`;}
{const f0=vRace;vRace=function(){const h=f0.apply(this,arguments);try{return h+motoRaceCard80(G);}catch(e){errQuiet(e);return h;}};}
{const f0=airSkyCard;airSkyCard=function(s){const h=f0.apply(this,arguments);return h?`<div id="sec-sky80">${h}</div>`:h;};}
