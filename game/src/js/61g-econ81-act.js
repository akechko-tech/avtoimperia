/* 0.81 · экономика: кнопки (план министерства — 11p2-plan81.js, деньги при плане — 11p3-task81.js) */
Object.assign(ACT,{plan81in:d=>{const m=planIn81(G,+d.k);if(m)toast(m);save();rerender();},
  plan81asg:()=>{const m=planAsgDo81(G);if(m)toast(m);save();rerender();},
  ord81:d=>{const m=ordDo81(G,+d.k,d.v);if(m)toast(m);save();rerender();}});
/* П-2 6.6: патент там, где их нет — причина вместо «не хватает денег» (16e2-pat81.js) */
{const f0=ACT.ownPat;ACT.ownPat=function(d){const w=patNone81(G);if(w){toast(w);return;}return f0.apply(this,arguments);};}
{const f0=ACT.patD;ACT.patD=function(d){const w=d&&d.v==='claim'&&patNone81(G);if(w){toast(w);return;}return f0.apply(this,arguments);};}
