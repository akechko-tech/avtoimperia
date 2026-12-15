// 0.81 · трассы: обход всех заездов календаря — трасса строится, точки конечны, кольцо замкнуто,
// твёрдые предметы не стоят на полотне (с запасом края дороги). Новые правила по замечаниям автора (81.Т1…) — сюда же.
// Пишет game/test/out/tracks81.tsv — по строке на заезд: ключ, год, тип, вариант (настоящая карта / круг паспорта / построенная), длина, нарушения.
//   node game/test/tracks81.js            — все заезды
//   ONLY=monaco node game/test/tracks81.js — заезды, чей ключ содержит строку
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;global.__OUT=path.join(__dirname,'out/tracks81.tsv');global.__ONLY=process.env.ONLY||'';
require('./harness.js')(`{console.warn=function(){};ERRLOG.mute=1;
  for(const f of __FS.readdirSync(__TER))if(f.endsWith('.js'))try{eval(__FS.readFileSync(__TER+'/'+f,'utf8'));}catch(e){}
  const rows=[],fails=[];let n=0,bad=0;const t0=Date.now();
  // 81.Т21: и все этапы серий, которые можно ехать, — у каждого настоящая карта (не придуманный круг)
  const SER=typeof SER81_R!=='undefined'?SER81_R.map((r,i)=>ser81Play(r,i)?ser81Race(r,i):null).filter(Boolean):[];
  [...RACES,...SER].forEach(rc=>{if(__ONLY&&rc.key.indexOf(__ONLY)<0)return;n++;const errs=[];let T=null;
    try{T=buildTrack(rc,30);}catch(e){errs.push('не строится: '+(e&&e.message));}
    if(rc.ser81&&T&&!T.real)errs.push('этап серии без настоящей карты');
    let kind='—',len=0;
    if(T){kind=T.real?'карта':(T.cfg.shape?'очертание':'построенная');len=T.len;
      if(!(T.n>10))errs.push('точек '+T.n);
      for(let i=0;i<T.n;i++){const p=T.pts[i];if(!isFinite(p[0])||!isFinite(p[1])||!isFinite(p[2])){errs.push('не число в точке '+i);break;}}
      if(T.closed){const a=T.pts[0],b=T.pts[T.n-1],g=Math.hypot(a[0]-b[0],a[2]-b[2]);if(g>T.step*3)errs.push('кольцо разомкнуто на '+g.toFixed(1)+' м');}
      let onRoad=0,ex='';(T.col||[]).forEach(o=>{if(!o||!SOLID[o.kind]||o.kind==='pits'||o.kind==='crowd'||o.kind==='marsh'||o.kind==='gend'||o.kind==='photo')return;
        if(nearTrack(T,o.x,o.z,T.W/2-0.2)){onRoad++;if(!ex)ex=o.kind;}});
      if(onRoad)errs.push('на полотне '+onRoad+' предм. (напр. '+ex+')');
      // 81.Т3: маршрут не идёт дальше поворота гонки; примет моложе гонки нет
      if(T.real){const D=T.real.d,C=REAL_CUT81[D.id],k=D.ll0;
        if(C&&C.lat1){const p=D.pts[D.pts.length-1];if(k[0]+p[1]/10/110540>C.lat1+0.0002)errs.push('маршрут дальше поворота гонки ('+C.why+')');}
        if(!realVenueOk81(D.id,rc))errs.push('карта '+D.id+' — другого места, чем в паспорте года');
        (D.lm||[]).forEach(m=>{const F=m.wd&&LM_FROM81[m.wd];if(F&&rc.y<F.y)errs.push('примета '+m.n+' — построена к '+F.y+' году');});}}
    if(errs.length){bad++;fails.push(rc.key+': '+errs.join('; '));}
    rows.push([rc.key,rc.y||'',rc.t||'',kind,(len/1000).toFixed(2),errs.join('; ')].join('\\t'));});
  __FS.writeFileSync(__OUT,'ключ\\tгод\\tтип\\tтрасса\\tкм\\tнарушения\\n'+rows.join('\\n')+'\\n');
  fails.slice(0,40).forEach(s=>console.log('  ✗ '+s));
  console.log('заездов: '+n+', с нарушениями: '+bad+' ('+((Date.now()-t0)/1000).toFixed(0)+' с; список — game/test/out/tracks81.tsv)');
  if(bad)process.exitCode=1;}`);
