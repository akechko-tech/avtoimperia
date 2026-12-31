/* ================= 0.83: ПРОДАННЫЙ ПИЛОТ УШЁЛ К СОПЕРНИКУ (ТЗ 83.45, пп. 1–4 и 8) =================
   Было: проданного пилота просто вычёркивали из команды — в тот же месяц он снова был «свободен»: отступные $671 800, нанять обратно
   $24 500, и так без конца. Цена к тому же умножалась на 12 дважды: гонорар — это контракт на сезон, а не месяц.
   • Проданный записан за покупателем на один-два сезона; вернуть — только перекупив, дороже, чем за него дали.
   • Мерка одна: расходы на пилота за год = контракт на сезон + 12 месячных плат. Отступные — 1,5–2,5 таких года с учётом остатка сезона.
   • О нанятом в этом сезоне предложений нет до следующего года; предложений — не больше двух в год.
   • Покупатель — гоночная марка, которая в этом году гоняется (rbrands80). */
function drvYear83(d,s){return driverFee(d,s)+12*driverSalary(d,s);}
// с какого года пилот в команде (отмечается каждый месяц)
function drvSince83(s){const S=s.drvS83=s.drvS83||{},L=s.drivers||[];for(const id of L)if(S[id]==null)S[id]=s.y;for(const id in S)if(!L.includes(id))delete S[id];return S;}
function drvOffer83(s,D,who,k){const S=drvSince83(s),Y=s.drvO83&&s.drvO83.y===s.y?s.drvO83:(s.drvO83={y:s.y,n:0});if(Y.n>=2||s.rdeal80)return false;const B=rbrands80(s.y).map(b=>b[0]).filter(n=>!coMine88(s,n));if(!who&&!B.length)return false;
  D=D||(s.drivers||[]).filter(id=>S[id]<s.y).map(id=>DRIVERS.find(d=>d.id===id)).filter(Boolean).sort((a,b)=>b.sk-a.sk)[0];if(!D||!(S[D.id]<s.y))return false;
  const left=0.5+0.5*(12-s.m)/12;Y.n++;s.rdeal80={k:'drv',who:who||B[Math.floor(Math.random()*B.length)],id:D.id,price:Math.round(drvYear83(D,s)*(k||1.5+Math.random())*left/100)*100,t:mi(s)};return true;}
function drvGone83(s,id,who,p){s.rivDrv80=s.rivDrv80||{};s.rivDrv80[id]={team:who,until:s.y+(s.m>=8||Math.random()<0.5?1:0),p83:p||0};if(s.drvS83)delete s.drvS83[id];}
{const f0=step;step=function(){const s=G;if(s&&s.mode!=='racer'&&!s.over)try{drvSince83(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// прежние партии: деньги не отбираем; проданные в этом сезоне — у покупателя, лежащее предложение — по новой мерке
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);if(s&&s.mode!=='racer'&&!s.drvFix83){const g0=G;try{G=s;s.drvFix83=1;const S=s.drvS83=s.drvS83||{};for(const id of s.drivers||[])if(S[id]==null)S[id]=s.y-1;
      for(const l of s.log||[]){const M=/^(.+) уходит в (.+): отступные \$([\d\s\u00a0\u202f]+)\.$/.exec(l.text||'');if(!M||!String(l.d||'').includes(String(s.y)))continue;const d=DRIVERS.find(x=>x.n===M[1]);if(d&&!(s.drivers||[]).includes(d.id)&&!rivDrv80(s,d.id))drvGone83(s,d.id,M[2],drvYear83(d,s)*2);}
      if(s.rdeal80&&s.rdeal80.k==='drv'){const d=DRIVERS.find(x=>x.id===s.rdeal80.id);if(d)s.rdeal80.price=Math.min(s.rdeal80.price,Math.round(drvYear83(d,s)*2/100)*100);}}catch(e){errQuiet(e);}finally{G=g0;}}return s;};}
