/* ===== 0.81 · экономика (ТЗ 81.44): ЗАКАЗЫ ВЫСТАВКИ — ОДНО ЧИСЛО В ГАЗЕТЕ, РАМКЕ, «ДЕЛАХ» И «ЗАКАЗАХ» =====
   Слово автора («Ламборгини», апрель 1966): «Какая-то путаница в количестве заказов: в статье написали одно, чуть ниже другое,
   а в настоящих заказах гораздо меньше». Было: showRun (18-shows.js) писал в газету «Подписано 187 твёрдых заказов… После наград —
   ещё 65», в рамке — 252, а потом обёртка М4 (18z-shows80.js: не больше половины выпуска модели за пять месяцев) урезала заказ до 93
   молча; да ещё «твёрдый» заказ надо было принимать кнопкой. Теперь предел М4 ставится до того, как текст уходит в газету и журнал:
   «Хотели купить 252, завод успеет сдать 93 за 5 месяцев — подписали 93 твёрдых заказа…»; число в рамке — подписанное; заказ
   выставки подписан сразу (без «Принять»). */
let SHOW81=null;
function showCap81(md){return Math.max(2,Math.round(((md&&(md.vol||md.fc))||4)*0.5*5));}
// урезать заказ выставки до предела и вернуть замену для текста
function showFix81(s){const Q=SHOW81;if(!Q)return null;if(Q.fx)return Q.fx;const O=(s.orders||[]).find(o=>o.id==='show-'+Q.sh.id);if(!O)return null;const md=s.models.find(m=>m.id===O.md),cap=showCap81(md),W=O.n;
  O.ok80=1;O.firm81=1;if(W<=cap){Q.fx={W,M:W,md};return Q.fx;}const cut=W-cap;O.n=cap;O.left=Math.max(0,O.left-cut);O.want81=W;Q.fx={W,M:cap,md};return Q.fx;}
function showText81(t,F){if(!F||F.W===F.M||typeof t!=='string')return t;const N='[\\d\\s\\u00a0\\u202f]+';
  t=t.replace(new RegExp('Подписано '+N+'твёрд[^«]*«([^»]+)» по ([^—]+)— поставка за 5 месяцев сверх плана\\.'),(m0,nm,pr)=>`Хотели купить ${fmtN(F.W)}, завод успеет сдать ${fmtN(F.M)} за 5 месяцев — подписано ${fmtN(F.M)} ${pluralT(F.M,'твёрдый заказ','твёрдых заказа','твёрдых заказов')} на «${nm}» по ${pr.trim()} — поставка сверх плана; остальным — очередь: интерес к марке держится полгода.`);
  t=t.replace(new RegExp(' ?После наград — ещё '+N+'заказ\\S*\\.'),' После наград желающих стало ещё больше.');
  return t;}
{const f0=pushEvent;pushEvent=function(ev){try{if(SHOW81&&ev&&ev.kicker==='Выставка'&&typeof ev.text==='string'){const F=showFix81(G);if(F&&F.W!==F.M){ev.text=showText81(ev.text,F);
      if(ev.deck)ev.deck=ev.deck.replace(new RegExp(fmtN(F.W).replace(/[^\d]/g,'[^\\d]?')+' '+pluralT(F.W,'заказ','заказа','заказов')),fmtN(F.M)+' '+pluralT(F.M,'заказ','заказа','заказов'));}}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=addLog;addLog=function(t){try{if(SHOW81&&typeof t==='string'&&SHOW81.fx&&t.indexOf(showName(SHOW81.sh)+':')===0){arguments[0]=showText81(t,SHOW81.fx);}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=showRun;showRun=function(s,sh,e){SHOW81={sh};try{const r=f0.apply(this,arguments);try{const F=showFix81(s);if(F&&e&&e.res)e.res.orders=F.M;}catch(x){errQuiet(x);}return r;}finally{SHOW81=null;}};}
