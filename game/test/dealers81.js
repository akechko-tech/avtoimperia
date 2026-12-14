// 0.81 (ТЗ 81.43, п. 2–4 — экран дилеров за границей): нет кнопки «+N» — строка с причиной и порогом; подсказка охвата не противоречит правилу
//   node game/test/dealers81.js
const S=require('./saves.js'),path=require('path');
global.__S=S;global.__SRC=path.join(__dirname,'../src/js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S;console.warn=function(){};ERRLOG.mute=1;let seen=0,thr=0;
  for(const nm of S.list()){let s;try{s=G=migrate(S.read(nm));}catch(e){continue;}
    for(const c of Object.keys(COUNTRIES)){if(c===s.country||!dealerCount(s,c))continue;const h=reachHTML(s,c),room=dealerRoom(s,c);
      CK(!/Для всей страны нужно/.test(h),nm+' '+c+': подсказка не зовёт «для всей страны нужно N дилеров»');
      if(room<1&&dealerMax(s,c)>dealerCount(s,c)&&(typeof dlrAbroadOn80!=='function'||dlrAbroadOn80(s,c))){seen++;CK(/Новых дилеров нет/.test(h)&&/вы продаёте/.test(h),nm+' '+c+': нет места для дилеров — строка с причиной');
        const nx=dlrNextFed81(s,c);if(nx){thr++;const sl=s.dsl,sm=s.dsm;s.dsl={...sl,[c]:nx*1.01};s.dsm={...sm,[c]:nx*1.01};const can=dealerSign(s,c)>dealerCount(s,c);s.dsl=sl;s.dsm=sm;CK(can,nm+' '+c+': при продажах выше порога ('+nx.toFixed(1)+') правило подписывает ещё одного');}}}}
  CK(seen>=1,'нашлись страны без места для новых дилеров: '+seen+', с порогом: '+thr);
  {const s=G=migrate(S.read('lamborghini-1968-05'));tab='market';const c='us';if(dealerCount(s,c)){const h=reachHTML(s,c);console.log('Ламборгини 1968, США: '+h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').slice(0,400));}}
  console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+ok+')');
}`);
