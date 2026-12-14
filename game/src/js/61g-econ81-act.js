/* 0.81 · экономика: кнопки (план министерства — 11p2-plan81.js, деньги при плане — 11p3-task81.js) */
Object.assign(ACT,{plan81in:d=>{const m=planIn81(G,+d.k);if(m)toast(m);save();rerender();},
  plan81asg:()=>{const m=planAsgDo81(G);if(m)toast(m);save();rerender();},
  ord81:d=>{const m=ordDo81(G,+d.k,d.v);if(m)toast(m);save();rerender();}});
