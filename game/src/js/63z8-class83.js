/* ===== 0.83 (ТЗ 83.8): КЛАССЫ В ГОНКАХ НА ВЫНОСЛИВОСТЬ =====
   Замер на партии автора («Форд», июль 1968, Себринг): серийный «Мустанг» выезжал на 680 л. с., 928 кг и 401 км/ч, прототипы соперников — 540 л. с. и 330 км/ч.
   Как было: «Мустанги» 1968 года ехали в своём классе — туринг; первые два места в Себринге заняли прототипы Porsche.
   1. Класс машины: прототипы (P) — поле серии; спортивные (S) — суперкары вроде GT40; GT — спортивные серийные; туринг (T) — остальные.
   2. Мощность, вес, шина и скорость серийной машины — в пределах класса и года (туринг — TOUR82, GT — GT83, спортивные — потолок скорости). Числа — оценка.
   3. В поле есть соперники класса GT и туринга; победа в классе — свой приз, слава, спрос на модель и строка в итогах. */
const GT83={kW:[[1953,150],[1960,200],[1964,235],[1968,300],[1974,330],[1985,380],[1995,440]],kg:[[1953,900],[1962,950],[1968,1050],[1975,1080],[1990,1100]],grip:[[1953,1.05],[1960,1.15],[1968,1.35],[1976,1.6],[1990,1.75]],v:[[1953,235],[1962,270],[1968,290],[1976,300],[1990,310]]};
const SPV83=[[1953,265],[1960,285],[1964,310],[1967,345],[1971,365],[1980,350],[1989,390],[1995,350]];   // наибольшая скорость спортивной машины, км/ч
const CLN83={P:'прототипы',S:'спортивные',GT:'GT',T:'туринг'},CLP83={T:.55,GT:.68,S:.98};
// гонки, где считаются классы: выносливость и чемпионат спортивных машин с 1953 года, кольцо
function enRc83(rc){return !!(rc&&rc.y>=1953&&!rc.match&&!rc.dx&&!rc.rec&&(rc.t==='endurance'||rc.ser81==='wsc'||rc.ser81==='imsa')&&(!rc.cls81||rc.cls81==='gt'));}
function enCls83(md,rc){if(!md)return 'P';if(md.ecl83)return md.ecl83;if(isMoto(md))return '';let g='';try{g=segOf(md);}catch(e){errQuiet(e);}return g==='exo'?'S':g==='sport'?'GT':'T';}
function enLim83(cl,y){return cl==='T'?{kW:tab82(TOUR82.kW,y),kg:tab82(TOUR82.kg,y),v:tab82([[1953,170],[1962,205],[1968,245],[1980,255],[1995,270]],y)}:cl==='GT'?{kW:tab82(GT83.kW,y),kg:tab82(GT83.kg,y),v:tab82(GT83.v,y)}:cl==='S'?{v:tab82(SPV83,y)}:null;}
// ---------- поле: соперники класса GT и туринга ----------
const GTB83=[['Porsche',1953],['Ferrari',1956],['Shelby',1963,1966],['Chevrolet',1958],['Jaguar',1961,1966],['BMW',1975],['Lancia',1970,1978]],TB83=[['Alfa Romeo',1953],['BMW',1965],['Volvo',1960,1967],['Lancia',1960,1972],['Ford',1964],['Mazda',1978]];
let ENF83={k:'',m:{}};
{const f0=raceField;raceField=function(rc,s){const L=f0.apply(this,arguments);if(!enRc83(rc))return L;try{const m={},hw=histWinnerTeam(rc,fieldTeams(rc,s,0)),M=L.filter(e=>e&&!e.you&&!e.priv&&e.cls!=='moto'&&e.md),q=M.filter(e=>!hw||e.name!==hw.n).sort((a,b)=>(a.pw||1)-(b.pw||1)).slice(0,Math.min(4,Math.max(0,M.length-6)));
    q.forEach((e,i)=>{const cl=i%2?'T':'GT',B=(cl==='T'?TB83:GTB83).filter(b=>rc.y>=b[1]&&(!b[2]||rc.y<=b[2])&&!coNames88(s).some(z=>String(z).includes(b[0]))),b=B[(i>>1)%Math.max(1,B.length)];if(!b)return;
      const body=(cl==='T'?CLSB82.touring:CLSB82.gt).reduce((v,x)=>rc.y>=x[0]?x[1]:v,cl==='T'?'b34':'b35');e.name=b[0];e.label=b[0];e.md=Object.assign({},e.md,{ecl83:cl,clsb82:body,name:b[0],paint:COL82[(i*3+rc.y)%COL82.length]});e.color=e.md.paint;e.spec=1;e.ecl83=cl;if(!LIVE82)e.pw=(e.pw||1)*(CLP83[cl]+(cl==='T'?.14:.1));});
    L.forEach(e=>{if(e)m[(e.drvName||'')+'|'+(e.name||'')]=e.priv&&e.pmy&&s?enCls83(s.models.find(x=>x.id===e.pmy)):e.ecl83||'P';});ENF83={k:rc.key,m};}catch(e){errQuiet(e);}return L;};}
// ---------- живой заезд: машина класса — в пределах класса ----------
{const f0=mkRaceCar;mkRaceCar=function(e,y,trk){const c=f0.apply(this,arguments);try{const rc=trk&&trk.rc;if(!enRc83(rc)||c.cls==='moto')return c;const mine=e.you||e.pmy||e.priv,cl=e.md&&e.md.ecl83||(mine?enCls83(e.md):'P');c.ecl83=cl;if(cl==='P')return c;
    const L=enLim83(cl,rc.y),v0=c.vtop;if(L.kg&&c.m<L.kg){c.Iz*=L.kg/c.m;c.m=L.kg;}if(L.kW&&c.P>L.kW*1000)c.P=L.kW*1000*Math.pow(c.P/(L.kW*1000),.12);
    if(cl==='T')c.grip=Math.min(c.grip,tab82(TOUR82.grip,y)*tyW0_89(e.tyre));else if(cl==='GT')c.grip=Math.min(c.grip,tab82(GT83.grip,y)*tyW0_89(e.tyre));
    let v=v0;for(let i=0;i<30;i++){const f=c.kd*v*v*v+c.crr*c.m*GRAV*v-c.P,d=3*c.kd*v*v+c.crr*c.m*GRAV;v=Math.max(3,v-f/d);}const vm=L.v/3.6;if(v>vm){v=vm*Math.pow(v/vm,.15);c.kd=(c.P-c.crr*c.m*GRAV*v)/(v*v*v);}
    if(cl==='T'||cl==='GT'){const kf=(c.P-c.crr*c.m*GRAV*vm)/(vm*vm*vm);if(e.md.ecl83&&kf>0){c.kd=kf;v=vm;}c.aK82=0;}
    c.gr=c.gr.map(g=>g*v/v0);c.vtop=v;}catch(err){errQuiet(err);}return c;};}
// ---------- расчёт без показа ----------
{const f0=mgrPerf;mgrPerf=function(s,rc,e,md){const v=f0.apply(this,arguments);try{if(!enRc83(rc)||!md||isMoto(md))return v;const L=legRaceOf(s);if(L&&L.race.k&&L.race.k[rc.key])return v;const k=CLP83[enCls83(md)];return k?k<.9?Math.min(v,1.25)*k:v:v;}catch(x){errQuiet(x);return v;}};}
// ---------- итоги: зачёт классов ----------
function enResults83(rc,res){if(!enRc83(rc)||!Array.isArray(res))return null;const m=ENF83.k===rc.key?ENF83.m:{},C={};res.forEach(r=>{if(r.cls==='moto')return;const c=r.you?enCls83(r.md):m[(r.drv||'')+'|'+(r.name||'')]||'P';r.ecl83=c;(C[c]=C[c]||[]).push(r);});
  const o=[];for(const c of ['S','GT','T']){const L=(C[c]||[]).slice().sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||a.pos-b.pos),i=L.findIndex(r=>r.you&&!r.dnf);if(L.some(r=>r.you))o.push({c,n:L.length,p:i>=0?i+1:0,row:i>=0?L[i]:L.find(r=>r.you),w:L[0]});}return o;}
{const f0=raceResults;raceResults=function(rc,res,mode,info){let Z=null;const s=G;try{if(s&&s.mode!=='racer'&&enRc83(rc)){Z=enResults83(rc,res);(Z||[]).forEach(z=>{const abs=z.row.pos;if(z.p!==1||z.c==='S'||abs<=1||z.n<2)return;z.prize=Math.round(racePrize(rc)*.35/10)*10;s.cash+=z.prize;try{rbudAdd(s,0,z.prize);}catch(e){errQuiet(e);}
      s.rep=clamp(s.rep+(rc.major?3:1.5)*bn('raceRep'),0,100);const md=z.row.md&&s.models.find(m=>m.id===z.row.md.id);if(md)md.raceBoost=Math.max(md.raceBoost||0,mi(s)+(rc.major?5:3));
      s.clw83=(s.clw83||0)+1;addLog(`«${rc.name}»: победа в классе «${CLN83[z.c]}» — ${z.row.drv||'пилот'}, «${z.row.label}», ${abs}-е место в общем зачёте. Приз класса ${money(z.prize)}.`,'good');});}}catch(e){errQuiet(e);}
  CLRES83=Z&&Z.length?{k:rc.key,z:Z}:null;const r=f0.apply(this,arguments);try{const q=s&&s.raceLog&&s.raceLog[s.raceLog.length-1];if(CLRES83&&q&&q.key===rc.key)q.cl83=CLRES83.z.map(z=>z.c+z.p+'/'+z.n).join();}catch(e){errQuiet(e);}return r;};}
let CLRES83=null;
function clsRes83HTML(L){const q=CLRES83;if(!q||!L||!L.rc||L.rc.key!==q.k)return '';return `<div class="label" style="margin-top:12px">Зачёт классов</div>${q.z.map(z=>`<p class="small" style="margin-top:4px">${CLN83[z.c][0].toUpperCase()+CLN83[z.c].slice(1)}: ${z.p?`<b class="${z.p===1?'good':''}">${z.p}-е место из ${z.n}</b> — «${esc(z.row.label)}»${z.prize?`, приз класса <b class="good">${money(z.prize)}</b>`:''}`:`«${esc(z.row.label)}» — сход; победитель класса — ${esc(z.w&&!z.w.you?z.w.name:'—')}`}.</p>`).join('')}`;}
{const f0=openRaceResult;openRaceResult=function(){const r=f0.apply(this,arguments);try{const h=clsRes83HTML(lastRace),t=h&&typeof sb!=='undefined'&&sb.querySelector&&sb.querySelector('table.pl.res');if(t)t.insertAdjacentHTML('afterend',h);}catch(e){errQuiet(e);}return r;};}
// ---------- заявка: класс и что он значит ----------
{const f0=adviceHTML;adviceHTML=function(rc,e,md){const h=f0.apply(this,arguments);try{if(!enRc83(rc)||!md||isMoto(md))return h;const c=enCls83(md),L=enLim83(c,rc.y);if(c==='P')return h;
  return `<p class="small muted" style="margin-top:6px">Класс — <b>${CLN83[c]}</b>${L.kW?`: по правилам около ${Math.round(L.kW*1.36/10)*10} л. с., не легче ${fmtN(Math.round(L.kg/10)*10)} кг`:''}. ${c==='S'?'Борьба — с прототипами за общую победу.':`Борьба — за победу в классе (приз ${money(Math.round(racePrize(rc)*.35/10)*10)}); общая победа достаётся прототипам.`}</p>`+h;}catch(x){errQuiet(x);return h;}};}
