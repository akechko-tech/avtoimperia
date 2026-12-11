/* 0.80, блок 5 (8.19 п. 12): «Путь к успеху» — стратегия, которая сработала у марки в истории: при выборе героя, в рассказе об основателе
   и в «Империи»; период своих лет подсвечен. Подсказка, а не рельсы: игрок вправе пойти иначе. Данные — 01i4-path80-data.js. */
function pathHTML80(k,y){const P=typeof HERO_PATH80!=='undefined'&&HERO_PATH80[k];if(!P||!P.p)return '';
  const yr=y||(HERO_START[k]&&HERO_START[k].y)||null,per=(P.y||[]).filter(x=>x[2]);
  return `<div class="small" style="margin-top:6px;border-left:2px solid var(--brass);padding-left:8px"><b>Путь к успеху.</b> ${esc(P.p)}${P.n?` <span class="muted">${esc(P.n)}</span>`:''}
    ${per.length?`<div style="margin-top:4px">${per.map(x=>{const on=yr&&x[0]<=yr&&(x[1]==null||yr<=x[1]);return `<div class="${on?'':'muted'}">${x[0]}–${x[1]||''}: ${esc(x[2])}${on?' ◂ сейчас':''}</div>`;}).join('')}</div>`:''}
    ${P.f?`<div class="muted" style="margin-top:4px">Как закрывали слабость: ${esc(P.f)}</div>`:''}</div>`;}
{const f0=openFounder;openFounder=function(){f0.apply(this,arguments);try{if(!G||G.pioneer==='custom')return;const h=pathHTML80(G.pioneer,G.y);if(!h)return;const b=document.querySelector('#sheet .bon')||null;
    if(b)b.insertAdjacentHTML('afterend',h);}catch(e){errQuiet(e);}};}
{const f0=vLog;vLog=function(){let h='';try{if(G&&G.pioneer&&G.pioneer!=='custom'&&!G.leg){const x=pathHTML80(G.pioneer,G.y);if(x)h=`<div class="card"><div class="label">${esc(PIONEERS[G.pioneer].name)} · сильные стороны</div><div class="bon" style="margin-top:6px">${PIONEERS[G.pioneer].plus.map(t=>`<span class="p">${t}</span>`).join('')}${PIONEERS[G.pioneer].minus.map(t=>`<span class="m">${t}</span>`).join('')}</div>${x}</div>`;}}catch(e){errQuiet(e);}return f0.apply(this,arguments)+h;};}
