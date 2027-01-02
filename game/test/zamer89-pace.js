// 0.89 (89.14 п. 1, 89.7), замер, не набор: средняя скорость победителя живого заезда и расчёта против паспорта гонки (PASS80: avg или км / время).
// по умолчанию — чистый проезд лучшей машины (быстро); LIVE=1 — заезд всего поля; K=ключи через запятую или Y=1900-1914 [T=road,circuit] [N=сколько] [SD=зёрна через запятую] [CALC=1 — только расчёт]
// прежний код: SRC=<папка прежних src/js> node test/zamer89-pace.js
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');global.__E=process.env;
require(T+'harness.js')(`{${PRE83}${RPRE83}
const sec=t=>{t=String(t||'');{const q=/(\\d+):(\\d\\d):(\\d\\d)/.exec(t);if(q)return +q[1]*3600+ +q[2]*60+ +q[3];}{const q=/^(\\d+):(\\d\\d)(?:[.,]\\d+)?(?:\\s|$)/.exec(t);if(q)return +q[1]*60+ +q[2];}const m=/(?:(\\d+)\\s*[hч])?\\s*(?:(\\d+)\\s*(?:m|мин))?\\s*(?:([\\d.,]+)\\s*(?:s|с))?/.exec(t);if(!m)return 0;return (+m[1]||0)*3600+(+m[2]||0)*60+(parseFloat((m[3]||'0').replace(',','.'))||0);};
const hist=r=>{const P=pass80(r)||{};if(P.avg>5)return P.avg;let s=sec(P.tm);const km=P.km||r.km;if(s>60&&km/s*3600>230)s*=60;return s>60&&km>0?km/s*3600:0;};
// чистый проезд: лучшая машина поля одна на дороге, без износа, поломок и остановок — от старта до финиша участка
const clean=rc=>{let best=0,inf='';for(let tr=0;tr<2;tr++){SEED(7);try{startRace({rc,mode:'watch',entries:[]});}catch(e){return [0,''];}const Tk=R.trk,c=R.cars.filter(c=>c.cls!=='moto').sort((a,b)=>b.vtop*b.sk-a.vtop*a.sk)[tr];if(!c){R=null;break;}
  if(!tr)inf=Tk.cfg.terr+' '+Math.round(Tk.raceLen/100)/10+' км · '+c.name+' '+Math.round(c.P/735.5)+' л.с. '+Math.round(c.m)+' кг '+Math.round(c.vtop*3.6)+' км/ч μ'+c.grip.toFixed(2)+' '+c.gr.length+' пер';
  R.cars=[c];R.follow=c;c.fuelRate=0;c.tyreRate=0;c.sk=.95;c.rel=1;c.relT=0;c.wait=0;c.inc82=null;R.inc82=1;R.hz0=0;let fr=0,t0=null;while(R&&!R.done&&fr<30*1500){fr++;R.time+=1/30;R.t+=1/30;delete R.endT;c.stopT=0;R.wetK=0;raceTick(1/30);if(!R)break;if(t0===null&&c.vx>.5)t0=R.time;if(c.fin!==null||c.dnf)break;}
  if(R&&c.fin!==null&&!c.dnf)best=Math.max(best,Tk.raceLen/(c.fin-(t0||0))*3.6);R=null;}return [best,inf];};
const E=__E,yy=(E.Y||'1900-1914').split('-').map(Number),tt=(E.T||'road,circuit,hill,oval').split(','),SD=(E.SD||'7').split(',').map(Number);
let L=E.K?E.K.split(',').map(k=>RACES.find(r=>r.key===k)).filter(Boolean):RACES.filter(r=>r.y>=yy[0]&&r.y<=(yy[1]||yy[0])&&!r.match&&!r.dx&&!r.ser81&&tt.includes(r.t)&&hist(r)>0&&!/^bkh81/.test(r.key));
if(E.N)L=L.filter((r,i)=>i%Math.ceil(L.length/+E.N)===0);
newGame('ford','us','T','normal');G.cash=1e9;const S=[];
for(const rc of L){const h=hist(rc);G.y=rc.y;G.m=rc.m||5;
 // расчёт: средняя победителя
 let vc=0;{SEED(5);try{const C=raceCalc({rc,entries:[]});const w=C.res.find(r=>!r.dnf&&r.cls!=='moto');vc=w?rc.km*1000/w.fin*3.6*(C.info.len/(rc.km*1000)):0;}catch(e){vc=-1;}}
 if(E.CALC){console.log([rc.key,rc.t,'ист '+h.toFixed(0),'расчёт '+vc.toFixed(0),(vc/h).toFixed(2)].join(' | '));S.push([rc.y,0,vc/h]);continue;}
 if(!E.LIVE){const [v,inf]=clean(rc);S.push([rc.y,v/h,vc/h]);console.log([rc.key.padEnd(18),rc.t.padEnd(7),'ист '+h.toFixed(0).padStart(3),'чистый '+v.toFixed(0).padStart(3)+' ×'+(v/h).toFixed(2),'расчёт '+vc.toFixed(0)+' ×'+(vc/h).toFixed(2),inf].join(' | '));continue;}
 const out=[];let info='';for(const sd of SD){SEED(sd);try{startRace({rc,mode:'watch',entries:[]});}catch(e){console.log(rc.key,'ошибка',String(e).slice(0,100));break;}const Tk=R.trk,C=R.cars.filter(c=>c.cls!=='moto');
  if(!info){const c=C.slice().sort((a,b)=>b.vtop-a.vtop)[0];info=Tk.cfg.terr+' '+Math.round(Tk.raceLen/100)/10+' км · '+C.length+' маш · '+c.name+' '+Math.round(c.P/735.5)+' л.с. '+Math.round(c.m)+' кг '+Math.round(c.vtop*3.6)+' км/ч μ'+c.grip.toFixed(2)+' '+c.gr.length+' пер';}
  let fr=0;while(R&&!R.done&&fr<30*1500){fr++;R.time+=1/30;R.t+=1/30;delete R.endT;raceTick(1/30);if(!R)break;if(C.every(c=>c.fin!==null||c.dnf))break;}
  if(R){const F=C.filter(c=>c.fin!==null&&!c.dnf).map(c=>Tk.raceLen/Math.max(1,scnElapsed(c,c.fin))*3.6).sort((a,b)=>b-a);out.push({w:F[0]||0,m:F[F.length>>1]||0,n:F.length,N:C.length,t:R.time});}R=null;}
 if(!out.length)continue;const w=out.reduce((a,o)=>a+o.w,0)/out.length,m=out.reduce((a,o)=>a+o.m,0)/out.length;S.push([rc.y,w/h,vc/h]);
 console.log([rc.key.padEnd(18),rc.t.padEnd(7),'ист '+h.toFixed(0).padStart(3),'заезд '+w.toFixed(0).padStart(3)+' ×'+(w/h).toFixed(2),'медиана '+m.toFixed(0),'доехали '+out.map(o=>o.n+'/'+o.N).join(','),'расчёт '+vc.toFixed(0)+' ×'+(vc/h).toFixed(2),info].join(' | '));}
const A=S.filter(x=>x[1]>0),dev=A.map(x=>Math.abs(x[1]-1)),devc=S.filter(x=>x[2]>0).map(x=>Math.abs(x[2]-1));
if(A.length)console.log('заезд: гонок '+A.length+', среднее отклонение '+(dev.reduce((a,b)=>a+b,0)/dev.length*100).toFixed(1)+' %, дальше 10 % — '+dev.filter(d=>d>.1).length+', наибольшее '+(Math.max(...dev)*100).toFixed(0)+' %');
if(devc.length)console.log('расчёт: гонок '+devc.length+', среднее отклонение '+(devc.reduce((a,b)=>a+b,0)/devc.length*100).toFixed(1)+' %, дальше 10 % — '+devc.filter(d=>d>.1).length);
}`);
