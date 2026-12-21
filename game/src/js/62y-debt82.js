/* ===== 0.82 (ТЗ 82.12 п. 3): ДОЛГ НА ВИДУ — в шапке под кассой; в «Финансах» — во что он обходится в месяц против прибыли =====
   На сохранении автора (апрель 1980): касса $813 млн, а долг — $5 млрд: деньги в кассе — заёмные, и этого не было видно. */
function debt82(s){return Math.max(0,(s.loan||0)+(typeof bondDebt80==='function'?bondDebt80(s):0));}
function debt82Mo(s){const L=s.last||{};return {int:Math.round(L.int||0),profit:Math.round(L.profit||0)};}   // проценты банка и купон; прибыль — уже после них
function debt82Top(s){const el=document.querySelector('.top .cash');if(!el)return;let b=document.getElementById('debt82');const D=s&&!s.over&&s.mode!=='racer'?debt82(s):0,show=D>0&&D>=Math.max(0,s.cash)*0.1;
  if(!show){if(b)b.remove();return;}if(!b){b=document.createElement('button');b.id='debt82';b.type='button';b.className='debt82';b.setAttribute('data-act','finGo82');el.appendChild(b);}
  b.textContent='долг '+moneyC(D);b.classList.toggle('bad',D>Math.max(0,s.cash));const M=debt82Mo(s);b.title=`Кредит банка ${money(s.loan||0)}, облигации ${money(D-(s.loan||0))}. Проценты и купон — ${money(M.int)} в месяц`;}
{const f0=render;render=function(){const r=f0.apply(this,arguments);try{debt82Top(G);}catch(e){errQuiet(e);}return r;};}
function debt82HTML(s){const D=debt82(s),M=debt82Mo(s);if(!(D>0)||!(M.int>0))return '';const before=M.profit+M.int,k=before>0?M.int/before:2;
  return `<p class="small ${k>0.5?'bad':'muted'}" id="debt82fin" style="margin-top:4px">Проценты и купон — <b class="num">${money(M.int)}</b> в месяц; прибыль после них — <b class="num">${money(M.profit)}</b>.${before>0?` Долг забирает ${Math.round(k*100)} % заработанного.`:' Завод зарабатывает меньше, чем стоит долг.'}</p>`;}
if(typeof vFin80==='function'){const f0=vFin80;vFin80=function(){const h=f0.apply(this,arguments);try{const x=debt82HTML(G);return x&&typeof h==='string'?h.replace(/(id="fc-findebt81">[\s\S]*?)(<\/section>)/,(m,a,b)=>a+x+b):h;}catch(e){errQuiet(e);return h;}};}
