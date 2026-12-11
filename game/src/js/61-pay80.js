/* ===== 0.80, блок 3 (ТЗ 8.34, п. 5; решение 49, М2): бюджет разработки — по месяцам =====
   Раньше «Начать разработку» списывала всю сумму в первый день. Настоящие программы тратили деньги по ходу работ: теперь
   бюджет делится поровну на месяцы разработки. Кнопке нужен первый взнос и запас на второй; расход месяца виден в «Финансах».
   Сумма та же — меняется только то, когда она уходит из кассы. */
function devSplit(dc,months){months=Math.max(1,months|0);const per=Math.round(dc/months);return {per,first:Math.max(0,Math.round(dc-per*(months-1))),n:months};}
// сколько нужно сейчас, чтобы начать: первый взнос и запас на второй месяц
function devNeed(dc,months){const P=devSplit(dc,months);return Math.min(dc,P.first+(P.n>1?P.per:0));}
function devBegin(s,m,dc){const P=devSplit(dc,m.devLeft);s.cash-=P.first;m.devPay={per:P.per,left:Math.round(dc-P.first),tot:Math.round(dc)};return P;}
// взнос месяца — в ходе месяца, пока модель в разработке (13-turn.js); к запуску в серию остаток закрывается
function devMonthPay(s,m,r,last){const D=m.devPay;if(!D||!(D.left>0))return 0;const x=last?D.left:Math.min(D.left,D.per);D.left=Math.round(D.left-x);s.cash-=x;if(r)r.devp=(r.devp||0)+x;return x;}
function devOwed(s){return s.models.reduce((a,m)=>a+(m.status==='dev'&&m.devPay?m.devPay.left||0:0),0);}
function devPerMonth(s){return s.models.reduce((a,m)=>a+(m.status==='dev'&&m.devPay&&m.devPay.left>0?Math.min(m.devPay.left,m.devPay.per):0),0);}
function devPayRowHTML(s,L){const owe=devOwed(s),now=(L&&L.devp)||0;if(!(owe>0)&&!(now>0))return '';const n=s.models.filter(m=>m.status==='dev'&&m.devPay&&m.devPay.left>0).reduce((a,m)=>Math.max(a,m.devLeft||0),0);
  return `<tr><td class="muted">Разработка новых моделей — взнос месяца${owe>0?`<br><span class="small muted">впереди ещё ${money(owe)}: по ${money(devPerMonth(s))} в месяц, ${fmtN(n)} мес.</span>`:''}</td><td class="n muted">−${money(now)}</td></tr>`;}
function devBtnText(dc,months){const P=devSplit(dc,months);return P.n>1?`Начать разработку · ${money(dc)}<small class="dev80">первый взнос ${money(P.first)}, дальше по ${money(P.per)} в месяц — ${fmtN(P.n-1)} мес.</small>`:`Начать разработку · ${money(dc)}`;}
// черновик не возвращается, если модель из него уже пошла в разработку
{const f0=ACT.startdev;ACT.startdev=function(){const n0=G?G.models.length:0,r=f0.apply(this,arguments);if(G&&G.models.length>n0)draftKeep=null;return r;};}
/* ---------- 0.80 (ТЗ 8.34, «почему так дорого», п. 3 и 4): окупаемость — прямо в окне новой модели ---------- */
const PAYBACK_LIFE=8;   // лет: дольше модель в серии обычно не живёт
function paybackYears(total,margin,dem){const m=margin*dem*12;return m>0?total/m:Infinity;}
function paybackHTML(s,md,o){try{const total=(o.dc||0)+(o.tc||0),mar=(o.net||0)-(o.uc||0),dem=Math.max(0,o.dem||0),yrs=paybackYears(total,mar,dem),W=[];
    const E=typeof eqPrice==='function'?eqPrice({...md,id:-11,launched:mi(s)},s):null,netRiv=E?E.P*(1-dMargin(s)):0;
    if(E&&netRiv<o.uc)W.push(`<p class="small bad" style="margin-top:6px">По цене соперников (≈ ${money(Math.round(E.P/10)*10)}) машина убыточна: после доли дилера остаётся ${money(netRiv)}, а себестоимость — ${money(o.uc)}.</p>`);
    const nov=Math.round(retoolNovelty(md,s)*100),tip=[];if(nov>50)tip.push(`узлы со своих моделей (сейчас новых — ${nov} %)`);tip.push('больший выпуск','другой класс','цену');
    if(!(mar>0)||!(dem>0))W.push(`<p class="small bad pb80" style="margin-top:6px">Разработка и оснастка — ${money(total)}. При этой цене машина ${mar>0?'не найдёт покупателей':'в убыток с каждой проданной'} — затраты не вернутся. Что поменять: ${tip.join(', ')}.</p>`);
    else{const txt=yrs>=100?'больше ста лет':yrs>=10?'≈ '+fmtN(Math.round(yrs))+' '+plural(Math.round(yrs),'год','года','лет'):'≈ '+String(Math.round(yrs*10)/10).replace('.',',')+' '+(yrs<1.05?'год':yrs<4.95?'года':'лет');
      W.push(`<p class="small ${yrs>PAYBACK_LIFE?'bad':'muted'} pb80" style="margin-top:6px">Разработка и оснастка — ${money(total)}; при марже ${money(mar)} и спросе ${fmtD(dem)} в месяц окупится через ${txt}.${yrs>PAYBACK_LIFE?` Это дольше, чем модель живёт в серии. Что поменять: ${tip.join(', ')}.`:''}</p>`);}
    return W.join('');}catch(e){errQuiet(e);return '';}}
// 0.80 (8.48): при плане цену назначает государство — кнопки цены молчат
{const f0=ACT.price;ACT.price=function(d){if(typeof planOn==='function'&&G&&planOn(G)){try{toast('Цену назначает государство — вместе с планом года');}catch(_){errQuiet(_);}return;}return f0.apply(this,arguments);};}
