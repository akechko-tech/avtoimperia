/* ================= 0.80, блок 6 (ТЗ 6.6): ВЕРСИИ И ПАТЕНТЫ =================
   Слово автора: «Каждая новая версия… если кто-то купил у меня патент или скопировал — получил доступ к той версии, когда он это сделал,
   но не к новой. При каждой новой версии я тоже имею право её запатентовать… в соответствии с законодательством той страны».
   • Срок патента — по закону страны и года (исследование, пачка 4): США — 17 лет от выдачи, с 8 июня 1995 года — 20 лет;
     Британия — 16 лет с 1949 года, 20 — с 1977-го; Германия — 15 лет с 1877 года, 18 — с 1923-го, 20 — с 1978-го;
     Италия — 20 лет с 1979 года; Япония — 15 лет. Где закон не найден (Франция, Италия до 1979 года, Британия до 1949-го,
     остальные страны) — 15 лет, как было.
   • Каждая доводка — версия с номером. Патент — на версию: доведённый узел можно запатентовать заново (новый срок от сегодня).
   • Лицензия — на версию в день сделки; новая версия — по новой лицензии (тот же покупатель может купить её снова). */
function patTerm80(c,y){y=+y||1895;switch(c){case 'us':return y>=1995.45?20:17;case 'uk':return y>=1977?20:y>=1949?16:15;case 'de':return y>=1978?20:y>=1923?18:15;case 'it':return y>=1979?20:15;case 'jp':return 15;default:return 15;}}
function patTermNow80(s){return patTerm80(s.country,yf(s));}
{const f0=ownPatent;ownPatent=function(s,id){const ok=f0.apply(this,arguments);try{if(ok){const x=ownGet(s,id),T=patTermNow80(s);if(x&&x.pat){x.pat.until=mi(s)+T*12;x.pat.rev80=x.rev||1;x.pat.term80=T;
      const L=s.log&&s.log[s.log.length-1];if(L&&/Патент на/.test(L.text))L.text=L.text.replace(/действует \d+ лет/,`действует ${T} ${plural(T,'год','года','лет')} (закон страны ${s.y} года)`);}}}catch(e){errQuiet(e);}return ok;};}
{const f0=patClaim;patClaim=function(s,id){const ok=f0.apply(this,arguments);try{if(ok){const P=patInit(s),M=P.me&&P.me[id];if(M){const T=patTermNow80(s);M.until=M.t+T*12;M.term80=T;}}}catch(e){errQuiet(e);}return ok;};}
// патент на новую версию
function patVerNeed80(s,x){if(!x||!x.pat||x.k==='ae')return false;if(x.pat.rev80==null)x.pat.rev80=x.rev||1;return (x.rev||1)>x.pat.rev80;}
function patVerDo80(s,id){const x=ownGet(s,id),c=ownPatCost(s);if(!x||!patVerNeed80(s,x)||noPay(s,c))return false;const T=patTermNow80(s);s.cash-=c;x.pat.until=mi(s)+T*12;x.pat.rev80=x.rev||1;x.pat.term80=T;
  logTo80(s,`Патент на «${x.name}», версия ${x.rev}: ${money(c)}, действует ${T} ${plural(T,'год','года','лет')}. Прежние лицензии и копии — на прежние версии.`);return true;}
{const f0=ownItemHTML;ownItemHTML=function(s,x){let h=f0.apply(this,arguments);try{if(patVerNeed80(s,x)){const c=ownPatCost(s);
      h=h.replace(/(<\/div>\s*)$/,`<p class="small warn" style="margin-top:6px">Версия ${x.rev} не под патентом: патент — на версию ${x.pat.rev80}. <button class="btn sm" data-act="patV80" data-id="${x.id}" ${noPay(s,c)?'disabled':''} ${crAttr(s,c)}>Патент на версию ${x.rev} · ${money(c)}</button></p>$1`);}
    const L=((s.legal&&s.legal.own)||[]).filter(o=>o.k==='lic'&&o.id===x.id&&o.until>mi(s));if(L.length)h=h.replace(/(<\/div>\s*)$/,`<p class="small muted" style="margin-top:4px">Лицензии: ${L.map(o=>`${esc(firmName(s,firmGetKey80(s,o.f))||o.f)} — версия ${o.rev80||1}`).join(', ')}. Новая версия — по новой лицензии.</p>$1`);}catch(e){errQuiet(e);}return h;};}
function firmGetKey80(s,key){try{const [c,i]=String(key).split(':');return firmGet(s,c,+i);}catch(e){return null;}}
// лицензия — на версию
{const f0=ownLicBuyer;ownLicBuyer=function(s,x){const O=(s.legal&&s.legal.own)||[],hid=[];try{O.forEach(o=>{if(o.k==='lic'&&o.id===(x&&x.id)&&(o.rev80||1)<((x&&x.rev)||1)){hid.push([o,o.until]);o.until=-1;}});return f0.apply(this,arguments);}finally{hid.forEach(([o,u])=>{o.until=u;});}};}
{const f0=ownLicSell;ownLicSell=function(s,id){const n0=((s.legal&&s.legal.own)||[]).length;const ok=f0.apply(this,arguments);try{if(ok){const x=ownGet(s,id),O=s.legal.own;if(O.length>n0)O[O.length-1].rev80=(x&&x.rev)||1;}}catch(e){errQuiet(e);}return ok;};}
