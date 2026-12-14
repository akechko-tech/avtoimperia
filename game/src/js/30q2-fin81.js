/* ===== 0.81 (ТЗ 81.14): «Финансы» — долг первой строкой, порядок способов, зрелость для облигаций и акций, цена доли партнёру =====
   Слово автора 13 декабря: «Не вижу текущего состояния долга и кнопки „Погасить“… Не соглашусь, что приглашение партнёра приносит
   меньше денег, чем выпуск акций и облигаций. И эти кнопки не должны быть доступны с самого начала: компании нужно достичь зрелости…
   Сначала доступны банк и партнёры».
   • Первой строкой «Финансов» — «Долг банку $… · ставка …% · проценты $…/мес. · свободно $…» и «Погасить часть / Погасить всё».
   • «Где взять деньги»: 1. Банк. 2. Партнёр. 3. Облигации. 4. Акции.
   • Зрелость: акции — после трёх прибыльных лет подряд (правило Нью-Йоркской биржи: прибыль в последнем году и в каждом из двух
     предыдущих — NYSE Fact Book, по Corwin & Harris 1998, табл. 1); облигации — после двух прибыльных лет подряд (оценка игры:
     вексель и банк раньше облигаций). Кто уже на бирже или уже выпускал облигации — открыто. Закрытая кнопка говорит, чего не хватает.
   • Доля партнёру — по той же цене, что у биржи без её колебаний (0,93 справедливой цены), а не на 15 % дешевле: у биржи свои потери —
     недооценка при размещении в среднем 18,8 % и комиссия банков около 7 % (Ritter & Welch 2002, Ritter 2011), а пакет стратегическому
     партнёру продают со скидкой или с премией — по выгоде контроля (Stoughton & Zechner 1998). */
const STAKE81_K=0.93;
function profitYears81(s){const P=(s.hist&&s.hist.profit)||[];let i=P.length-((s.m||0)%12),n=0;while(i-12>=0){const y=P.slice(i-12,i).reduce((a,b)=>a+(+b||0),0);if(y>0)n++;else break;i-=12;}return n;}
function mat81(s){const n=profitYears81(s),bondsHad=(s.bonds80||[]).length>0,listed=!!s.jsc80;
  return {n,bond:{ok:bondsHad||listed||n>=2,why:`облигации — после двух прибыльных лет подряд (у вас ${n})`},ipo:{ok:listed||n>=3,why:`акции — после трёх прибыльных лет подряд, как у Нью-Йоркской биржи (у вас ${n})`}};}
{const f0=bondIssue80;bondIssue80=function(s){const M=mat81(s);if(!M.bond.ok){try{toast('Пока нельзя: '+M.bond.why);}catch(e){errQuiet(e);}return false;}return f0.apply(this,arguments);};}
{const f0=ipoDo80;ipoDo80=function(s){const M=mat81(s);if(!M.ipo.ok){try{toast('Пока нельзя: '+M.ipo.why);}catch(e){errQuiet(e);}return false;}return f0.apply(this,arguments);};}
stakeTick80=function(s){const Q=s.stakeQ80;if(!Q||mi(s)<Q.t)return;delete s.stakeQ80;const room=PART_MAX-partnersShare(s),k=Math.min(Q.k,room);if(k<0.01)return;const sum=stakeSum80(s,k,STAKE81_K);
  const who=({us:'Банкирский дом',uk:'Торговый банк',de:'Частный банк',fr:'Банкирский дом',it:'Промышленная семья',jp:'Банк группы',ru:'Купеческий дом'})[s.country]||'Частный инвестор';
  stakePut80(s,who,k,sum,0);logTo80(s,`${who} купил ${Math.round(k*100)} % дела за ${money(sum)}: получает свою долю прибыли.`);};
function debtLine81(s){const ml=maxLoan(s),r=loanRate(s),can=Math.min(s.loan||0,Math.floor(Math.max(0,s.cash))),step=Math.max(1000,Math.round(ml/10/1000)*1000),part=Math.min(can,step);
  const plan=typeof planFirm==='function'&&planFirm(s);
  return `<section class="card" id="fc-findebt81"><div class="row"><span class="label">Долг банку</span><b class="num ${(s.loan||0)>0?'warn':''}">${money(Math.round(s.loan||0))}</b></div>
    <p class="small" style="margin-top:4px">${plan?'Завод по плану: банковского кредита нет.':`ставка ${pct(r,1)} · проценты ${money(Math.round((s.loan||0)*r/12))}/мес. · свободно ${money(Math.round(loanOpen(s)?Math.max(0,ml-(s.loan||0)):0))}${(s.bonds80||[]).length?` · облигации ${money(bondDebt80(s))}`:''}`}</p>
    ${(s.loan||0)>=1?`<div class="btns" style="margin-top:6px"><button class="btn sm" data-act="repay81" data-n="${part}" ${part<1?'disabled':''}>Погасить часть · ${money(part)}</button><button class="btn sm${can>=s.loan?' primary':''}" data-act="repay" ${can<s.loan?'disabled':''}>Погасить всё · ${money(Math.round(s.loan))}${can<s.loan?`<small class="cr80-in">в кассе ${money(Math.round(Math.max(0,s.cash)))}</small>`:''}</button></div>`:''}</section>`;}
function finSrc81(s){const ml=maxLoan(s),step=Math.max(1000,Math.round(ml/10/1000)*1000),V=companyValue(s),M=mat81(s);
  const br=bondRate80(s),bR=bondRoom80(s),b1=Math.round(Math.min(bR,V*0.1)/1000)*1000,ks=ipoKs80(s),kx=stockK80(s),blockIpo=coBlock80(s,'ipo'),room=PART_MAX-partnersShare(s);
  const lim=`свободно ${money(Math.round(loanOpen(s)?Math.max(0,ml-(s.loan||0)):0))}`;
  return `<section class="card" id="fc-finsrc80"><div class="row"><span class="label">Где взять деньги</span><span class="small muted">${lim}</span></div>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>1. Банк</b><p class="small muted">Быстро. ${pct(loanRate(s),1)} годовых, лимит ${money(ml)} под завод, склад и долги дилеров.</p><button class="btn sm" data-act="loan" data-n="${step}" ${s.loan+step>ml||!loanOpen(s)?'disabled':''}>+${money(step)}</button></div>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>2. Партнёр</b><p class="small muted">Доля мимо биржи — по справедливой цене без скидки на колебания биржи; покупателя ищут около трёх месяцев. Партнёр получает свою долю прибыли.</p>${s.stakeQ80?`<p class="small">Покупателя на ${Math.round(s.stakeQ80.k*100)} % ищут — до ${MONTHS[(s.stakeQ80.t%12+12)%12]} ${1895+Math.floor(s.stakeQ80.t/12)}.</p>`:room>=0.1?`<button class="btn sm" data-act="stake80" data-k="0.1">10 % · ≈ ${money(stakeSum80(s,0.1,STAKE81_K))}</button>`:'<p class="small muted">Больше продать нельзя: у совладельцев уже предельная доля.</p>'}</div>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>3. Свои облигации</b><p class="small muted">${pct(br,1)} годовых (эпоха и репутация), на 10 лет, купон каждый месяц, долг — в конце срока. Можно ещё ${money(bR)} (до 40 % стоимости фирмы).</p>${!M.bond.ok?`<p class="small warn">Пока закрыто: ${M.bond.why}.</p>`:b1>=1000?`<button class="btn sm" data-act="bond80" data-n="${b1}">Выпустить · ${money(b1)}</button>`:'<p class="small muted">Сейчас выпустить нельзя.</p>'}</div>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>4. Акции${s.jsc80?' — вы на бирже':''}</b><p class="small muted">${s.jsc80?'Новый выпуск — по курсу биржи':'Фирма становится акционерным обществом'}: курс ${kx>=1?'+':'−'}${Math.round(Math.abs(kx-1)*100)} % к прошлому году вместе с биржей. Акционеры получают свою долю прибыли.</p>${!M.ipo.ok?`<p class="small warn">Пока закрыто: ${M.ipo.why}.</p>`:blockIpo?`<p class="small warn">${esc(blockIpo)}</p>`:ks.length?ks.map(k=>`<button class="btn sm" data-act="ipo80" data-k="${k}">${Math.round(k*100)} % · ${money(stakeSum80(s,k,0.93*kx))}</button>`).join(' '):'<p class="small muted">Больше продать нельзя: у совладельцев уже предельная доля.</p>'}</div></section>`;}
{const f0=vFin80;vFin80=function(){let h=f0.apply(this,arguments);const s=G;try{if(!s||s.mode==='racer')return h;
    h=h.replace(/<section class="card" id="fc-finsrc80">[\s\S]*?<\/section>/,()=>finSrc81(s));
    h=h.replace(/(<section class="card" id="fc-finhead80">[\s\S]*?)<div class="btns" style="margin-top:8px"><button class="btn" data-act="loan"[\s\S]*?<\/div>\s*<p class="small muted" style="margin-top:4px">Кредит [\s\S]*?<\/p>/,'$1');   // кредит и «Погасить» — в строке долга выше
    const i=h.indexOf('<section class="card" id="fc-finhead80">');h=i>=0?h.slice(0,i)+debtLine81(s)+h.slice(i):debtLine81(s)+h;}catch(e){errQuiet(e);}return h;};}
