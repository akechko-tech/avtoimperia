// 0.81 · 3D (81.6) — у каждой легенды своя модель. node game/test/leg81.js
// Строим все легенды на подробном уровне; подпись модели — вид, число граней и форма в долях габарита.
// Две разные машины (разные статьи / id) с новым строителем (M.b81) не должны совпадать. Одна машина под двумя id — может.
// Легенды на старых строителях (1960–2000, ещё не переделаны) только считаются.
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log('FAIL',m);}};
const GG={};let n=0,old=0;Object.keys(LEGEND_BY).forEach(id=>{const L=LEGEND_BY[id];const md=Object.assign({},L.d,{legend:id,paint:'#335'});let sp,M;
  try{sp=modelSpec(md,0,L.y,{});MLOD=1;M=carModel(Object.assign({key:'u'+id,num:0,lod:'hi'},sp));}catch(e){return;}
  if(!M.b81){old++;return;}n++;let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9],s=0;M.F.forEach(f=>{if(f.l===3)return;f.p.forEach(q=>{for(let i=0;i<3;i++){if(q[i]<a[i])a[i]=q[i];if(q[i]>b[i])b[i]=q[i];}});});
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];M.F.forEach(f=>{if(f.l===3)return;f.p.forEach(q=>{s+=((q[0]-a[0])/d[0])*1.3+((q[1]-a[1])/d[1])*1.7+((q[2]-a[2])/d[2]);});});
  const k=M.b81+'|'+M.F.length+'|'+Math.round(s/10);(GG[k]=GG[k]||[]).push(id);});
const key=id=>b81VarKey({lg:id});let dup=0;Object.keys(GG).forEach(k=>{const ids=GG[k],keys=new Set(ids.map(key));/* 0.82: одна и та же машина в двух списках (легенда марки и легенда героя) — облик один */const nm=i=>String(LEGEND_BY[i].name||'').replace(/\\(.*?\\)/g,'').trim().toLowerCase(),same=ids.every(i=>LEGEND_BY[i].y===LEGEND_BY[ids[0]].y&&(nm(i).endsWith(nm(ids[0]))||nm(ids[0]).endsWith(nm(i))));if(keys.size>1&&!same){dup++;console.log('  одинаковы:',k.split('|')[0],ids.map(i=>i+' '+LEGEND_BY[i].y).join(', '));}});
console.log('  легенд на новых строителях '+n+', на старых '+old+', одинаковых групп '+dup);
CK(dup===0,'у каждой легенды на новом строителе своя модель (одинаковых групп: '+dup+')');
console.log('leg81: '+ok+' ok, '+bad+' fail');if(bad)process.exitCode=1;
`);
