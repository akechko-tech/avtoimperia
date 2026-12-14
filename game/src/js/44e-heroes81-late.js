/* 0.81 · экономика, П-2 5.14 — поздняя часть героев 01i5-heroes81.js: город завода и вывеска на языке страны. */
if(HERO81){
if(typeof HERO_CITY!=='undefined')Object.assign(HERO_CITY,{honda63:[[1963,'Сайтама (Васо)'],[1964,'Саяма']],mazda:[[1931,'Футю (Хиросима)']],subaru:[[1958,'Исэсаки'],[1960,'Ота']],kia:[[1962,'Сихын']],maruti:[[1983,'Гургаон']]});
if(typeof GATE_NATIVE!=='undefined')Object.assign(GATE_NATIVE,{honda63:[[0,'本田技研工業']],mazda:[[0,'東洋工業']],subaru:[[0,'富士重工業']],kia:[[0,'기아산업']],maruti:[[0,'MARUTI UDYOG']]});
if(typeof HM_KIND80!=='undefined')HM_KIND80.tri='tri';   // модель героя класса «трёхколёсный» (Mazda-Go, Kia K-360)
// модели героев класса «трёхколёсный» — в легенды героя (цикл 44b-heropack80.js прошёл до того, как HM_KIND80 узнал вид 'tri')
if(typeof HM_LEG80!=='undefined')for(let i=0;i<HERO_MODELS80.length;i++){const r=HERO_MODELS80[i];if(r.cls!=='tri'||r.fail)continue;
  const L={id:'h80_'+r.h+'_'+i,name:r.n,y:r.y,m:r.m,kind:'tri',rep:3,hist80:1,nostart:1,fx:{appeal:1.12,cost:1},t:r.f?r.f.charAt(0).toUpperCase()+r.f.slice(1)+'.':`${r.n} — модель марки ${r.y} года.`,row:r};
  let dd=null;Object.defineProperty(L,'d',{get(){return dd||(dd=heroDesign80(r));},enumerable:true,configurable:true});
  (LEGENDS[r.h]=LEGENDS[r.h]||[]).push(L);LEGEND_BY[L.id]=L;(HM_LEG80[r.h]=HM_LEG80[r.h]||[]).push(L);LEGENDS[r.h].sort((a,b)=>a.y-b.y);}
// трёхколёсник героя — кузов по грузу модели (K-360 — малый «кэй» на 300 кг, а не двухтонный T1500 последнего эталона)
if(typeof heroDesign80==='function'){const f0=heroDesign80;heroDesign80=function(r){const d=f0.apply(this,arguments);try{if(r&&r.cls==='tri'&&r.pay>0&&d){
  const B=BODIES.filter(b=>b.kind==='tri'&&!b.own&&(b.y||1895)<=r.y).sort((a,b)=>Math.abs(Math.log(a.pay/r.pay))-Math.abs(Math.log(b.pay/r.pay)));if(B[0])d.b=B[0].id;}}catch(e){errQuiet(e);}return d;};}
}
