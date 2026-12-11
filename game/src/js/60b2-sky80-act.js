/* 0.80, блок 10: кнопки неба — «Удлинить полосу» (105h2-rw80.js) */
Object.assign(ACT,{rw80:d=>{const N=rwNeed80(G),to=Math.max(+d.to||0,N.m);if(rwStart80(G,to))rerender();else toast('Не хватает денег');}});

// 0.80, блок 10: совет «полоса коротка». Стоит здесь, а не в 105h2: обёртка плановой экономики (11p) берёт orig у предыдущей, и наша должна идти после неё
if(typeof adviceList==='function'){const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{if(!s.over&&s.air&&s.air.lv>0&&!s.air.rwB80){const N=rwNeed80(s),L=rwLen80(s);
  if(N.md&&N.m>L)T.push({icon:'🛬',p:62,tab:'plant',text:`${N.md.name} разбегается ≈ ${fmtN(N.to)} м, а полоса — ${fmtN(L)} м: тяжёлой машине нужно ${fmtN(N.m)} м. Удлинить полосу — ${money(rwCost80(s,N.m))}, ${rwMonths80(s,N.m)} мес.`,btns:[['Удлинить','rw80']]});}}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
