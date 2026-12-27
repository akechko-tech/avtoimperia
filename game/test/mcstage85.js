// 0.85: Монте-Карло — второй и третий живой участок года
require('./_sv83.js');require('./_race83.js');
require('./harness.js')(`{${PRE83}${RPRE83}
try{
 Object.keys(MC85_ST).forEach(y=>{const all=[MC81_STAGE[y]].concat(MC85_ST[y]);CK(all.every(x=>x&&MC81_LEN[x]>0),y+': длина каждого участка известна '+all.join());CK(new Set(all).size===all.length,y+': участки не повторяются');});
 const rc=RACES.find(r=>r.key==='mcrally-1973');CK(!!rc,'ралли 1973 есть');CK(/Куйоль/.test(mc85Note(rc)),'строка в карточке');
 CK(realIdOf(rc)==='m81r_turini','первый участок — Тюрини');
 const mk=(n,you,fin,dnf)=>({num:n,name:'M'+n,drv:'D'+n,label:'L'+n,you,fin,dnf:dnf||null,pos:n,cls:'car'});
 // сумма времён и места
 const a=[mk(1,false,100),mk(2,true,104),mk(3,false,110)],b=[mk(1,false,110),mk(2,true,101),mk(3,false,0,'мотор')];const c=mc85Add(a,b);
 CK(c[0].you&&Math.abs(c[0].fin-205)<1e-9&&c[0].pos===1,'место — по сумме');CK(c[2].dnf&&c[2].num===3,'сход на втором участке — сход');
 // ход целиком: первый участок → вопрос → досчитать
 let got=null;const R0=raceResults;let shown='';const os=openSheet;openSheet=h=>{shown=h;};const ST0=MC81_STAGE[1973];
 const inner=racerResults;G=G||{};G.mode='racer';racerResults=(rc,res,mode,info)=>{got={rc,res,info};};
 MC85={key:rc.key,y:1973,base:ST0,i:0,setup:{rc,mode:'drive'},acc:null,len:0,field:null};
 raceResults(rc,[mk(1,false,900),mk(2,true,905),mk(3,false,930)],'drive',{len:23952});
 CK(!got&&/После первого участка — 2-е место/.test(shown)&&/mc85Go/.test(shown),'после первого участка — вопрос');

 mc85Do(false);CK(got&&got.res.length===3&&got.res.find(r=>r.you).fin>2000,'посчитали два участка: '+(got&&got.res.find(r=>r.you).fin));CK(got&&got.info.len>60000,'дистанция — все три участка');CK(MC85===null&&MC81_STAGE[1973]===ST0,'участок года вернулся');
 // живой второй участок: карта меняется и возвращается
 got=null;MC85={key:rc.key,y:1973,base:ST0,i:0,setup:{rc,mode:'drive'},acc:null,len:0,field:null};
 raceResults(rc,[mk(1,false,900),mk(2,true,905),mk(3,false,930)],'drive',{len:23952});
 const sr=startRace;let started=null;const rl=realLoad;realLoad=(r,cb)=>cb();startRace=st=>{started=realIdOf(st.rc);};mc85Do(true);CK(started==='m81r_couillole','второй участок — Куйоль: '+started);
 raceResults(rc,[mk(1,false,900),mk(2,true,880),mk(3,false,930)],'drive',{len:24000});CK(!got&&/После второго участка — 1-е место/.test(shown),'после второго — ещё вопрос');mc85Do(true);CK(started==='m81r_madone69','третий — Мадон');
 raceResults(rc,[mk(1,false,400),mk(2,true,390),mk(3,false,430)],'drive',{len:11384});CK(got&&got.res[0].you&&Math.abs(got.res.find(r=>r.num===1).fin/got.res[0].fin-2200/2175)<.004,'итог — сумма трёх '+(got&&got.res.map(r=>r.num+':'+r.fin).join()));CK(realIdOf(rc)==='m81r_turini','после ралли — снова Тюрини');
 // сход — сразу итоги
 got=null;MC85={key:rc.key,y:1973,base:ST0,i:0,setup:{rc,mode:'drive'},acc:null,len:0,field:null};raceResults(rc,[mk(1,false,900),mk(2,true,null,'авария')],'drive',{len:23952});CK(got&&got.res.find(r=>r.you).dnf,'сход — ралли окончено');CK(MC85===null,'без хвостов');
 openSheet=os;racerResults=inner;startRace=sr;realLoad=rl;
}catch(e){CK(false,'ошибка: '+(e&&e.stack||e));}
END('mcstage85');}`);
