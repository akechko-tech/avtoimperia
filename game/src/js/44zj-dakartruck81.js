/* ================= 0.81 · трассы, 81.Т15: ЗАЧЁТ ГРУЗОВИКОВ «ДАКАРА» =================
   «1 да» (13 декабря): грузовики — своим зачётом внутри ралли-рейда, как мотоциклы. Класс грузовиков — с 1980 года (в 1989-м его
   не было) — research/0.81/series/dakar_trucks.tsv (помощник на Sonnet; Википедия, motorsport.com).
   • В поле «Дакара» с 1980 года — три грузовика соперников: победитель года по источнику (Sonacome 1980, Mercedes-Benz 1982–1986,
     DAF 1987, Tatra 1988, Perlini 1990–1993, KAMAZ 1996, Hino 1997…) и марки эпохи (Mercedes-Benz, DAF, Tatra, Perlini, KAMAZ,
     Hino — годы по их победам и известным стартам; оценка), не быстрее 150 км/ч.
   • Грузовик игрока едет в том же заезде, а в итогах — свой зачёт: место среди грузовиков, призы класса (30 % автомобильных),
     строка победителя истории. */
const DKT81=[[1980,'Miloud Ataouat','Sonacome','M210'],[1981,'Adrien Villette','ALM/ACMAT',''],[1982,'Georges Groine','Mercedes-Benz','U 1700 L'],[1983,'Georges Groine','Mercedes-Benz','1936 AK'],
  [1984,'Pierre Laleu','Mercedes-Benz','1936 AK'],[1985,'Karl-Friedrich Capito','Mercedes-Benz','1936 AK'],[1986,'Giacomo Vismara','Mercedes-Benz','U 1300 L'],[1987,'Jan de Rooy','DAF','TurboTwin II'],
  [1988,'Karel Loprais','Tatra','815'],[1990,'Giorgio Villa','Perlini','105F'],[1991,'Jacques Houssat','Perlini','105F'],[1992,'Francesco Perlini','Perlini','105F'],[1993,'Francesco Perlini','Perlini','105F'],
  [1994,'Karel Loprais','Tatra','815'],[1995,'Karel Loprais','Tatra','815'],[1996,'Viktor Moskovskikh','KAMAZ','49252'],[1997,'Peter Reif','Hino','Ranger'],[1998,'Karel Loprais','Tatra','815'],[1999,'Karel Loprais','Tatra','815']];
const DKT_MK81=[['Mercedes-Benz',1980,1999],['DAF',1982,1988],['Tatra',1986,1999],['Perlini',1985,1993],['KAMAZ',1990,1999],['Hino',1991,1999]];
function dkt81(rc){return rc&&rc.id==='dakar'?DKT81.find(x=>x[0]===rc.y)||null:null;}
const isTrkLab81=r=>/· грузовик$/.test(String(r&&r.label||''));
{const f0=raceField;raceField=function(rc,s){const L=f0.apply(this,arguments);try{const W=dkt81(rc);if(!W||!L.length)return L;const base=L.find(e=>!e.you&&e.md&&!isMoto(e.md));if(!base)return L;
    const tb=BODIES.filter(b=>b.truck&&bodyKind(b)==='truck'&&(b.y||1900)<=rc.y).sort((a,b)=>(b.y||0)-(a.y||0))[0];if(!tb)return L;
    const mk=[W[2],...DKT_MK81.filter(m=>m[0]!==W[2]&&rc.y>=m[1]&&rc.y<=m[2]).map(m=>m[0])].slice(0,3);
    mk.forEach((m,i)=>L.push(Object.assign({},base,{you:false,name:m,label:m+' · грузовик',drvName:i===0?W[1]:'',drvId:null,sk:clamp(0.86-0.05*i,0.7,0.9),md:Object.assign({},base.md,{b:tb.id,name:m}),pw:(base.pw||1)*(i===0?1.05:1),tc:''})));}catch(e){errQuiet(e);}return L;};}
{const f0=wearSetup;wearSetup=function(c,trk,rc){f0.apply(this,arguments);try{if(dkt81(rc)&&(isTrkLab81(c)||(c.you&&c.md&&(byId(BODIES,c.md.b)||{}).truck)))c.vtop=Math.min(c.vtop||40,150/3.6);}catch(e){errQuiet(e);}};}
let TRK81=null;
{const f0=raceResults;raceResults=function(rc,res,mode,info){TRK81=null;let T=[];try{const W=dkt81(rc);if(W&&G){
      T=res.filter(r=>r.cls!=='moto'&&(isTrkLab81(r)||(r.you&&r.md&&(byId(BODIES,r.md.b)||{}).truck)));
      if(T.length){for(let i=res.length-1;i>=0;i--)if(T.includes(res[i]))res.splice(i,1);
        T.sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||(a.fin||9e9)-(b.fin||9e9));T.forEach((r,i)=>{r.cls='truck';r.pos=i+1;});
        const C=res.filter(r=>r.cls!=='moto');C.sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||(a.pos||99)-(b.pos||99)).forEach((r,i)=>r.pos=i+1);
        TRK81={key:rc.key,T,W};}}}catch(e){errQuiet(e);T=[];}
  const out=f0.apply(this,arguments);
  try{if(TRK81&&TRK81.key===rc.key&&G){const s=G,mine=T.filter(r=>r.you),best=mine.filter(r=>!r.dnf).map(r=>r.pos).sort((a,b)=>a-b)[0]||0;
      if(mine.length){const pr=racePrize(rc)*0.3;let won=0;mine.forEach(r=>{if(!r.dnf&&r.pos<=3){r.prize=Math.round(pr*[1,0.5,0.25][r.pos-1]/10)*10;won+=r.prize;}});
        if(won){s.cash+=won;try{rbudAdd(s,0,won);}catch(_){errQuiet(_);}}
        if(s.raceDone[rc.key]===undefined||s.raceDone[rc.key]===-1)s.raceDone[rc.key]=best||-1;
        addLog(`«${rc.name}», зачёт грузовиков: ${best?`${best}-е место`:'грузовики сошли'}${won?`, призовые ${money(won)}`:''}. По истории в ${rc.y} году грузовики выиграл ${TRK81.W[1]} (${TRK81.W[2]}${TRK81.W[3]?' '+TRK81.W[3]:''}).`,best===1?'good':best?'':'bad');
        if(best===1)try{trophyAdd(s,{kind:'cup',title:`«${rc.name}» ${rc.y}: победа в зачёте грузовиков`,sub:`«${mine[0].label}»`,story:'Свой зачёт грузовиков внутри ралли-рейда.',key:'dkt81|'+rc.key});}catch(_){errQuiet(_);}}}}catch(e){errQuiet(e);}
  return out;};}
{const f0=openRaceResult;openRaceResult=function(){f0.apply(this,arguments);try{const L=lastRace,Z=TRK81;if(!L||!Z||!L.rc||L.rc.key!==Z.key||typeof sb==='undefined'||!sb)return;const tb=sb.querySelector('table.pl.res');if(!tb)return;
    const lead=Z.T.find(r=>!r.dnf),k=L.k||1,row=r=>`<tr class="${r.you?'you':''}"><td class="n">${r.dnf?'—':r.pos}</td><td>${d89Row(r)}${esc(r.drv||'—')}<small>${esc(r.you?r.label:r.name)}</small></td><td class="n">${r.dnf?'<span class="bad">сход</span>':r===lead?`<b>${fmtRaceTime(r.fin*k)}</b>`:fmtGap((r.fin-lead.fin)*k)}${r.prize?`<small class="good">${money(r.prize)}</small>`:''}</td></tr>`;
    tb.insertAdjacentHTML('afterend',`<div class="label" style="margin-top:14px">🚚 Грузовики — свой зачёт</div><table class="pl res" style="margin-top:4px">${Z.T.map(row).join('')}</table><p class="small muted" style="margin-top:4px">По истории в ${L.rc.y} году — ${esc(Z.W[1])} (${esc(Z.W[2])}).</p>`);}catch(e){errQuiet(e);}};}
