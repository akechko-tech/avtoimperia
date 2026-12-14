// 0.81 · экономика, аудит ECON-01 — детали запаса показаны отдельно от расходов проданных машин.
//   node game/test/fin81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  START1895=false;BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1960});const s=G;s.pending=[];step();const md=s.models.find(m=>m.status==='prod');
  md.plan=Math.round((md.lastMade||100)*3);const st0=md.stock;s.pending=[];step();const ds=md.stock-st0;
  CK(s.last.stockMat81!=null&&Math.sign(s.last.stockMat81)===Math.sign(ds)&&(ds===0||Math.abs(s.last.stockMat81-ds*matCost(md,s))<Math.abs(ds)*matCost(md,s)*0.05+2),'детали запаса за месяц посчитаны: склад '+(ds>=0?'+':'')+ds+' машин → '+s.last.stockMat81);
  if(s.last.stockMat81)CK(/Прибыль по проданным машинам/.test(vFin80()),'в «Финансах» — строка о деталях запаса и прибыль по проданным');
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
