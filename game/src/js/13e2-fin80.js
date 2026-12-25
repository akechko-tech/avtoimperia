/* ================= 0.80, блок 6 (ТЗ 8.42): ДЕНЬГИ СТРАНЫ — ЗАЙМЫ, КУРС, БИРЖА, ССУДА, ВАЛЮТНЫЙ КОНТРОЛЬ =================
   Слово автора: «Процентная ставка по облигациям в индийских рупиях не может быть 4 %. И есть Bombay Stock Exchange, а не только Доу-Джонс»;
   «наверное, при этом цена облигаций была не 100 %, а они продавались дешевле номинала».
   Данные — FIN80 (исследование помощников, research/0.80/fin/, у каждого числа источник).
   • Заём своей страны — партиями: номинал в местной валюте, купон — доходность года выпуска (постоянный до погашения, 10 лет), цена займа
     пересчитывается по ставкам года: растут ставки — падает цена старого займа, а не растёт его купон. Цена в процентах номинала и курс
     валюты — отдельными числами. Где у страны есть настоящий заём года — его имя в строке.
   • Курс — ступенями: между девальвациями стоит, в годы плавания — по средним за год. Девальвация своей валюты — газета.
   • Своя биржа (где есть ряд индекса): индекс страны, закрытия по истории; Доу-Джонс — второй строкой, где вывоз капитала открыт.
   • Валютный контроль по годам: облигации и акции другой страны недоступны (проданные раньше можно продать).
   • Ссуда — по стране: ставка банков по ссудам, где есть; иначе учётная ставка + 2 п. п.; где нет ничего — как было (ставка США).
   Где рядов нет (облигации Чехословакии, Кореи, Китая, многие годы), всё — как было до 0.80. */
function finSer80(L,t){if(!L||!L.length)return null;let p=null;for(const q of L){if(q[0]<=t+1e-9)p=q;else break;}return p;}
function finAt80(L,t,span){const p=finSer80(L,t);if(!p)return null;return t-p[0]<=(span||8)?p[1]:null;}
function fx80(c,t){if(c==='us')return 1;const F=FIN80[c];if(!F||!F.fx||!F.fx.length)return null;const L=F.fx;let i=-1;for(let j=0;j<L.length;j++){if(L[j][0]<=t+1e-9)i=j;else break;}
  if(i<0)return null;const a=L[i],b=L[i+1];if(a[2]==='a'&&b&&b[2]==='a'&&b[0]>a[0])return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]);return a[1];}
function yldSer80(c){const F=FIN80[c];if(!F)return [];if(F._ys)return F._ys;const L=(F.y||[]).slice();(F.ln||[]).forEach(z=>{if(z.y0&&z.c&&!L.some(q=>Math.abs(q[0]-z.y0)<0.5))L.push([z.y0,z.c]);});L.sort((a,b)=>a[0]-b[0]);F._ys=L;return L;}
/* доходность года: ряд и купоны настоящих займов; между точками до 15 лет — по прямой, после последней — не дальше 6 лет */
function yld80(c,y){const L=yldSer80(c);if(!L.length)return null;let a=null,b=null;for(const q of L){if(q[0]<=y)a=q;else{b=q;break;}}
  if(a&&b&&b[0]-a[0]<=15)return (a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]))/100;if(a&&y-a[0]<=6)return a[1]/100;return null;}
function ctrl80(c,y){const F=FIN80[c];if(!F||!F.ct)return null;return F.ct.find(z=>y>=z[0]&&y<z[1])||null;}
function stk80(c,t){const F=FIN80[c];if(!F||!F.sv||F.sv.length<2)return null;const L=F.sv;if(t<L[0][0]||t>L[L.length-1][0]+3)return null;let i=0;while(i<L.length-1&&L[i+1][0]<=t)i++;const a=L[i],b=L[i+1];
  if(!b||b[0]<=a[0])return a[1];return Math.exp(Math.log(a[1])+(Math.log(b[1])-Math.log(a[1]))*(t-a[0])/(b[0]-a[0]));}
function stkClosed80(c,t){const F=FIN80[c];return !!(F&&F.sc&&F.sc.some(z=>t>=z[0]&&t<z[1]));}
function loanReal80(c,y){const F=FIN80[c];if(!F)return null;{const l=finSer80(F.l,y);if(l&&y-l[0]<=6)return l[1]/100;}const d=finSer80(F.d,y);if(d&&y-d[0]<=25)return d[1]/100+0.02;/* учётная ставка держится до следующего изменения */return null;}
// ---------- ссуда по стране ----------
{const f0=loanRate;loanRate=function(s){const r=f0.apply(this,arguments);try{if(s&&s.country!=='us'){const t=yf(s),mine=loanReal80(s.country,t),us=tabAt(LOAN_RATE,t);if(mine!=null)return clamp(r+(mine-us),0.02,0.3);}}catch(e){errQuiet(e);}return r;};}
// ---------- заём своей страны ----------
function loanName80(c,y){const F=FIN80[c];const L=F&&F.ln?F.ln.filter(z=>z.y0<=y&&(z.y1||z.y0+10)>=y).sort((a,b)=>b.y0-a.y0):[];return L.length?L[0].n:'';}
function lotPrice80(c,lot,y){const r=yld80(c,y);if(r==null||r<=0)return 1;const n=Math.max(0,lot.y1-y);const k=Math.pow(1+r,-n);return clamp((lot.cup/r)*(1-k)+k,0.3,1.4);}
function lots80(s){const I=invOf(s);I.l80=I.l80||[];return I.l80;}
function lotValue80(s,lot){const t=yf(s),f=fx80(lot.c,t)||lot.fx0||1;return lot.nom*lotPrice80(lot.c,lot,t)/f;}
function loanOk80(s){const t=yf(s);return yld80(s.country,t)!=null&&fx80(s.country,t)!=null;}
function lotBuy80(s,amt){amt=Math.round(Math.min(amt,s.cash));if(amt<100||!loanOk80(s))return false;const c=s.country,t=yf(s),cup=yld80(c,t),f=fx80(c,t),nom=amt*f*0.995;
  lots80(s).push({c,nom,cup,y0:s.y,y1:s.y+10,fx0:f,t:mi(s)});s.cash-=amt;addLog(`Куплен заём страны на ${money(amt)}: купон ${pct(cup,1)}, до ${s.y+10} года.`);return true;}
function lotSellAll80(s){const L=lots80(s);if(!L.length)return false;let v=0;L.forEach(l=>{v+=lotValue80(s,l)*0.995;});s.inv.l80=[];s.cash+=v;addLog(`Продан заём страны на ${money(Math.round(v))}.`);return true;}
{const f0=bondValue;bondValue=function(s){let v=f0.apply(this,arguments);try{const L=s.inv&&s.inv.l80;if(L)L.forEach(l=>{v+=lotValue80(s,l);});}catch(e){errQuiet(e);}return v;};}
// ---------- своя биржа ----------
function lsVal80(s){const S=s.inv&&s.inv.ls80;if(!S)return 0;let v=0;const t=yf(s);for(const c in S){const i=stk80(c,t),f=fx80(c,t);if(i&&f)v+=S[c]*i/f;}return v;}
{const f0=stockVal;stockVal=function(s){return f0.apply(this,arguments)+(()=>{try{return lsVal80(s);}catch(e){errQuiet(e);return 0;}})();};}
function lsBuy80(s,amt){const c=s.country,t=yf(s),i=stk80(c,t),f=fx80(c,t);amt=Math.round(Math.min(amt,s.cash));if(!i||!f||stkClosed80(c,t)||amt<100)return false;const I=invOf(s);I.ls80=I.ls80||{};I.ls80[c]=(I.ls80[c]||0)+amt*0.99*f/i;s.cash-=amt;addLog(`Куплены акции на бирже своей страны на ${money(amt)}.`);return true;}
function lsSell80(s){const c=s.country,t=yf(s),S=s.inv&&s.inv.ls80,i=stk80(c,t),f=fx80(c,t);if(!S||!S[c]||!i||!f||stkClosed80(c,t))return false;const v=S[c]*i/f*0.99;delete S[c];s.cash+=v;addLog(`Проданы акции на бирже своей страны на ${money(Math.round(v))}.`);return true;}
// ---------- доход месяца, погашение, девальвации ----------
{const f0=invMonth;invMonth=function(s,r){f0.apply(this,arguments);try{const L=s.inv&&s.inv.l80;if(L&&L.length){const t=yf(s);let c=0;L.forEach(l=>{const f=fx80(l.c,t)||l.fx0||1;c+=l.nom*l.cup/12/f;});r.invInc+=c;r.invB=(r.invB||0)+c;
      const due=L.filter(l=>s.y>=l.y1);due.forEach(l=>{const f=fx80(l.c,t)||l.fx0||1,v=l.nom/f;s.cash+=v;addLog(`Погашен заём ${l.y0} года: ${money(Math.round(v))}.`);});s.inv.l80=L.filter(l=>s.y<l.y1);}
    const S=s.inv&&s.inv.ls80;if(S){const d=lsVal80(s)*divYield(s)/12;r.invInc+=d;r.invD=(r.invD||0)+d;}}catch(e){errQuiet(e);}};}
{const f0=step;step=function(){const s=G,t0=s?yf(s):0;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length&&s.country!=='us'){const F=FIN80[s.country],t1=yf(s);if(F&&F.fx)F.fx.forEach((q,i)=>{if(q[2]!=='s'||!(q[0]>t0&&q[0]<=t1))return;const p=F.fx.slice(0,i).reverse().find(z=>z[1]>0);if(!p||Math.abs(q[1]/p[1]-1)<0.02)return;
      const dev=q[1]>p[1];pushEvent({noArt:1,loud:1,kicker:'Деньги',title:`${dev?'Девальвация':'Ревальвация'}: ${String(p[1]).replace('.',',')} → ${String(q[1]).replace('.',',')} за доллар`,text:`${q[3]||''}\nДля вас: облигации и акции в местной валюте в долларах стали ${dev?'дешевле':'дороже'} на ${Math.round(Math.abs(1-p[1]/q[1])*100)} %; ${dev?'ваши машины за границей стали дешевле для покупателей':'вывоз станет труднее'}.`});});}}catch(e){errQuiet(e);}return r;};}
// ---------- валютный контроль ----------
{const f0=invBuy;invBuy=function(s,kind,amt){try{const C=ctrl80(s.country,yf(s));if(C&&s.country!=='us'&&(kind==='st'||kind!==s.country)){toast(`Валютный контроль: ${C[2]||'вывоз капитала закрыт'}`);return false;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=bondKinds;bondKinds=function(s){let L=f0.apply(this,arguments);try{if(loanOk80(s)&&!(s.inv&&s.inv.b&&s.inv.b[s.country]>0))L=L.filter(c=>c!==s.country);}catch(e){errQuiet(e);}return L;};}
// ---------- строки «Вложений» ----------
function loanRowHTML80(s){if(!loanOk80(s))return '';const c=s.country,t=yf(s),cup=yld80(c,t),f=fx80(c,t),L=lots80(s),v=L.reduce((a,l)=>a+lotValue80(s,l),0),nm=loanName80(c,s.y),cash=Math.max(0,s.cash),st=x=>Math.max(1000,Math.round(cash*x/1000)*1000);
  const old=L[0],p=old?lotPrice80(c,old,t):1;
  return `<div class="race-item"><div class="row"><div><h3>Заём ${esc(COUNTRIES[c].name.replace(/^./,x=>x))}${nm?` · ${esc(nm)}`:''}</h3><p class="small muted">новый заём года — купон ${pct(cup,1)}, 10 лет · курс ${String(Math.round(f*100)/100).replace('.',',')} за доллар${old?` · ваш заём ${old.y0} года: купон ${pct(old.cup,1)}, цена ${Math.round(p*100)} % номинала`:''}</p></div><b class="num">${money(Math.round(v))}</b></div>
    <p class="small muted" style="margin-top:2px">Купон займа — постоянный до погашения. Растут ставки — падает цена старого займа; падает валюта — падает его цена в долларах.</p>
    <div class="btns" style="margin-top:6px"><button class="btn sm" data-act="lot80" data-v="buy" data-n="${st(0.1)}" ${cash<st(0.1)?'disabled':''}>Купить · ${money(st(0.1))}</button><button class="btn sm" data-act="lot80" data-v="buy" data-n="${st(0.25)}" ${cash<st(0.25)?'disabled':''}>Купить · ${money(st(0.25))}</button>${L.length?`<button class="btn sm" data-act="lot80" data-v="sell">Продать · ${money(Math.round(v*0.995))}</button>`:''}</div></div>`;}
function lsRowHTML80(s){const c=s.country;if(c==='us')return '';const F=FIN80[c],t=yf(s),i=stk80(c,t),f=fx80(c,t);if(!F||!F.sn)return '';const own=(s.inv&&s.inv.ls80&&s.inv.ls80[c])||0,v=own&&i&&f?own*i/f:0,cl=stkClosed80(c,t),cash=Math.max(0,s.cash),st=x=>Math.max(1000,Math.round(cash*x/1000)*1000);
  return `<div class="race-item"><div class="row"><div><h3>${esc(F.sn.split(' (')[0])}</h3><p class="small muted">${i?`индекс${F.si?` ${esc(F.si)}`:''}: ${fmtN(Math.round(i))}`:'ряда индекса на эти годы нет — торговать нельзя'}${cl?' · биржа закрыта':''}</p></div><b class="num">${money(Math.round(v))}</b></div>
    ${i&&f&&!cl?`<div class="btns" style="margin-top:6px"><button class="btn sm" data-act="lot80" data-v="sbuy" data-n="${st(0.1)}" ${cash<st(0.1)?'disabled':''}>Купить · ${money(st(0.1))}</button>${own?`<button class="btn sm" data-act="lot80" data-v="ssell">Продать · ${money(Math.round(v*0.99))}</button>`:''}</div>`:''}</div>`;}
{const f0=invHTML;invHTML=function(s){let h=f0.apply(this,arguments);try{const C=s.country!=='us'?ctrl80(s.country,yf(s)):null;
    h=h.replace(/(<div class="label" style="margin-top:10px">Облигации · [^<]*<\/div>)/,(z,a)=>`${a}${loanRowHTML80(s)}${C?`<p class="small warn" style="margin-top:4px">Валютный контроль (${C[0]}–${C[1]>2000?'…':C[1]}): ${esc(C[2]||'вывоз капитала закрыт')}. Облигации и акции другой страны не купить; купленные раньше можно продать.</p>`:''}`);
    h=h.replace(/(<div class="label" style="margin-top:10px">Акции · [^<]*<\/div>)/,(z,a)=>a+lsRowHTML80(s));if(C)h=h.replace(/<button class="btn sm" data-act="invBuy" data-k="(?:st|us)"[^>]*>[^<]*<\/button>/g,'');}catch(e){errQuiet(e);}return h;};}
