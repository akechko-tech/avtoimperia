// 0.82, 82.27 п. 4: потолки узлов гоночной машины — КПД не выше 98 %, мощность, сцепление и тормоза — в пределах техники года; кнопка говорит почему.
global.SV=require('./saves.js');
require('./harness.js')(`console.warn=()=>{};ERRLOG.mute=1;let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};
G=migrate(SV.read('lamborghini-1980-04'))||G;{const st=rkbStats80(G),r=rkbRef80(G.y,true),car=formulaCar(G);ok(!!st,'у автора есть формульная машина, все узлы — ступень '+car.u.e);
  ok(st.fx.eff<=0.98,'КПД коробки '+(st.fx.eff*100).toFixed(1)+' % (было 102,5)');ok(st.hp<=r.hp*1.07,'мощность '+st.hp.toFixed(0)+' л. с. против '+r.hp.toFixed(0)+' (было 646)');
  ok(st.grip<=r.grip*1.07&&st.brk<=r.brk*1.09,'сцепление '+st.grip.toFixed(2)+' против '+r.grip.toFixed(2)+', замедление '+st.brk.toFixed(2)+' против '+r.brk.toFixed(2)+' (было 2,82 и 1,64)');
  // уровень ниже предела лет, но техника уже у потолка — кнопка закрыта с причиной
  car.u.g=5;car.u.w=5;const g=rkbPreview80(G,'g'),w=rkbPreview80(G,'w');ok(/предел зубчатой/.test(g.why)&&/потолок шин|предел техники/.test(w.why),'кнопка говорит почему: «'+g.why+'»; «'+w.why+'»');
  ok(!rkbStart80(G,'g'),'за потолок не доработать');car.u.g=0;car.u.w=0;const a=rkbStats80(G);ok(a.fx.eff<=0.975,'и без доводки — не выше потолка: КПД '+(a.fx.eff*100).toFixed(1)+' %');
  const h=rkbTableHTML80(G);ok(!/10[0-9],\\d % ·/.test(h),'в таблице узлов нет КПД выше 100 %');}
// по годам: доводка до упора не выводит машину за технику года
{let worst=0,eff=0;for(const y of [1935,1950,1958,1965,1972,1984,1992,1998]){G.y=y;const F=formulaAt(y);if(!F)continue;G.formula=G.formula||{};const o=G.formula[F.id];G.formula[F.id]={u:{e:8,g:8,c:8,k:8,w:8,b:8,f:8}};const s=rkbStats80(G),r=rkbRef80(y);if(s){worst=Math.max(worst,s.hp/r.hp,s.grip/r.grip,s.brk/r.brk);eff=Math.max(eff,s.fx.eff);}if(o)G.formula[F.id]=o;else delete G.formula[F.id];}
  ok(worst<=1.09&&eff<=0.98,'1935–1998, все узлы до упора: не больше '+((worst-1)*100).toFixed(0)+' % сверх лучших машин года, КПД до '+(eff*100).toFixed(1)+' %');}
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;`);
