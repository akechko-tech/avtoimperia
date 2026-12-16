// 0.81 · трассы, 81.18–81.19: ралли Монте-Карло — города старта года, зачёт по очкам, поле года, призы. node test/rally81.js
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};openRaceResult=()=>{};showPaper=()=>{};celebrate=()=>{};
const rc32=RACES.find(r=>r.id==='mcrally'&&r.y===1932);
{const L=mcCities80(rc32);ok(L.some(c=>c[0]==='Умео'&&c[5]===57)&&L.some(c=>c[0]==='Афины')&&!L.some(c=>c[0]==='Стокгольм'),'1932: старты года — '+L.map(c=>c[0]+(c[5]?' ('+c[5]+')':'')).join(', ')+'; Стокгольма нет');}
{newGame('volvo','se','T','normal');const s=G;s.y=1932;s.m=0;const F=raceField(rc32,s,1,[]);ok(F.filter(e=>!e.you).some(e=>/Vasselle/.test(e.drvName||'')),'поле 1932 — участники ралли года (Vasselle)');
  ok(!F.some(e=>/Караччола|Caracciola/.test(e.drvName||'')),'Караччолы в ралли 1932 нет');}
/* 0.81 · трассы, 16.12: у 1932 года — настоящий участок (подъём Мон-де-Мюль, 3,3 км); без карты года — прежнее правило «длиннее 4 км» */
{const c=trackCfg(rc32);ok(c.stage81?c.len===MC81_LEN[c.stage81]:c.len>=4000,'участок ралли: '+c.len+' м'+(c.stage81?' (настоящий: '+c.stage81+')':''));}
// зачёт по очкам: место — по очкам; игрок с лучшим временем из Умео — первый; все годы 1924–1965 — порядок без нарушений
{newGame('volvo','se','T','normal');const s=G;s.cash=1e8;s.models.forEach(m=>m.status='prod');let bad=0,n=0,firstMe=0,tries=0;
  RACES.filter(r=>r.id==='mcrally'&&mcPts81(r)).forEach(rc=>{s.y=rc.y;s.m=rc.m;const L=mcCities80(rc);s.mc80={};s.mc80[rc.key]=L[0][0];
    for(let k=0;k<3;k++){const res=[{name:'A',fin:1000,pos:1,cls:'car'},{name:'B',fin:1010,pos:2,cls:'car'},{you:1,name:'me',fin:990,pos:1,cls:'car',md:s.models[0],label:'x'},{name:'C',fin:1100,pos:4,cls:'car'},{name:'D',dnf:'сошёл',pos:5,cls:'car'}];
      res.sort((a,b)=>(a.fin||9e9)-(b.fin||9e9)).forEach((r,i)=>r.pos=i+1);try{raceResults(rc,res,'sim',{len:rc.km*1000,quiet:1});}catch(e){console.log(e.message);bad++;}
      n++;const inv=mcEra81(rc.y)==='C',F=res.filter(r=>!r.dnf);for(let i=1;i<F.length;i++){if(F[i].pos!==F[i-1].pos+1)bad++;if(inv?F[i].mcPts<F[i-1].mcPts:F[i].mcPts>F[i-1].mcPts)bad++;}if(res[0].pos!==1)bad++;
      if(rc.y===1932){tries++;if(res.find(r=>r.you).pos===1)firstMe++;}}});
  ok(n>=60&&bad===0,'ралли 1924–1965, '+n+' итогов: место строго по очкам (нарушений '+bad+')');
  ok(firstMe>=1,'1932: игрок из Умео с лучшим испытанием — первый ('+firstMe+' из '+tries+')');}
// очки 1932 — того же порядка, что в истории (261,651)
{newGame('volvo','se','T','normal');const s=G;s.y=1932;s.m=0;s.mc80={};s.mc80[rc32.key]='Умео';const res=[{you:1,name:'me',fin:1000,pos:1,cls:'car',md:s.models[0],label:'x'},{name:'A',fin:1050,pos:2,cls:'car'}];
  mcScore81(s,rc32,res,{});const me=res.find(r=>r.you);ok(me.mcPts>200&&me.mcPts<290,'1932: очки игрока '+me.mcPts+' (дальность '+me.mcDist+' + испытание '+me.mcTest+') — порядок как у Vasselle 261,651');}
// 1966 и позже — по времени, как раньше
ok(!mcPts81(RACES.find(r=>r.id==='mcrally'&&r.y===1970)),'1970: зачёт по времени спецучастков (не по очкам)');
console.log(fails?'FAILS '+fails:'ALL OK');if(fails)process.exitCode=1;
`);
