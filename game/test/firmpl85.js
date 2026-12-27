// 0.85: отчёт соперника — суммы сходятся с выручкой и прибылью фирмы
require('./_sv83.js');
require('./harness.js')(`{${PRE83}
try{for(const [h,c,y] of [['ford','us',1925],['toyoda','jp',1965]]){globalThis.BOTS_OFF=false;START1895=false;newGame(h,c,'T','normal');G.y=y;G.cash=1e8;for(let i=0;i<14;i++){G.pending=[];step();}
  let n=0,bad=0,men=[];for(const k in G.firms){const F=G.firms[k];if(F.kf)continue;const P=firmPL85(G,F);if(!P)continue;n++;const sum=P.rev-P.mat-P.wage-P.dep-P.adm-P.rd-P.ad-P.dlr;if(Math.abs(sum-F.p12)>1+P.rev*1e-3)bad++;if(P.mat<0||P.wage<0)bad++;men.push([F.n||firmName(G,F),Math.round(P.men),Math.round(F.u12)]);}
  CK(n>5&&!bad,y+': фирм '+n+', не сходится '+bad);men.sort((a,b)=>b[2]-a[2]);const m=men[0];CK(m[1]>m[2]/60&&m[1]<m[2]*1.5,y+': рабочих правдоподобно '+men.slice(0,5).map(x=>x.join(' ')).join('; '));console.log(men.slice(0,6).join(' | '));
  const F=Object.values(G.firms).find(F=>!F.kf&&!F.mo&&F.c===c&&firmPL85(G,F)),H=firmCardHTML(G,F.c,F.i);CK(/Зарплаты цехов/.test(H)&&/Детали и материалы/.test(H),'в карточке');}
}catch(e){CK(false,'ошибка '+(e.stack||e));}
END('firmpl85');}`);
