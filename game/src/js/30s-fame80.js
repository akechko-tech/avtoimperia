/* ================= 0.80, блок 6 (ТЗ 8.9, 8.45): ИМЯ ИГРОКА, ДВА МЕСТА В КОНЦЕ ПАРТИИ, ВЫЗОВЫ И ПУТЬ К ПОБЕДЕ =================
   • «Ваше имя» — поле в окне новой игры (помнится на телефоне: avt-player80); имя — в «Зале славы» и в итогах партии.
   • Конец партии — два места, как в «Цивилизации»: среди марок истории по итоговому счёту (было) и среди всех ваших партий на этом телефоне.
   • «Где вы сейчас»: наверху — две категории, где вы ближе всего к превосходству; в их строках — чего не хватает и совет с кнопкой.
   • Новый вызов — дело в тот же месяц: кого, на что, ставка, что можно выиграть, кнопка «Бросить вызов». */
function pnameGet80(){try{return localStorage.getItem('avt-player80')||'';}catch(e){return '';}}
function pnameHTML80(){return (typeof tutAskHTML80==='function'?tutAskHTML80():'')+`<label class="label" for="pname80" style="display:block;margin-top:12px">Ваше имя</label><input type="text" id="pname80" value="${esc(pnameGet80())}" maxlength="28" style="margin-top:6px" placeholder="для «Зала славы»">`;}
{const f0=fameAdd;fameAdd=function(e){try{if(e&&!e.name){const n=(G&&G.player80)||pnameGet80();if(n)e.name=n;}}catch(x){errQuiet(x);}return f0.apply(this,arguments);};}
{const f0=finalResults;finalResults=function(s,show){const had=!!s.fameSaved,n0=(s.pending||[]).length;const r=f0.apply(this,arguments);
  try{const L=fameList(),i=L.findIndex(e=>e.company===s.company&&e.year===s.y&&e.score===(s.final&&s.final.total));const own=i>=0?i+1:null;s.final.own80=own;s.final.ownN80=L.length;
    const P=(s.pending||[])[n0];if(own&&P&&/Итоги/.test(P.title||'')){P.text+=`\nДва места, как в «Цивилизации»: среди марок истории — ${s.final.place}-е; среди ваших партий на этом телефоне — ${own}-е из ${L.length}.${s.player80?` Игрок — ${s.player80}.`:''}`;}}catch(e){errQuiet(e);}return r;};}
// вызовы: новый — делом в тот же месяц
{const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{if(!s.over&&!s.chal&&typeof chalOffers==='function'){const O=chalOffers(s),now=mi(s);s.chalSeen80=s.chalSeen80||{};
      O.forEach(o=>{if(s.chalSeen80[o.id]==null)s.chalSeen80[o.id]=now;});for(const k in s.chalSeen80)if(now-s.chalSeen80[k]>24)delete s.chalSeen80[k];
      const nw=O.filter(o=>now-s.chalSeen80[o.id]<=1).slice(0,2);nw.forEach(o=>{const win=o.stake?(o.C&&o.C.x?Math.round(o.stake*o.C.x):o.stake):o.reward;
        T.push({p:66,icon:'⚔️',text:`Новый вызов: «${o.title}»${o.sub?' — '+o.sub:''}${o.stake?` · ставка ${stakeText({stake:o.stake,x:o.C&&o.C.x})}`:''}${win?` · можно выиграть ${money(win)}`:''}.`,btn:'Бросить вызов',tab:'log',run:()=>{boardTake(s,o.id);tab='log';try{subSet(s,'log','emp');}catch(e){errQuiet(e);}return 'sec-board';}});});
      if(nw.length){const i=T.findIndex(t=>t.icon==='⚔️'&&/можно вызвать на пари/.test(t.text||''));if(i>=0)T.splice(i,1);T.sort((a,b)=>b.p-a.p);}}}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
// «Где вы сейчас»: две ближайшие к победе категории — наверх, с советом
const NOW_TIP80={scale:['Расширить завод','capAdd','Выпуск: больше мест на линии и вторая смена'],market:['Цены на продажи','priceAll','Доля мира в деньгах: продажи шире — цены «Максимальные продажи», дилеры «Максимальное покрытие»'],
  sport:['К гонкам','tab:race','Победы: больше стартов в гонках своего класса, сильнее гоночный отдел'],innov:['К бюро','tab:models','Новинки: своя разработка и узлы раньше истории'],
  capital:['К финансам','tab:fin','Капитал: прибыль, вложения, выкуп совладельцев'],brand:['Реклама «Максимальная»','ad','Известность: реклама, выставки, рекорды']};
function nowNear80(s){let T=null;try{T=domTable(s);}catch(e){errQuiet(e);return [];}if(!T)return [];const held=domHeld(T);
  const prog=k=>Math.min(T[k].share/DOM_SHARE,T[k].hist&&T[k].hist.v>0?T[k].mine/T[k].hist.v:1);return DOM_K.filter(k=>!held.includes(k)&&T[k]).sort((a,b)=>prog(b)-prog(a)).slice(0,2).map(k=>({k,q:T[k],p:prog(k)}));}
{const f0=nowCard;nowCard=function(s){const keep=DOM_K.slice();let h='';try{const N=nowNear80(s),top=N.map(x=>x.k);if(top.length){const rest=keep.filter(k=>!top.includes(k));DOM_K.splice(0,DOM_K.length,...top,...rest);}
      h=f0.apply(this,arguments);
      if(N.length){const tip=N.map(({k,q,p})=>{const T0=NOW_TIP80[k],ns=Math.max(0,DOM_SHARE-q.share),nr=q.hist&&q.hist.v>0?Math.max(0,1-q.mine/q.hist.v):0;
          const miss=[ns>0.001?`доля мира — ещё ${nowPct(ns)}`:'',nr>0.001?`до рекорда эпохи — ещё ${nowPct(nr)}`:''].filter(Boolean).join(', ');
          return `<div class="tip"><span class="ic">${NOW_ICON[k]}</span><p class="small"><b>${esc(DOM_N[k])}</b> — ближе всего к победе (${Math.round(p*100)} %)${miss?`: не хватает — ${miss}`:''}. ${esc(T0[2])}.</p><button class="btn sm" data-act="nowGo80" data-k="${k}">${esc(T0[0])}</button></div>`;}).join('');
        h=h.replace(/(<div class="now-t">)/,`<div class="advisor" style="margin-top:6px">${tip}</div>$1`);}}
    catch(e){errQuiet(e);if(!h)h=f0.apply(this,arguments);}finally{DOM_K.splice(0,DOM_K.length,...keep);}return h;};}
