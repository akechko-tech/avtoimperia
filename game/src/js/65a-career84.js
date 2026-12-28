/* ================= 0.84: ПУТЬ ГОНЩИКА ДО 2000 ГОДА — серии, места в командах, оценка пилота, предложения, травмы ================= */
// ТЗ — claude/tz-0.84-put-gonshchika.md, ступень 1. До 1949 года карьера идёт по-старому (19-racer.js); с 1950-го — по сериям:
// юниорская → национальная или «Формула-2» → мировая. Место в команде — это место настоящего пилота этого года: его машина, его напарник.
const Y84=1950;
function e84(s){return s.y>=Y84||!!(s.racer&&s.racer.disc==='moto');}   // 0.86: мотогонщик живёт по сериям с 1907 года
function on84(s){return !!(s&&s.mode==='racer'&&s.racer&&e84(s));}
/* ---------- серии ---------- */
// lv — ступень (1 юниорская … 4 «Формула-1»), pay — доля гонорара лучшего пилота «Формулы-1», reg — где живут команды
const SR84={f1:{lv:4,pay:1},champ:{lv:3,pay:.5,reg:'us'},irl:{lv:3,pay:.3,reg:'us'},nascar:{lv:3,pay:.45,reg:'us'},wsc:{lv:3,pay:.28},canam:{lv:2.6,pay:.3,reg:'us'},
  imsa:{lv:2.2,pay:.1,reg:'us'},transam:{lv:1.8,pay:.07,reg:'us'},n_dtm:{lv:2.3,pay:.12,reg:'de'},n_drm:{lv:1.9,pay:.07,reg:'de'},n_btcc:{lv:1.7,pay:.06,reg:'uk'},n_itst:{lv:1.8,pay:.06,reg:'it'},
  n_jtc:{lv:1.8,pay:.07,reg:'jp'},n_atcc:{lv:1.7,pay:.06,reg:'au'},n_jp_f2:{lv:2,pay:.06,reg:'jp'},n_jp_f3k:{lv:2.1,pay:.09,reg:'jp'},n_jp_fn:{lv:2.1,pay:.09,reg:'jp'},
  f2_84:{lv:2,pay:.05},f3_84:{lv:1,pay:.012},lm_84:{lv:1,pay:.012,reg:'us'}};
// Поддерживающие серии: протоколов их этапов в игре нет, поэтому календарь условный — трассы и месяцы «взрослых» гонок этого года
// (гонки «Формулы-3» у Гран-при и «Спортсмен» у кубка NASCAR так и проходили). Включаются только в карьере гонщика.
const GEN84={f3_84:{n:'Формула-3',names:[[1950,'Формула-3'],[1959,'Формула-юниор'],[1964,'Формула-3']],reg:'eu',cls:'single',kind:'circuit',nat:1,y0:1950,y1:1999,gen84:1,src:'условный календарь: трассы Гран-при этого года'},
  f2_84:{n:'Формула-2',names:[[1950,'Формула-2'],[1985,'Формула-3000']],reg:'eu',cls:'single',kind:'circuit',nat:1,y0:1950,y1:1999,gen84:1,src:'условный календарь: трассы Гран-при этого года'},
  lm_84:{n:'NASCAR «Спортсмен»',names:[[1950,'NASCAR «Спортсмен»'],[1982,'NASCAR Busch Series']],reg:'us',cls:'stock',kind:'oval',nat:1,y0:1950,y1:1999,gen84:1,src:'условный календарь: овалы кубка NASCAR'}};
const MK84={f3_84:[[1950,'Cooper,Kieft,JBS'],[1959,'Lotus,Cooper,Lola,Stanguellini'],[1964,'Brabham,Lotus,Cooper,Matra'],[1971,'March,Brabham,GRD,Martini'],[1977,'Ralt,March,Martini,Chevron'],[1986,'Ralt,Reynard,Dallara,Martini'],[1993,'Dallara']],
  f2_84:[[1950,'Ferrari,HWM,Cooper,Gordini'],[1957,'Cooper,Lotus,Porsche'],[1964,'Brabham,Lotus,Cooper,Lola'],[1967,'Brabham,Matra,Lotus,McLaren'],[1971,'March,Brabham,Chevron,Lotus'],[1977,'March,Ralt,Martini,Chevron'],[1985,'March,Ralt,Lola'],[1988,'Reynard,Lola,Ralt'],[1996,'Lola']]};
let JR84=0;
function jr84On(){if(JR84)return;JR84=1;const add=r=>{const i=SER81_R.length;SER81_R.push(r);const k=r[0]+'|'+r[1];(SER81_BY[k]=SER81_BY[k]||[]).push(i);};
  Object.keys(GEN84).forEach(id=>{const D=SER81_DEF[id]=GEN84[id];SIZE82[id]=[[1950,16]];SERMK82[id]=MK84[id]||SERMK82.nascar;
    CHAMPS[id]={short:D.n,off:true,w:.2,hd:'чемпион серии',big:0,name:y=>ser81Name(id,y),title:y=>`${ser81Name(id,y)}: чемпион ${y}`,years:y=>y>=D.y0&&y<=D.y1,has:rc=>rc.ser81===id,rules:`${D.n}: ${D.src}.`};});
  for(let y=1950;y<=1999;y++){
    const gp=RACES.filter(r=>r.y===y&&!r.ser81&&f1Is82(r)).sort((a,b)=>a.m-b.m).map(r=>({r,id:realIdOf(r)})).filter(o=>o.id&&!/США|Аргентин|Мексик|Бразил|Канад|Япон|Австрал|ЮАР|Южн|Африк|Марокк|Запад|Детройт|Лонг-Бич|Индианаполис/.test(o.r.name)&&!['us','ca','mx','br','ar','jp','au','za'].includes(hostOf82(o.r)));
    gp.slice(0,8).forEach(o=>{const r=o.r,nm=String(r.name).replace(/^Гран-при /,'');add(['f3_84',y,r.m,12,`Гран-при ${nm} — гонка поддержки`,'','',hostOf82(r),'circuit',y<1964?80:100,'','',0,0,0,o.id,0]);});
    gp.slice(0,8).forEach(o=>{const r=o.r,nm=String(r.name).replace(/^Гран-при /,'');add(['f2_84',y,r.m,5,`трасса Гран-при ${nm}`,'','',hostOf82(r),'circuit',200,'','',0,0,0,o.id,0]);});
    const seen=new Set();let n=0;(SER81_BY['nascar|'+y]||[]).forEach(i=>{const r=SER81_R[i];if(n>=9||!r[15]||seen.has(r[15])||!(r[9]>0))return;seen.add(r[15]);n++;add(['lm_84',y,r[2],Math.max(1,r[3]-1),r[5]||r[4],r[5]||'',r[6]||'','us','oval',Math.max(80,Math.round(r[9]*.45)),'','',0,0,r[14]||0,r[15],r[16]||0]);});}}
// в игре магната этих серий нет
{const f0=ser81Avail;ser81Avail=function(){const L=f0.apply(this,arguments);return Array.isArray(L)?L.filter(x=>!GEN84[typeof x==='string'?x:x&&x.id]):L;};}
{const f0=migrate;migrate=function(o){try{if(o&&o.mode==='racer'&&o.racer)jr84On();}catch(e){errQuiet(e);}const s=f0.apply(this,arguments);try{if(s&&s.mode==='racer')inject84(s);}catch(e){errQuiet(e);}return s;};}
// гонщики поддерживающих серий: те, кто через несколько лет приедет в «взрослые» гонки, — будущие звёзды; остальные места — местные
const JP84=new Map();
{const f0=serPeople82;serPeople82=function(id,y){if(!GEN84[id])return f0.apply(this,arguments);const k=id+'|'+y;let L=JP84.get(k);if(L)return L;L=[];
  const mks=serMakes82(id,y),disc=id==='lm_84'?serDisc82('nascar'):'f1',a=id==='f2_84'?-1:1,b=id==='f2_84'?2:3,F1=new Set(f1People82(y).map(x=>x.d.id)),dn=id==='f2_84'?.08:.16,n=id==='f2_84'?16:14;
  DRIVERS.filter(d=>!d.tester&&!d.cn81&&!F1.has(d.id)&&d.from-y>=a&&d.from-y<=b&&d.from<9000&&(()=>{const o=dd82(d);return o&&o.main===disc;})()&&(id!=='lm_84'||natOk82(d,'us')))
    .sort((p,q)=>(q.skP83||q.sk)-(p.skP83||p.sk)).slice(0,n).forEach((d,i)=>L.push({d:Object.assign({},d,{sk:clamp((d.skP83||d.sk)-dn,.5,id==='f2_84'?.85:.79)}),mk:mks[i%mks.length],rk:i<3?1:i<7?2:i<11?3:4}));
  JP84.set(k,L);if(JP84.size>80)JP84.delete(JP84.keys().next().value);return L;};}
function raceSer84(rc){if(!rc||rc.match||rc.dx||rc.rec)return '';if(rc.ser81)return rc.ser81;if(rc.y<Y84)return '';if(f1Is82(rc))return 'f1';if(rc.id==='indy')return rc.y>=1996?'irl':'champ';return FCL82(rc)==='wsc'?'wsc':'';}
function serName84(id,y){if(!id)return 'Небо';const n=id==='f1'?'Формула-1':ser81Name(id,y);return /^Формула/.test(n)?`«${n}»`:n;}
function serOn84(id,y){if(id==='f1')return y>=1950&&y<=1999&&(F1L82[y]||[]).length>0;const D=SER81_DEF[id];return !!D&&y>=D.y0&&y<=D.y1&&ser81PlayN(id,y)>=(D.gen84?2:3);}
// этапы своей серии попадают в календарь
function inject84(s){const X=s.racer;if(!X||s.y<Y84-1&&!e84(s))return;jr84On();s.reg81=s.reg81||{};const put=(id,y)=>{if(!SER81_DEF[id])return;(s.reg81[y]=s.reg81[y]||{})[id]=1;};
  [X.team,X.next].forEach(c=>{if(c&&c.ser)for(let y=Math.max(s.y,c.y0||s.y);y<=c.yTo;y++)put(c.ser,y);});Object.keys(s.reg81).forEach(y=>{if(+y<s.y-1)delete s.reg81[y];});ser81Inject(s);}
function rounds84(ser,y){return RACES.filter(r=>r.y===y&&raceSer84(r)===ser).sort((a,b)=>a.m-b.m);}
/* ---------- места в командах ---------- */
const NEED84=[[1,0,20],[2,16,32],[3,36,44],[4,44,48]];   // оценка пилота, с которой берут: слабое место и насколько дороже лучшее
function need84(lv,q){let a=NEED84[0],b=a;for(let i=1;i<NEED84.length;i++)if(lv>=NEED84[i-1][0]){a=NEED84[i-1];b=NEED84[i];}const t=clamp((lv-a[0])/Math.max(.01,b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*t+(a[2]+(b[2]-a[2])*t)*q;}
function seats84(ser,y){const S=SR84[ser];if(!S)return [];
  const P=ser==='f1'?f1People82(y).map(x=>({d:x.d,mk:x.mk,q:clamp(1-(x.pos-1)/12,0,1)})):serPeople82(ser,Math.min(y,(SER81_DEF[ser]||{}).y1||y)).map(x=>({d:x.d,mk:x.mk,q:[1,.62,.3,0][x.rk-1]||0})),M=new Map();
  P.forEach(x=>{if(!x.mk||!x.d||!x.d.id)return;const k=x.mk;(M.get(k)||M.set(k,[]).get(k)).push(x);});const out=[];
  M.forEach((L,mk)=>{L.sort((a,b)=>b.q-a.q||b.d.sk-a.d.sk);const top=L[0],low=ser==='f1'?L[Math.min(L.length-1,1)]:null;
    // у «Формулы-1» машина команды одна на двоих; в сериях у марки бывают сильные и слабые команды — по одному месту на каждый уровень
    const T=ser==='f1'?[low]:L.filter((x,i)=>i===L.findIndex(z=>z.q===x.q));
    T.forEach(x=>{const mate=L.find(z=>z!==x&&z.q>=x.q)||L.find(z=>z!==x);out.push({ser,y,n:mk,c:MKC82[mk]||(RACE_TEAMS.find(t=>t.n===mk)||{}).c||S.reg||'uk',q:x.q,need:need84(S.lv,x.q),rep:x.d.id,repN:x.d.n,mate:mate?mate.d.id:'',mateN:mate?mate.d.n:'',lone:L.length<2?1:0,topSk:top.d.skP83||top.d.sk});});});return out;}
/* ---------- деньги ---------- */
// гонорар лучшего пилота «Формулы-1» за год, долларов: оценка по памяти, порядок величины
const TOP84=[[1950,12e3],[1960,30e3],[1968,90e3],[1975,3e5],[1980,8e5],[1985,2.8e6],[1990,8e6],[1995,14e6],[1999,25e6]];
function top84(y){if(y<=TOP84[0][0])return TOP84[0][1]*tabAt(CPI,y)/tabAt(CPI,TOP84[0][0]);for(let i=1;i<TOP84.length;i++){const a=TOP84[i-1],b=TOP84[i];if(y<=b[0])return a[1]*Math.pow(b[1]/a[1],(y-a[0])/(b[0]-a[0]));}return TOP84[TOP84.length-1][1];}
function rnd84(v){const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(Math.max(1,v)))-1));return Math.round(v/p)*p;}
function pay84(s,o){const X=s.racer,S=SR84[o.ser],yr=top84(o.y)*S.pay*(.03+.97*Math.pow((X.rate||0)/100,2.4))*(.45+.55*o.q);return rnd84(Math.max(racerLiving(s)*1.35,yr/12));}
/* ---------- оценка пилота ---------- */
// Мера — сколько соперников позади против ожидания для этой машины. Шестое место на слабой машине поднимает выше победы на лучшей.
function sk84(r){return .58+(r||0)/100*.37;}
function eff84(X){return clamp(Math.max(X.sk||.6,((X.sk||.6)+sk84(X.rate))/2),.5,.97);}
function drvK84(ser){return ser==='f1'?[.8,.22]:ser==='wsc'?[.8,.15]:[.75,.2];}
let FLD84={k:'',T:null};
function field84(rc,s){const k=rc.key+'|'+mi(s);if(FLD84.k===k)return FLD84.T;let T=null;try{T=fld82(rc,s,0);}catch(e){errQuiet(e);}FLD84={k,T:T||[]};return FLD84.T;}
function base84(rc,s,ct){const ser=raceSer84(rc),K=drvK84(ser),t=field84(rc,s).find(x=>x.d82&&x.d82.id===ct.rep);if(t)return t.str-(t.d82.sk-K[0])*K[1];
  return ser==='f1'?clamp(.9+.27*ct.q,.8,1.17):.82+.26*ct.q;}
function my84(rc,s,ct,sk){const K=drvK84(raceSer84(rc));return Math.max(.5,base84(rc,s,ct)+(sk-K[0])*K[1]);}
function expect84(rc,s,ct){const v=Math.pow(my84(rc,s,ct,sk84(s.racer.rate)),1.6),L=field84(rc,s).filter(t=>!(t.d82&&t.d82.id===ct.rep));if(!L.length)return .5;return L.reduce((a,t)=>a+1/(1+Math.exp((Math.pow(t.str,1.6)-v)/.045)),0)/L.length;}
function rateAdd84(s,rc,res,me,pos,ct){const X=s.racer,E=expect84(rc,s,ct),fin=res.filter(r=>!r.you&&!r.dnf),n=fin.length,N=res.length-1;if(!n||!me)return null;let d;
  if(me.dnf)d=/авари|ранен|обрыв|застрял|сош/.test(String(me.dnf))?-1.2:0;else{const S=fin.filter(r=>r.pos>pos).length/n;d=(n<5?9:16)*(S-E)+(pos===1?1.2:0);}
  const r0=X.rate||0;X.rate=clamp(r0+clamp(d,-7,10),0,100);return {r0,d,E,n:N};}
/* ---------- договор ---------- */
function ct84(s){const X=s&&s.racer;return on84(s)&&X.team&&X.team.ser&&X.team.y0<=s.y?X.team:null;}
function guest84(s,rc){const X=s&&s.racer,g=X&&X.guest&&(on84(s)||X.guest.x87)&&X.guest;return g&&rc&&g.key===rc.key?g:null;}   // x87 — разовая гонка в другом виде (0.86)
function deal84(s,rc){const g=guest84(s,rc);if(g)return g;const c=ct84(s);return c&&rc&&rc.y===s.y&&raceSer84(rc)===c.ser?c:null;}
function team84(n,y){const s=G;if(!on84(s)&&!(s&&s.racer&&s.racer.guest&&s.racer.guest.x87))return null;const X=s.racer,c=[X.guest,X.team].find(o=>o&&o.ser&&o.n===n);return c?{n:c.n,c:c.c,str:c.q!==undefined?.82+.3*c.q:1,mq:[c.n],from:y,to:y,ct84:c}:null;}
{const f0=racerTeamByName;racerTeamByName=function(n,y){return team84(n,y)||(on84(G)&&(y>=Y84||e84(G))&&G.racer.team&&G.racer.team.ser?null:f0.apply(this,arguments));};}
{const f0=racerDeal;racerDeal=function(s,n){const g=(on84(s)||s.racer.guest&&s.racer.guest.x87)&&s.racer.guest;return g&&g.n===n&&RACE84&&g.key===RACE84.key?g:f0.apply(this,arguments);};}
{const f0=racerWorksIn;racerWorksIn=function(rc,s){const g87=guest84(s,rc);if(!g87&&(!on84(s)||rc.y<Y84&&!(s.racer.disc==='moto')))return f0.apply(this,arguments);const d=deal84(s,rc);return d?{n:d.n,c:d.c,str:.82+.3*d.q,mq:[d.n],from:rc.y,to:rc.y,ct84:d}:null;};}
{const f0=racerStatus;racerStatus=function(rc,s){const I=injOf(s,'me');if(I){const st=f0.apply(this,arguments);if(st[2])return [`Лечение ${miDateTill(I.until)}`,'bad',false];return st;}return f0.apply(this,arguments);};}
let RACE84=null;
{const f0=racerOpenRace;racerOpenRace=function(key){RACE84=raceByKey(key);return f0.apply(this,arguments);};}
// машина и поле: вы садитесь в машину заменённого пилота
{const f0=racerRaceMd;racerRaceMd=function(s,rc){const d=RRS&&RRS.works&&deal84(s,rc);if(!d)return f0.apply(this,arguments);const e=tmpl84(rc,s,d);return Object.assign({},e?e.md:aiCarMd(rc.y,d.n),{name:`${d.n} ${rc.y}`,paint:e?e.color:'#2b2320'});};}
let TMP84={k:'',e:null},FULL84=0;
function tmpl84(rc,s,d){const k=rc.key+'|'+d.n;if(TMP84.k===k)return TMP84.e;FULL84=1;let L=[];try{L=raceField(rc,s,0,[]);}catch(e){errQuiet(e);}finally{FULL84=0;}
  const e=L.find(x=>x.drvId===d.rep)||L.find(x=>x.name===d.n&&!x.priv)||L.find(x=>!x.priv)||null;TMP84={k,e};return e;}
{const f0=raceField;raceField=function(rc,s,nTeam){const L=f0.apply(this,arguments);try{if(FULL84||!nTeam||!on84(s)&&!guest84(s,rc))return L;const d=deal84(s,rc);if(!d)return L;let i=L.findIndex(e=>e.drvId===d.rep);
  if(i<0){for(let j=L.length-1;j>=0;j--)if(L[j].name===d.n&&L[j].drvId!==d.mate){i=j;break;}}if(i<0&&L.length>10)i=L.length-1;return i<0?L:L.filter((_,j)=>j!==i);}catch(e){errQuiet(e);return L;}};}
{const f0=racerEntryCar;racerEntryCar=function(s,setup){const rc=setup.rc,e=setup.entries[0],d=e.works&&deal84(s,rc);if(!d)return f0.apply(this,arguments);const X=s.racer,sk=eff84(X),drive=setup.mode==='drive',T=tmpl84(rc,s,d);
  let pw=Math.pow(my84(rc,s,d,drive?.86:sk),1.6)*teamBoost({n:d.n,c:d.c,mq:[d.n],str:1},rc)*DIF().race;if((rc.ser81||rc.id==='indy')&&!(setup.mode==='calc'))pw=Math.pow(pw,.45);
  const o={you:true,works:d.n,name:d.n,label:e.md.name,drvName:drive?'Вы':X.name,drvId:'me',sk,md:e.md,prep:e.prep,tyre:e.tyre,gear:e.gear,color:T?T.color:e.md.paint,num:7,player:drive,tc:d.c,pw,relK:Math.pow(.9+.2*d.q,.6),pitK:1};if(T&&T.spec)o.spec=T.spec;return o;};}
/* ---------- расчёт без заезда ---------- */
function calc84(setup){const s=G,X=s.racer,rc=setup.rc,d=deal84(s,rc),len=rc.km*1000,rnd=Math.random,dT=dnfTarget(rc.y,rc.t)*(['road','rally','endurance'].includes(rc.t)?1.6:.9),MECH=['мотор','коробка','зажигание','подвеска','тормоза','шины'];
  const ac=rc.y>=1925?dnfPair82(rc.y,rc.t):[1,.2],pc=ac[1]/(ac[0]+ac[1]),why=()=>rnd()<pc?'авария':pick(MECH),L=[],hwT=field84(rc,s),hw=d?null:histWinnerTeam(rc,hwT);
  raceField(rc,s,1,['me']).forEach(e=>{const str=Math.pow(e.relK||1,1/.6),p=e.priv?privPerf(e,rc):(e.pw||1)*(hw&&hw.d82&&e.drvName===hw.d82.n?hwK82(hw):1);L.push({e,v:p*(.92+rnd()*.16),dnf:rnd()<dT*clamp(1.4-.4*str,.6,1.3)?why():null});});
  const me=racerEntryCar(s,setup),sk=d?eff84(X):clamp(X.sk+(typeof skRace84==='function'?skRace84(X,rc):0),.4,1);let inj=null;const own=setup.entries[0].works,q=own?Math.pow(.9+.2*(d?d.q:.5),1):(me.relK||1);let dnf=rnd()<dT*clamp(1.5-.5*q,.6,1.5)?why():null;
  if(dnf==='авария'&&rnd()<clamp(.34*injEra80(rc.y),.05,.4)){const r=rnd(),sev=r<.4?1:r<.85?2:3;inj={sev,months:sev===1?0:sev===2?1+Math.floor(rnd()*3):5+Math.floor(rnd()*6),retire:false,txt:pick(INJ_TXT[sev]),kind:'hit'};}
  L.push({me:1,e:me,v:(own?(me.pw||1)*(d?1:perfK81(.75,sk)):typeof ownPerf84==='function'?ownPerf84(s,rc,me,sk):me.pw||1)*(.92+rnd()*.16),dnf,inj});
  L.sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||b.v-a.v);const top=L[0],t0=len/Math.max(8,aiTopSpeed(rc.y)*.6*(CAR84[rc.ser81]?Math.cbrt(CAR84[rc.ser81].P/CAR84[rc.ser81].kd):1));
  const res=L.map((o,i)=>({pos:i+1,cls:'car',name:o.me?me.name:o.e.name,drv:o.me?X.name:o.e.drvName,you:!!o.me,player:false,label:o.e.label,fin:o.dnf?null:t0*Math.pow(top.v/Math.max(1e-6,o.v),rc.y>=Y84?.14:.35),dnf:o.dnf,md:o.me?me.md:null,drvId:o.me?'me':o.e.drvId||null,tc:o.e.tc,num:o.e.num||i+1,prep:o.e.prep,punct:0,priv:o.e.priv||0,pmy:0,inj:o.inj||null,mInj:null,dmg:o.dnf==='авария'?60:0,works:o.me?me.works:'',stops:[]}));
  return {res,info:{len,quit:false,calc:1}};}
{const f0=startRace;startRace=function(setup){if(setup&&setup.mode==='calc'&&G&&G.mode==='racer'&&!setup.rc.match&&!setup.rc.dx){const C=calc84(setup);racerResults(setup.rc,C.res,'sim',C.info);return;}return f0.apply(this,arguments);};}
// тихий расчёт: гонки договора, на которые вы не поехали сами, — в конце месяца
let Q84=0;
{const q=(n,f)=>function(){return Q84?undefined:f.apply(this,arguments);};openRaceResult=q('r',openRaceResult);celebrate=q('c',celebrate);showPaper=q('p',showPaper);save=q('s',save);render=q('n',render);flushToasts=q('f',flushToasts);}
function auto84(s){const c=ct84(s);if((!c&&!s.racer.guest)||injOf(s,'me'))return 0;let n=0;
  RACES.filter(rc=>rc.y===s.y&&rc.m===s.m&&deal84(s,rc)&&!s.raceDone[rc.key]&&!(s.cres&&s.cres[rc.key])&&!raceWarBlocked(rc,s)).forEach(rc=>{if(injOf(s,'me'))return;if(run84(s,rc,1))n++;});return n;}
function run84(s,rc,quiet){const st=racerStatus(rc,s);if(!st[2])return false;const d=deal84(s,rc),w=!!d;RACE84=rc;const md0=RRS;RRS={key:rc.key,works:w?d.n:'',prep:w?aiPrep(rc):s.racer.car&&s.racer.car.prod?1:2,tyre:'soft',gear:0,mode:'calc'};
  const md=racerRaceMd(s,rc),setup={rc,mode:'calc',racer:1,entries:[{drv:'me',md,prep:RRS.prep,tyre:'soft',gear:0,works:RRS.works}]};if(!w){const cs=racerCosts(rc,s);if(s.cash<cs.total){RRS=md0;return false;}s.cash-=cs.total;}
  const sm=racerStartMoney(rc,s);if(sm&&!w){s.cash+=sm;s.racer.earn+=sm;}RRS=md0;const h=evHold,q=Q84;if(quiet)Q84=1;try{startRace(setup);}finally{Q84=q;if(quiet)evHold=h;}return true;}
/* ---------- итог гонки: слава по ступени, оценка, напарник, травма ---------- */
function fameK84(s,rc){if(!on84(s))return 1;const S=SR84[raceSer84(rc)];return S?[.2,.2,.4,.75,1][Math.round(clamp(S.lv,1,4))]:.7;}
function res84(s,rc,res,me,pos,lines){const X=s.racer;
  if(on84(s)){const d=deal84(s,rc);if(d){const R0=rateAdd84(s,rc,res,me,pos,d);if(R0){const ex=Math.max(1,Math.round((1-R0.E)*R0.n)+1);lines.push(`Для этой машины ждали ${ex}-е место. Оценка пилота: ${Math.round(R0.r0)} → ${Math.round(X.rate)}.`);}
    const mt=res.find(r=>r.drvId&&r.drvId===d.mate&&!r.you);if(mt&&me){const v=X.vs=X.vs&&X.vs.y===s.y&&X.vs.id===d.mate?X.vs:{y:s.y,id:d.mate,n:mt.drv,a:0,b:0},win=!me.dnf&&(mt.dnf||me.pos<mt.pos),both=me.dnf&&mt.dnf;if(!both){if(win)v.a++;else v.b++;}lines.push(`Напарник ${mt.drv} — ${mt.dnf?'сход':mt.pos+'-е место'}; счёт сезона ${v.a} : ${v.b}.`);}
    if(d.key)X.guest=null;}}
  // травма: худшее, что бывает с пилотом игрока (слово автора 26 декабря), — лечение на срок; карьеру она не обрывает
  const I=me&&me.inj;if(I&&I.sev>=2){const until=mi(s)+Math.max(1,I.months)+(I.retire?4:0);s.inj=s.inj||{};s.inj.me={until,sev:I.sev,txt:I.txt,race:rc.name};X.injN=(X.injN||0)+1;lines.push(`Травма: ${I.txt}. Лечение ${miDateTill(until)}.`);
    pushEvent({kicker:'Больница',own:1,title:`${X.name} ранен: ${I.txt}`,deck:`Авария в гонке «${rc.name}» · лечение ${miDateTill(until)}`,text:`Врачи обещают, что вы вернётесь. ${miDateTill(until).replace(/^д/,'Д')} за руль нельзя: гонки идут без вас${X.team?`, в машине ${X.team.n} — запасной пилот. Жалованье на время лечения — половина`:''}.`,choices:[['Лечиться','ok']]},true);}
  else if(I)lines.push(`Ушиб: ${I.txt} — к следующей гонке пройдёт.`);}
/* ---------- таблица сезона ---------- */
const PT84=(ser,y,p)=>ser==='nascar'||ser==='lm_84'?(p<=6?175-5*(p-1):p<=11?150-4*(p-6):Math.max(34,130-3*(p-11))):ser==='champ'&&y>=1979||ser==='irl'?[20,16,14,12,10,8,6,5,4,3,2,1][p-1]||0:(ser==='f1'&&y>=1991?[10,6,4,3,2,1]:ser==='f1'&&y<1960?[8,6,4,3,2]:ser==='f1'&&y<1961?[8,6,4,3,2,1]:[9,6,4,3,2,1])[p-1]||0;
{const f0=dchRecord;dchRecord=function(s,rc,rows){try{const ser=s&&s.mode==='racer'&&raceSer84(rc);if(ser&&(ser==='f1'||s.reg81&&s.reg81[rc.y]&&s.reg81[rc.y][ser])){const B=s.tb84=s.tb84||{},k=ser+'|'+rc.y,T=B[k]=B[k]||{r:[],d:{}};if(!T.r.includes(rc.key)){T.r.push(rc.key);const seen=new Set();
    rows.forEach((o,i)=>{if(!o.n)return;const id=o.mine?'me':o.id||'~'+o.n;if(seen.has(id))return;seen.add(id);const x=T.d[id]=T.d[id]||{n:o.n,mq:'',p:0,w:0,pd:0,s:0};x.s++;if(o.mq)x.mq=o.mq;if(!o.dnf||ser==='nascar'||ser==='lm_84')x.p+=PT84(ser,rc.y,i+1);if(!o.dnf&&i===0)x.w++;if(!o.dnf&&i<3)x.pd++;});}}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
function table84(s,ser,y){const T=s.tb84&&s.tb84[ser+'|'+y];return T?Object.keys(T.d).map(k=>Object.assign({k,me:k==='me'},T.d[k])).sort((a,b)=>b.p-a.p||b.w-a.w||b.pd-a.pd||a.s-b.s):[];}
/* ---------- предложения ---------- */
// где пилота знают: свои национальные серии — дома; юниорские — всем; мировые — всем
function open84(s,ser,y){const S=SR84[ser],c=s.racer.nat;if(!serOn84(ser,y))return false;if(!S.reg)return true;if(S.reg===c)return true;if(ser==='lm_84')return false;return (s.racer.rate||0)>=(S.reg==='us'?38:30);}
function hist84(s,y){const st=(s.racer.start&&s.racer.start.y)||y;return y-st;}
function picks84(s,y,opt){opt=opt||{};const X=s.racer,r=(X.rate||0)-Math.max(0,age84(s)-40)*2,cur=X.team&&X.team.ser?X.team:null,L=[];
  Object.keys(SR84).forEach(ser=>{if(!open84(s,ser,y))return;seats84(ser,y).forEach(o=>{if(cur&&o.n===cur.n&&o.ser===cur.ser)return;const over=r-o.need;if(over<-3)return;if(opt.better&&cur&&o.need<cur.need+6)return;
    // берут чуть выше заслуг редко; к своим землякам команды мягче; слишком слабые места не предлагают
    const fit=Math.exp(-Math.pow(Math.max(0,over)/16,2))*(over<0?.35:1)*(o.c===X.nat?1.6:1)*(SR84[ser].reg?SR84[ser].reg===X.nat?1.3:.5:1)*(cur&&cur.ser===ser?1.4:1)*(X.prev84===o.n?.6:1);L.push({o,w:Math.max(1e-4,fit)});});});
  const out=[],n=opt.n||3;while(out.length<n&&L.length){const x=wpick(L,z=>z.w);L.splice(L.indexOf(x),1);if(out.some(z=>z.n===x.o.n&&z.ser===x.o.ser))continue;if(out.filter(z=>z.ser===x.o.ser).length>=2&&L.some(z=>z.o.ser!==x.o.ser&&z.w>.15))continue;out.push(x.o);}
  if(!out.length&&!opt.better&&!opt.repl){const J=(X.nat==='us'?['lm_84','f3_84']:['f3_84','lm_84']).filter(k=>serOn84(k,y))[0];if(J)out.push(...seats84(J,y).sort((a,b)=>a.need-b.need).slice(0,2));}
  return out.sort((a,b)=>b.need-a.need).map(o=>{const lead=r>=need84(4,.4)?1:(sk84(r)>=(o.topSk||.8)-.02?1:0),yrs=opt.repl?1:o.need>=60&&Math.random()<.35?2:1;return Object.assign({},o,{y0:y,yTo:y+yrs-1,lead,sal:pay84(s,o),sh:SR84[o.ser].lv>=3?.25:.4,bonus:rnd84(pay84(s,o)*.6),until:(y+yrs-1895)*12+1});});}
function seatTxt84(o){return `${o.n} · ${serName84(o.ser,o.y0||o.y)} · ${o.lead?'первый номер':o.lone?'единственный пилот':'второй номер'}${o.mateN&&!o.lead?` к ${o.mateN}`:''}`;}
function carTxt84(q){return q>=.9?'лучшая машина серии':q>=.6?'сильная машина':q>=.3?'средняя машина':'слабая машина';}
function offer84(s,y,opt){opt=opt||{};const X=s.racer,cur=X.team&&X.team.ser?X.team:null,L=picks84(s,y,opt);if(!L.length)return false;X.offers=L;const ch=L.map((o,i)=>[`${o.n} — ${money(o.sal)} в месяц`,'rx:o84:'+i]);
  let stay=null;if(cur&&!opt.repl&&cur.yTo<y){const S0=seats84(cur.ser,y).filter(o=>o.n===cur.n).sort((a,b)=>Math.abs(a.q-cur.q)-Math.abs(b.q-cur.q))[0];if(S0&&serOn84(cur.ser,y)&&(X.rate||0)>=S0.need-9){stay=Object.assign({},S0,{y0:y,yTo:y,lead:cur.lead,sal:pay84(s,S0),sh:cur.sh,bonus:rnd84(pay84(s,S0)*.6),until:(y+1-1895)*12+1});X.stay84=stay;ch.unshift([`Остаться в ${cur.n} — ${money(stay.sal)} в месяц`,'rx:o84:stay']);}}
  if(cur&&(opt.repl||cur.yTo>=y))ch.push(['Отказаться','rx:o84:no']);else if(cur&&!opt.now)ch.push(['Подождать до зимы','rx:o84:no']);
  const fee=cur&&cur.yTo>=y?rnd84(cur.sal*3):0;X.fee84=fee;
  pushEvent({kicker:'Контракты',own:1,title:opt.title||(cur?`Место на ${y} год`:`${X.name}: место на ${y} год`),deck:opt.deck||`Оценка пилота — ${Math.round(X.rate||0)} из 100`,
    text:(stay?`${seatTxt84(stay)} — ${carTxt84(stay.q)}. Ваша команда хочет продолжать.\n`:'')+L.map(o=>`${seatTxt84(o)} — ${carTxt84(o.q)}, до конца ${o.yTo} года, доля призов ${Math.round(o.sh*100)}%, ${money(o.bonus)} за победу.${o.repN&&!opt.now?` Место, на котором в истории был ${o.repN}.`:''}`).join('\n')+(fee?`\nДоговор с ${cur.n} ещё действует: отступные — ${money(fee)}, их платите вы.`:'')+(opt.tail?'\n'+opt.tail:''),choices:ch},true);return true;}
function sign84(s,o,now){const X=s.racer,c=Object.assign({},o,{from:mi(s)});delete c.y;if(now||c.y0<=s.y){if(X.team)X.teamsBefore.push(X.team.n);X.prev84=X.team?X.team.n:'';X.team=c;X.job=null;}else X.next=c;
  addLog(`Договор с ${c.n} (${serName84(c.ser,c.y0)}) ${c.y0===c.yTo?`на ${c.y0} год`:`на ${c.y0}–${c.yTo} годы`}: ${money(c.sal)} в месяц.`,'good');pendingToasts.push('🤝 '+c.n+' · '+serName84(c.ser,c.y0));inject84(s);}
{const f0=racerResolve;racerResolve=function(s,key){const X=s.racer,m=/^rx:o84:(\w+)$/.exec(key||'');if(key==='rx:peace'){peace84(s);return false;}
  if(key==='rx:g84'&&X.gOff){X.guest=X.gOff;X.gOff=null;const rc=raceByKey(X.guest.key);addLog(`Разовый договор: ${X.guest.n}, «${rc?rc.name:''}».`,'good');return false;}
  if(!m)return f0.apply(this,arguments);if(m[1]==='stay'&&X.stay84){sign84(s,X.stay84);}else if(m[1]!=='no'){const o=(X.offers||[])[+m[1]];if(o){if(X.fee84>0){s.cash-=X.fee84;addLog(`Отступные ${X.team.n}: ${money(X.fee84)}.`);}if(X.fee84>0&&o.y0>s.y)X.team.yTo=s.y;sign84(s,o,o.y0<=s.y);}}
  X.offers=[];X.stay84=null;X.fee84=0;return false;};}
/* ---------- реклама: по эпохам ---------- */
const SP84=[['Castrol','масло',1909,1999],['Shell','бензин',1912,1999],['KLG','свечи',1913,1949],['Lodge','свечи',1910,1949],['BP','бензин',1950,1999],['Champion','свечи',1950,1999],['Dunlop','шины',1907,1977],['Firestone','шины',1950,1974],['Goodyear','шины',1965,1999],['STP','присадки',1965,1995],['Heuer','часы',1969,1999],['Marlboro','табак',1971,1999],['Camel','табак',1972,1999],['Nordica','одежда',1974,1990],['Bell','шлемы',1968,1999],['Coca-Cola','напитки',1970,1999],['Budweiser','пиво',1980,1999],['Hugo Boss','одежда',1984,1999]];
function spons84(s){const X=s.racer,t=mi(s);if((X.spons||[]).length>=3||X.fame<15||t-(X.spT??-99)<5||Math.random()>.1)return;const L=SP84.filter(x=>x[2]<=s.y&&x[3]>=s.y&&!(X.spons||[]).some(o=>o.n===x[0]));if(!L.length)return;const x=pick(L);X.spT=t;
  const yr=top84(s.y)*.12*Math.pow(X.fame/100,1.7),pay=rnd84(Math.max(racerLiving(s)*.3,yr/12)),win=rnd84(pay*.8),o={n:x[0],what:x[1],pay,win,until:t+12};X.spOffer=o;
  pushEvent({kicker:'Реклама',title:`${x[0]} предлагает контракт`,deck:`${money(pay)} в месяц и ${money(win)} за каждую победу · на год`,text:`Фирма ${x[0]} (${x[1]}) хочет ваше имя в рекламе${s.y>=1968?' и надпись на шлеме и комбинезоне':''}. Чем громче имя, тем дороже контракт.`,choices:[['Подписать','rx:spon'],['Отказаться','rx:no']]},true);}
/* ---------- приглашение на одну гонку ---------- */
function guestOffer84(s){const X=s.racer,m=s.m+1;if(m>11||X.guest||(X.rate||0)<42)return false;const c=ct84(s),L=RACES.filter(r=>r.y===s.y&&r.m===m&&/^(lemans|indy|daytona24|sebring|targa)$/.test(r.id)&&!deal84(s,r)&&!raceWarBlocked(r,s));if(!L.length||Math.random()>.45)return false;const rc=pick(L),ser=raceSer84(rc);if(!SR84[ser])return false;
  if(c&&rounds84(c.ser,s.y).some(r=>r.m===m&&Math.abs((+String(raceDay80(r)).split(' ')[0]||15)-(+String(raceDay80(rc)).split(' ')[0]||15))<3))return false;
  const S=seats84(ser,s.y).filter(o=>(X.rate||0)>=o.need-2).sort((a,b)=>b.need-a.need)[0];if(!S)return false;const pay=rnd84(Math.max(racerLiving(s)*3,pay84(s,S)*1.2));X.gOff=Object.assign({},S,{key:rc.key,sh:.3,sal:0,bonus:pay});
  pushEvent({kicker:'Приглашение',own:1,title:`${S.n} зовёт на «${rc.name}»`,deck:`Одна гонка · ${carTxt84(S.q)} · ${money(pay)} за победу и 30% приза`,text:`Команде ${S.n} нужен пилот на «${rc.name}» в ${MONTHS_P[rc.m]}.${c?` ${c.n} не против: в эти дни своей гонки нет.`:''}`,choices:[['Поехать','rx:g84'],['Отказаться','rx:no']]},true);return true;}
/* ---------- возраст ---------- */
function age84(s){const X=s.racer;if(!X.by84)X.by84=(X.start?X.start.y:s.y)-(X.id==='custom'?21:23);return s.y-X.by84;}
/* ---------- месяц и год ---------- */
{const f0=racerOffers;racerOffers=function(s){if(!on84(s))return f0.apply(this,arguments);const X=s.racer;if(s.pending.length||s.over)return;
  if(X.guest&&(()=>{const r=raceByKey(X.guest.key);return !r||r.y<s.y||r.y===s.y&&r.m<s.m;})())X.guest=null;
  if(!X.team&&s.m<=10){if(injOf(s,'me'))return;offer84(s,s.y,{now:1,n:3});return;}
  if(s.m===9&&!X.next&&X.team){if(X.team.yTo<=s.y){offer84(s,s.y+1,{});return;}if(Math.random()<.5&&offer84(s,s.y+1,{better:1,n:2,title:'Предложение перейти'}))return;}
  if(s.m===11&&!X.next&&X.team&&X.team.yTo<=s.y){offer84(s,s.y+1,{});return;}
  // среди сезона: замена травмированному или уволенному
  if(s.m>=3&&s.m<=7&&X.team&&!X.next&&t84(s)-(X.replT||-99)>=9&&Math.random()<.05){const o=picks84(s,s.y,{better:1,n:1,repl:1});if(o.length){X.replT=t84(s);if(offer84(s,s.y,{better:1,n:1,repl:1,title:'Срочная замена',tail:'Место освободилось среди сезона.'}))return;}}
  if(guestOffer84(s))return;spons84(s);};}
function t84(s){return mi(s);}
{const f0=racerStep;racerStep=function(s){if(!s||s.over||s.pending.length)return f0.apply(this,arguments);const X=s.racer;
  if(on84(s)){try{auto84(s);}catch(e){console.warn('auto84',e);}if(s.pending.length){render();return true;}
    if(X.team&&X.team.ser)X.team.until=(X.team.yTo+1-1895)*12+1;if(injOf(s,'me')&&X.team)s.cash-=Math.round(X.team.sal/2);}
  const y0=s.y,r=f0.apply(this,arguments);try{injMe84(s);if(s.y===Y84&&y0<Y84&&s.racer.disc!=='moto')enter84(s);}catch(e){console.warn('step84',e);}return r;};}
function injMe84(s){const o=s.inj&&s.inj.me;if(o&&o.until<=mi(s)){delete s.inj.me;addLog('Врачи разрешили гонки: вы снова в строю.','good');}}
function enter84(s){const X=s.racer;if(X.rate===undefined)X.rate=clamp(X.fame*.75+X.wins*.4,0,80);if(X.team&&!X.team.ser){addLog(`Контракт с ${X.team.n} закончился: теперь команды набирают пилотов по сериям.`,'hist');X.teamsBefore.push(X.team.n);X.team=null;}X.job=null;inject84(s);if(!s.pending.length&&!s.over)offer84(s,s.y,{now:1,n:3});}
{const f0=racerSeasonTick;racerSeasonTick=function(s){const r=f0.apply(this,arguments);try{if(s.m===0&&(s.y>Y84||s.racer&&s.racer.disc==='moto')&&s.mode==='racer')year84(s,s.y-1);}catch(e){console.warn('year84',e);}return r;};}
function year84(s,y){const X=s.racer,c=X.team&&X.team.ser?X.team:null;if(c&&X.y84!==y){X.y84=y;const T=table84(s,c.ser,y),i=T.findIndex(r=>r.me),r=i>=0?T[i]:null,pl=i+1,E={y,ser:c.ser,n:c.n,pl,p:r?r.p:0,w:r?r.w:0,pd:r?r.pd:0,s:r?r.s:0,q:c.q,r:Math.round(X.rate),vs:X.vs&&X.vs.y===y?[X.vs.a,X.vs.b,X.vs.n]:null};
    (X.seas=X.seas||[]).push(E);if(r)addLog(`${serName84(c.ser,y)}, ${y} год: ${pl}-е место в чемпионате, ${r.w} ${plural(r.w,'победа','победы','побед')}.`,pl===1?'good':'hist');
    const lv=SR84[c.ser].lv;if(pl===1&&r&&r.s>=Math.min(3,T.length)){const nm=`${serName84(c.ser,y)}: чемпион ${y} года`;s.titles.push({y,id:'d84',name:nm,w:lv>=4?1:lv>=3?.5:.15});X.fame=clamp(X.fame+[2,3,6,12,20][Math.round(lv)],0,100);X.rate=clamp(X.rate+[2,5,6,6,5][Math.round(lv)],0,100);X.ttl=(X.ttl||0)+1;
      try{trophyAdd(s,{kind:'cup',title:nm,sub:`${X.name} · ${c.n}`,story:`${X.name} — чемпион ${y} года: ${r.w} ${plural(r.w,'победа','победы','побед')} за сезон.`,key:'d84|'+c.ser+y,y,m:11});}catch(e){errQuiet(e);}
      pushEvent({kicker:'Чемпион',own:1,title:`${X.name} — чемпион!`,deck:nm,text:`${serName84(c.ser,y)}, ${y} год: ${r.p} ${word82(r.p,'очков')}, ${r.w} ${plural(r.w,'победа','победы','побед')} на машине ${c.n}.${T[1]?` Второй — ${T[1].n}.`:''}`,choices:[['Дальше','ok']]},true);}}
  Object.keys(s.tb84||{}).forEach(k=>{if(+k.split('|')[1]<s.y-1)delete s.tb84[k];});
  const a=age84(s);if(a>=42)X.rate=Math.max(0,X.rate-1);
  if(X.next&&X.next.y0<=s.y){if(X.team)X.teamsBefore.push(X.team.n);X.prev84=X.team?X.team.n:'';X.team=X.next;X.next=null;addLog(`Новый сезон — за ${X.team.n}.`,'hist');}
  else if(c&&c.yTo<s.y){X.teamsBefore.push(c.n);X.prev84=c.n;X.team=null;}
  else if(c){const S=seats84(c.ser,s.y).filter(o=>o.n===c.n).sort((p,q)=>Math.abs(p.q-c.q)-Math.abs(q.q-c.q))[0];if(S&&serOn84(c.ser,s.y))Object.assign(c,{q:S.q,need:S.need,rep:S.rep,repN:S.repN,mate:S.mate,mateN:S.mateN});else{addLog(`${c.n} больше не выступает: договор прекращён.`,'hist');X.teamsBefore.push(c.n);X.team=null;}}
  if(X.teamsBefore.length>1)X.teamsBefore=X.teamsBefore.filter((n,i,L)=>i===0||n!==L[i-1]);inject84(s);}
/* ---------- война: дождаться мира ---------- */
function peace84(s){const X=s.racer,w1=s.y<1930;if(X.team)X.teamsBefore.push(X.team.n);X.team=null;X.job=null;X.spons=[];s.y=w1?1919:1946;s.m=1;s.cash=Math.max(s.cash,Math.round(1500*cpi(s)/50)*50);X.fame*=.7;try{racerSeasonTick(s);}catch(e){errQuiet(e);}addLog(w1?'Война окончена: гонки возвращаются.':'Мир: первые гонки 1946 года — на довоенных машинах.','hist');}
{const f0=racerNews;racerNews=function(s){f0.apply(this,arguments);if(s.pending.length||s.over)return;const X=s.racer,us=X.nat==='us';if((s.y===1939&&s.m>=8&&!us||s.y===1941&&s.m===11||s.y>=1940&&s.y<1945&&!us)&&!s.seen.rxWar2){s.seen.rxWar2=1;
  pushEvent({kicker:'Война!',title:us?'Америка вступила в войну: гонки запрещены':'В Европе война: гонок не будет',deck:'Гонщики уходят в армию, авиацию и на военные заводы',text:'До мира больших гонок не будет. Можно жить дальше месяц за месяцем — или сразу перейти в 1946 год, к первым послевоенным стартам.',choices:[['Дождаться мира: 1946 год','rx:peace'],['Жить дальше','ok']]},true);}};}
/* ---------- начало карьеры ---------- */
{const f0=racerNew;racerNew=function(id,c,y,name,diff){const R0=RACERS[id]||RACERS.custom,late=!R0.y&&+y>1925;if(!late){f0.apply(this,arguments);return;}
  const h=RACERS.custom.y;RACERS.custom.y=clamp(+y,1926,1995);try{f0.call(this,'custom',c,RACERS.custom.y,name,diff);}finally{RACERS.custom.y=h;}
  const s=G,X=s.racer;X.pk=.9;if(s.y>=Y84){X.rate=6;X.sk=.66;inject84(s);s.log=s.log.filter(l=>!/первую машину/.test(l.t||l.text||''));}};}
// мир до дебюта: для рейтинга хватает последних пятнадцати лет
{const f0=racerSeed;racerSeed=function(s){if(s.y<=1930)return f0.apply(this,arguments);const y0=s.y,L=RACES.filter(r=>r.y<y0-15);const K=new Set(L);s.cres=s.cres||{};const all=RACES.slice();RACES.length=0;all.forEach(r=>{if(!K.has(r)&&!r.ser81)RACES.push(r);});try{return f0.apply(this,arguments);}finally{RACES.length=0;all.forEach(r=>RACES.push(r));}};}
{const f0=racerIntro;racerIntro=function(s){if(!on84(s))return f0.apply(this,arguments);const X=s.racer;offer84(s,s.y,{now:1,n:3,title:`${X.name} выходит на старт`,deck:`${COUNTRIES[X.nat].city}, ${MONTHS_N[s.m]} ${s.y} · ${age84(s)} ${plural(age84(s),'год','года','лет')} · в кармане ${money(s.cash)}`,
  tail:'Команда даёт машину. Газеты и хозяева команд смотрят не на место, а на то, чего вы добились на такой машине и против напарника. Осенью — новые предложения: чем выше оценка, тем сильнее команды.'});};}
Object.assign(RX_ERA,{1931:'Гран-при без границ',1950:'первый чемпионат мира',1960:'мотор сзади',1968:'антикрылья',1977:'граунд-эффект',1985:'турбо',1994:'безопасность'});
/* ---------- кнопки ---------- */
Object.assign(ACT,{rxCalc:d=>{const s=G,rc=raceByKey(d.k);if(!rc||R||s.pending.length)return;stopAuto();if(!run84(s,rc,0))toast('Сейчас нельзя');},
  rxEnd84:()=>{const s=G;if(!s||s.over||!confirmOnce('rxEnd84','Нажмите ещё раз: завершить карьеру'))return;s.over=true;addLog(`${s.racer.name} завершил карьеру.`,'hist');racerFinal(s);save();render();},
  rxOff84:()=>{const s=G;if(!s||s.pending.length||s.racer.team)return;offer84(s,s.y,{now:1,n:3});save();render();}});
// машины поддерживающих серий: мотор в полтора-два с половиной раза слабее «взрослого», машина легче; одна мера для всех на старте
const CAR84={f3_84:{P:.33,kg:.7,kd:1},f2_84:{P:.6,kg:.88,kd:1.05},lm_84:{P:.85,kg:1,kd:1}};
{const f0=carStats;carStats=function(md){const r=f0.apply(this,arguments);const K=md&&md.g84&&CAR84[md.g84];if(!K||!r)return r;const o=Object.assign({},r),v=Math.cbrt(K.P/K.kd);o.P=r.P*K.P;o.kg=Math.round(r.kg*K.kg);o.kd=r.kd*K.kd;['hp','hpr','hpT'].forEach(k=>{if(o[k]>0)o[k]=o[k]*K.P;});['vmax','top'].forEach(k=>{if(o[k]>0)o[k]*=v;});['t60','a60','t100','acc'].forEach(k=>{if(o[k]>0)o[k]*=K.kg/K.P*.75;});return o;};}
{const f0=raceField;raceField=function(rc){const L=f0.apply(this,arguments);if(rc&&CAR84[rc.ser81])L.forEach(e=>{if(e&&e.md)e.md=Object.assign({},e.md,{g84:rc.ser81});});return L;};}
// призы поддерживающих и национальных серий — доля приза большой гонки
const PRZ84={f3_84:.06,f2_84:.18,lm_84:.08};
{const f0=racePrize;racePrize=function(r){const v=f0.apply(this,arguments),k=r&&PRZ84[r.ser81];return k?Math.max(100,Math.round(v*k/50)*50):v;};}
{const f0=hostName;hostName=function(c){const r=f0.apply(this,arguments);return r===c&&HN84[c]?HN84[c]:r;};}
const HN84={nl:'Нидерланды',se:'Швеция',at:'Австрия',pt:'Португалия',hu:'Венгрия',sm:'Сан-Марино',lu:'Люксембург',ca:'Канада',mx:'Мексика',br:'Бразилия',ar:'Аргентина',au:'Австралия',za:'ЮАР',jp:'Япония',ma:'Марокко',dk:'Дания',fi:'Финляндия',no:'Норвегия',pl:'Польша',cz:'Чехословакия',ie:'Ирландия',nz:'Новая Зеландия',kr:'Корея',mo:'Макао',eu:'Европа'};
