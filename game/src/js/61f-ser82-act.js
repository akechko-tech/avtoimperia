/* 0.82 · календарь и серии: кнопки — серии сезона в пределах отдела (44zn-serlim82.js) */
{const f0=ACT.ser80;ACT.ser80=function(d){const s=G,y=+d.y;if(d.v==='1'&&serIs82(d.k)&&!serJoined80(s,y,d.k)){const w=serFull82(s,y);if(w){try{toast(w);}catch(e){errQuiet(e);}return;}}return f0.apply(this,arguments);};}
ACT.serKeep82=function(d){const s=G,y=+d.y,O=serOver82(s,y);if(!O)return;let K=serKeep82(s,O).slice();if(K.includes(d.k))K=K.filter(x=>x!==d.k);else{if(K.length>=O.c)K.shift();K.push(d.k);}s.serPick82={y,keep:K};save();render();};
