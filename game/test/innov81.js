// 0.81 · экономика, ТЗ 81.20 и 81.21 — «Инновации» по весу первенств, репутация тянется к уровню марки.
//   node game/test/innov81.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  let sd=5;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const load=n=>{G=migrate(__S.read(n));errClear();return G;};
  {const s=load('volvo-1931-12'),T=domTable(s),p=T.innov.mine/T.innov.hist.v;
   CK(p<0.1,'«Вольво» 1931: одно первенство (стальная крыша на 4 года раньше GM) — '+Math.round(p*100)+' % рекорда эпохи, а не 25 %');
   const h=nowCard(s);CK(/Инновации — откуда числа/.test(h)&&/Цельная стальная крыша/.test(h)&&/вес 0,24/.test(h),'под «Инновациями» — какие первенства засчитаны и сколько дало каждое');
   CK(/Репутация \\d+ — из чего/.test(h),'в карточке — из чего сложилась репутация');
   const t=repTarget81(s);CK(t<75,'уровень репутации «Вольво» 1931 года (4 года марке) — '+Math.round(t)+', а не 100');
   const r0=s.rep;for(let i=0;i<24;i++){s.pending=[];step();}CK(s.rep<r0-8,'за два года репутация «Вольво» тянется вниз к своему уровню: '+Math.round(r0)+' → '+Math.round(s.rep));}
  {const s=load('ford-1957-06');CK(repTarget81(s)>=90,'Ford 1957 года — уровень репутации '+Math.round(repTarget81(s))+' (старая большая марка с лучшими машинами)');}
  {START1895=false;BOTS_OFF=false;newGame('volvo','se','','normal','');const s=G;s.helper={on:1};for(let i=0;i<12*5&&!s.over;i++){while(s.pending.length)s.pending.shift();step();}
   CK(s.rep<85,'партия «Вольво» с 1927 года, пять лет с помощником: репутация '+Math.round(s.rep)+' — заметно ниже 100');}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
