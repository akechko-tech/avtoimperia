// 0.88 (88.10), замер, не набор: доходят ли ступени «Мастерской» (u84) до карточки, расчёта и живого заезда — купленные машины до 1927 года.
// node test/zamer88-tune.js
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');
require(T+'harness.js')(`{${PRE83}${RPRE83}
for(const sv of ['ms-1906-05','ms-1905-07','ms-1903-08']){const s=LOAD(sv);const C=s.racer.car;console.log('==',sv,C.name,'ступени',JSON.stringify(C.u),'er87',JSON.stringify(C.md.er87));
const p=(u,l,er)=>{const md=Object.assign({},C.md,{u84:u});if(er===0)delete md.er87;const st=carStats(md,2,s.y);console.log('  '+l.padEnd(34),'кг',st.kg,'л.с.',st.hp.toFixed(1),'P',Math.round(st.P),'макс',(st.vmax*3.6).toFixed(1),'0-60',st.acc.toFixed(2),'тормоз',st.brk.toFixed(3),'сцеп',st.grip.toFixed(3),'сила',rankOf(md,2,s.y).toFixed(2));};
const F={e:2,g:2,c:2,k:2,w:2,b:2};p({},'как есть, без доводки');p(F,'как есть, всё 2 из 2');p({},'без er87, без доводки',0);p(F,'без er87, всё 2 из 2',0);
 for(const u of [{},F]){const md=Object.assign({},C.md,{u84:u});const rc=RACES.find(r=>r.y===s.y&&r.t==='circuit');SEED(3);startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md,prep:1,tyre:'hard',gear:0,works:''}]});const c=R.me;console.log('  живой заезд',JSON.stringify(u),'m',Math.round(c.m),'P',Math.round(c.P),'тормоз',c.brakeK.toFixed(3),'сцеп',c.grip.toFixed(3),'vtop',(c.vtop*3.6).toFixed(1));R=null;}}
}`);
