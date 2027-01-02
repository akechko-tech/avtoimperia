// 0.81 (ТЗ 81.11): достижения — верные условия, историческая лестница, поздравление карточкой
//   node game/test/ach81.js
const S=require('./saves.js'),path=require('path');
global.__S=S;global.__SRC=path.join(__dirname,'../src/js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};ERRLOG.mute=1;
  const s=G=migrate(__S.read('volvo-1931-12'));const champ=ACH.find(a=>a.id==='champ'),king=ACH.find(a=>a.id==='king81');
  s.titles=[{y:1927,id:'king-tech',name:'Король технологий 1927',w:0.2}];
  CK(!champ.test(s)&&king&&king.test(s)&&achVal80(s,'titles')===0,'годовое звание «Король …» — не «Чемпион» и не «Титулы чемпиона мира», а своё достижение');
  s.titles.push({y:1951,id:'wc',name:'Чемпион мира 1951',w:1});CK(champ.test(s)&&achVal80(s,'titles')===1,'титул чемпионата — «Чемпион» и первая ступень титулов');
  const t=achCmp80(s,'cars',1000),o=ladder81(s,'cars',1000);CK(o&&o.total>=1000&&o.total<10000&&/вы повторили путь/.test(t),'«1 000 машин» — марка не крупнее этой ступени: '+t);
  CK(!o||o.c==='se'||REG81[o.c]===REG81.se,'сначала своя страна, потом свой регион: '+(o&&o.c));
  let bad2=[];for(const r of BRL89){const S2=BSTEP89[r[0]],i=S2.indexOf(r[1]),nx=S2[i+1];if(i<0||r[4]!=null&&(r[4]<r[1]||nx&&r[4]>=nx)||!r[10].length)bad2.push(r[3]);}
  CK(!bad2.length,'в данных лестницы каждая марка — между своей ступенью и следующей, с источником: '+bad2.join(', '));
  s.achShow81=[];pushEvent({own:1,kicker:'Достижение · редкая',title:'🚗 Выпущено машин: 10 000',deck:'x',text:'y'});CK(s.achShow81.length===1,'новое достижение — в очередь крупной карточки, а не газетой');
  console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+ok+')');
}`);
