// 0.82 · экономика, 82.11: кнопки «Погасить досрочно» и «Выкупить на рынке» (расчёт и карточка — 30q4-bonds82.js)
['bondCall82','bondBuy82'].forEach(a=>{ACT[a]=function(d){const s=G,i=+d.i,b=(s.bonds80||[])[i],how=a==='bondBuy82'?'buy':'call';if(!b)return;const Q=bondQuote82(s,b),k=how==='buy'?Q.km:Q.kc,n=bondCan82(s,b,k);if(!n){toast('Не хватает денег в кассе');return;}
  if(!confirmOnce(a+i+mi(s),`${how==='buy'?'Выкупить':'Погасить'} ${money(n)} за ${money(Math.ceil(n*k))}? Нажмите ещё раз.`))return;if(bondPay82(s,i,how)){save();rerender();flushToasts();}};});
