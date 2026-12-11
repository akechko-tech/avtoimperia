// 0.80, блок 7 (ТЗ 1.3.2): длина круга настоящих карт (docs/terrain) против паспорта года — ±2 %. Пишет список расхождений
// в game/test/out/lap80.tsv (для галереи и для задания «Рельеф»): ключ заезда, карта, круг карты, круг паспорта, отклонение.
//   node game/test/lap80.js
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;
require('./harness.js')(`{console.warn=function(){};ERRLOG.mute=1;
  for(const f of __FS.readdirSync(__TER))if(f.endsWith('.js'))try{eval(__FS.readFileSync(__TER+'/'+f,'utf8'));}catch(e){}
  const rows=[],seen={};let ok=0,bad=0,n=0;
  RACES.forEach(rc=>{const P=pass80(rc);if(!P||!P.lap)return;let D=null;try{D=realData(rc);}catch(e){}if(!D||!D.closed)return;n++;
    const L=D.pts.length*D.step/1000,dv=(L-P.lap)/P.lap;if(Math.abs(dv)<=0.02)ok++;else{bad++;rows.push([rc.key,D.id,L.toFixed(3),P.lap,(dv*100).toFixed(1)+'%'].join('\\t'));}});
  require('fs').writeFileSync(require('path').join(__dirname||'.','out/lap80.tsv'),'ключ\\tкарта\\tкруг карты, км\\tкруг паспорта, км\\tотклонение\\n'+rows.join('\\n')+'\\n');
  console.log('заездов на настоящих кольцах: '+n+', в пределах ±2 %: '+ok+', расходятся: '+bad+' (список — game/test/out/lap80.tsv)');}`);
