// 0.77: упаковка тестовых сценариев: node game/test/scen_pack.js <id>=<партия.json>[:Старое имя=>Новое имя] ...  → docs/scen/<id>.js
const fs=require('fs'),path=require('path');
for(const a of process.argv.slice(2)){const i0=a.indexOf('='),id=a.slice(0,i0),rest=a.slice(i0+1),i1=rest.indexOf(':'),file=i1<0?rest:rest.slice(0,i1),ren=i1<0?'':rest.slice(i1+1);let txt=fs.readFileSync(file,'utf8');
  if(ren){const [o,n]=ren.split('=>');txt=txt.split(o).join(n);}
  const G=JSON.parse(txt);if(G.v!==8)throw new Error(id+': не сохранение v8');delete G.scen;
  const out=path.join(__dirname,'../../docs/scen',id+'.js');
  fs.writeFileSync(out,'window.SCEN_DATA=window.SCEN_DATA||{};window.SCEN_DATA['+JSON.stringify(id)+']='+JSON.stringify(G)+';\n');
  console.log(id,G.company,G.y,G.m+1,Math.round(fs.statSync(out).size/1024)+' КБ');}
