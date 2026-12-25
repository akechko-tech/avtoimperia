// 0.83: живой заезд без отрисовки для наборов …83.js. RACE83(ключ,{y,me,ai}) — старт; GO83(сек,fn) — ход; карты — docs/terrain.
const fs=require('fs'),path=require('path');global.window=global.window||{};
global.__TER83=fs.readdirSync(path.join(__dirname,'../../docs/terrain')).filter(f=>f.endsWith('.js')).map(f=>[f,fs.readFileSync(path.join(__dirname,'../../docs/terrain',f),'utf8')]);
global.RPRE83=`for(const q of __TER83)try{eval(q[1]);}catch(_){}
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};annCall=()=>{};annSay=()=>{};ambEvent=()=>{};
const RC83=(id,y)=>RACES.find(r=>r.id===id&&r.y===y)||RACES.find(r=>r.key===id);
const LEAD83=rc=>{newGame('ford','us','T','normal');G.cash=1e9;G.rdept=5;G.y=rc.y;G.m=rc.m||5;const md=G.models[0],a=aiCarMd(rc.y,rc);['e','g','c','k','w','b','t'].forEach(k=>{if(a[k])md[k]=a[k];});return md;};
const RACE83=(rc,o={})=>{SEED(o.seed||11);const md=LEAD83(rc);SEED(o.seed||11);startRace({rc:Object.assign({},rc,{key:rc.key||rc.id+'-'+rc.y}),mode:'drive',entries:o.entries||[{drv:'me',md,prep:3,tyre:'hard',gear:0}]});if(o.ai)R.mode='watch';return R;};
const GO83=(sec,fn,dt=1/30)=>{const n=Math.round(sec/dt);if(R&&R.t<0)R.t=0;for(let i=0;i<n&&R&&!R.done;i++){R.time+=dt;R.t+=dt;if(R.mode==='drive'&&R.me&&!R.me.dnf)playerControl(R.me,dt);raceTick(dt);if(R&&R.keep83&&R.endT!==undefined)R.endT=99;if(!R)break;if(fn&&fn(i*dt)===false)break;if(R&&R.endT!==undefined&&!R.keep83)break;}};`;
