// 0.81 · экономика, ТЗ 81.43 п. 1 — дилер за границей живёт с денег, а не со штук; строка причины для экрана.
//   node game/test/dlrmoney81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const setUS=(s,sold)=>{impUp(s,'us');s.impSince=s.impSince||{};s.impSince.us=mi(s)-30;s.dsl=s.dsl||{};s.dsm=s.dsm||{};s.dsl.us=sold;s.dsm.us=sold;};
  START1895=false;newGame('lamborghini','it','','normal','');const L=G;L.y=1965;L.m=4;L.cash=1e8;setUS(L,3);
  const vL=dlrLiveAt81(L,'us');
  CK(vL<dealerLive(L)*0.3,'«Ламборгини» 1965 года: дилеру в США хватает '+vL.toFixed(2)+' машины в месяц (народной марке — '+dealerLive(L).toFixed(2)+')');
  CK(dealerKeep80(L,'us')>3,'при трёх машинах в месяц США кормят больше трёх дилеров «Ламборгини»: '+dealerKeep80(L,'us'));
  START1895=false;newGame('custom','it','','normal','Т',{y0:1965});const P=G;P.cash=1e8;P.models.forEach(m=>{m.price=Math.round(prefP('people','us',P));});setUS(P,3);
  CK(dealerKeep80(P,'us')===3&&Math.abs(dlrLiveAt81(P,'us')-dealerLive(P))<0.05,'народная марка с теми же тремя машинами — три агента, мера в штуках прежняя ('+dlrLiveAt81(P,'us').toFixed(2)+')');
  CK(dlrLiveAt81(P,P.country)===dealerLive(P),'дома правило прежнее');
  L.dsl.us=0.4;L.dsm.us=0.4;L.dealers.us=3;const w=dlrRoomWhy81(L,'us');
  CK(dealerRoom(L,'us')===0&&/Новых дилеров нет/.test(w)&&/4-й подпишет договор, когда продажи превысят/.test(w)&&/Своё отделение само дилеров не добавит/.test(w),'нет места для найма — строка причины с числами: «'+w.slice(0,140)+'…»');
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
