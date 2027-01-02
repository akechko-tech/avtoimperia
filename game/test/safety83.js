// 0.83 (83.24 п. 5, 83.25 п. 5): биржа по истории и машина безопасности. node game/test/safety83.js
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  // биржа
  START1895=false;
  const L=LEG80.find(l=>l.hero==='ford'&&l.y>=1957&&!l.moto&&!l.air);if(L){legMake(L);CK(G.jsc80&&Math.abs(partnersShare(G)-.19)<.02&&mat81(G).bond.ok,'сценарий «'+L.id+'» ('+L.y+'): «Форд» на бирже, облигации открыты');}
  newGame('ford','us','T','normal');CK(!G.jsc80,'«Форд» 1903 года — не на бирже');
  for(const [h,y] of [['toyoda',1961],['honda',1971]]){const l=LEG80.find(l=>l.hero===h&&l.y>=LISTED83[h].t+1&&!l.air);if(l){legMake(l);CK(!!G.jsc80,l.id+' ('+l.y+'): на бирже');}}
  // машина безопасности
  // 0.89: собралось ли поле за жёлтый флаг — зависит от того, где оно было в миг аварии: от зерна к зерну 0,5–1,0 прежнего разрыва
  // («Индианаполис» 1985, шесть зёрен: собралось в трёх–пяти). Спорный заезд перепроверяется ещё двумя зёрнами — нужно два из трёх; мерка прежняя
  let on=0;for(const [k,y0] of [['itgp-1995',1993],['indy-1985',1979]]){const rc=RC83(k);if(!rc){CK(0,'нет '+k);continue;}const bun=[];for(const sd of [4,5,6]){if(sd>4&&(bun[0]||bun.length>1&&!bun[1]))break;RACE83(rc,{seed:sd,ai:1});let crashed=0,maxPass=0,ord=null,seen=0,gap0=0,gap1=0,n0=0,green=0;const sp=()=>{const L=R.cars.filter(c=>!c.dnf&&c.fin===null&&!c.pitRail).sort((a,b)=>b.prog-a.prog);return L.length?L[0].prog-L[Math.floor((L.length-1)*.7)].prog:0;};
    GO83(420,()=>{const T=R.trk;const l=leadCar83();if(!crashed&&l&&l.prog/T.raceLen>.3){const v=R.cars.filter(c=>!c.dnf&&c!==l&&c!==R.me).sort((a,b)=>a.prog-b.prog)[0];/* 0.89: не машина игрока — её сход кончает заезд (R.endT), и флагов не дождаться */v.dnf='авария';crashed=1;SC83.p.form=SC83.p.open=1;}
      const S=R.sc83;if(S&&S.st==='on'){if(!seen){seen=1;gap0=sp();n0=R.cars.filter(c=>!c.dnf).length;}gap1=sp();const o=R.cars.filter(c=>!c.dnf&&c.fin===null&&!c.pitRail).sort((a,b)=>b.prog-a.prog).map(c=>c.num+c.name);if(S.t>3&&ord){let p=0;const q=ord.filter(x=>o.includes(x)),z=o.filter(x=>ord.includes(x));q.forEach((x,i)=>{if(z[i]!==x)p++;});maxPass=Math.max(maxPass,p);}if(S.t>3)ord=o;}
      if(S&&S.st==='off')green=green||S.te;});
    if(process.env.V)console.log('  '+k+': впереди 70 % поля '+gap0.toFixed(0)+' → '+gap1.toFixed(0)+' м, зелёный через '+(green||0).toFixed(1)+' с, перестановок '+maxPass);
    bun.push(gap1<gap0*.7||gap1<200?1:0);bun.txt=(bun.txt?bun.txt+'; ':'')+gap0.toFixed(0)+' → '+gap1.toFixed(0)+' м';if(sd>4){R=null;continue;}
    CK(seen&&green>0&&green<30,k+': жёлтый и зелёный флаг, '+(green||0).toFixed(1)+' с');CK(maxPass<=4,k+': под жёлтым почти не обгоняют ('+maxPass+')');CK(R===null||R.done||!R.cars.some(c=>c.sc83),k+': после флага ход свободен');on++;R=null;}
    CK(bun[0]||bun.reduce((a,b)=>a+b,0)>=2,k+': поле собралось: '+bun.txt+(bun.length>1?' (зёрна 4, 5, 6)':''));}
  CK(!scYear83(RC83('monaco',1968))||RC83('monaco',1968).y<scYear83(RC83('monaco',1968)),'в 1968 году у «Формулы-1» машины безопасности нет');END('safety83');}`);
