/* ================= 0.81 · авиация, П-2 4.14: настоящий рельеф театров боевых вылетов =================
   Было (блок 10): 27 театров — схема (горы, реки и берег — шумом по параметрам театра). Теперь у 70 мест 92 операций — сетка высот
   Copernicus DEM GLO-30 ±18 км с шагом 300 м вокруг цели операции (задание CI «Рельеф театров» в ветке media, tools/th81/;
   координаты — research/0.80/sky/ops/ops.jsonl). Файл docs/th81/th81_<место>.js (tools/gen_th81.py из media/th81) подгружается перед вылетом и на брифе.
   Привязка к сцене: цель операции — в 8 км к северу от своего аэродрома (как в схеме: база у начала координат, цели — к северу);
   x — на восток, z — на север. Вода — где у Copernicus высота 0 и ниже. Река у цели (мост, плотина) и канал остаются из схемы —
   вдоль них долина берётся ниже из двух (реки театра — уже в настоящем рельефе); у авианосца — море из схемы. За краем сетки — схема, переход — 3 км.
   Нет файла (ещё не построен или не загрузился за 4 с) — летаем по схеме, как раньше. */
const TH81_OF={'i16':'i16','i17':'i17','i18a':'i18a','i18b':'i18b','n14':'n14','m15':'m15','b16':'b16','g17':'g17','d17b':'g17','uk40b':'g17','de40b':'g17','us42a':'us42a','us42b':'us42b','jp42':'us42b','us43a':'us43a','us43b':'us43b','us43c':'us43c','de43':'us43c','us44a':'us44a','dday':'dday','us44c':'us44c','jp44a':'us44c','uk40a':'uk40a','uk40c':'uk40c','it40b':'uk40c','uk41':'uk41','uk43':'uk43','uk44a':'uk44a','uk44b':'uk44b','fr39':'fr39','fr40a':'fr40a','de40a':'fr40a','fr40b':'fr40b','de39':'de39','de41':'de41','de45':'de45','su41a':'su41a','su41b':'su41b','su45':'su41b','su42':'su42','su43a':'su43a','su43b':'su43b','it40a':'it40a','it42':'it40a','it43':'it43','jp41':'jp41','jp44b':'jp44b','k50a':'k50a','k50b':'k50b','k50c':'k50b','k51c':'k50b','k51s':'k50b','k51a':'k51a','k51b':'k51a','k53a':'k51a','k50r':'k51a','k51r':'k51a','k52a':'k52a','k52b':'k52b','s56u':'s56u','s56f':'s56f','r60':'r60','e70':'e70','a84':'a84','c62':'c62','v64':'v64','v65':'v65','v67':'v67','v72a':'v72a','v72b':'v72a','l81':'l81','l86':'l86','c62s':'c62s','i65':'i65','i71a':'i71a','i71b':'i71b','i71c':'i71c','i99':'i99','f82a':'f82a','f82b':'f82a','f82c':'f82c','t86':'t86','g91a':'g91a','g91b':'g91a','g91u':'g91u','g91f':'g91f','g91i':'g91i','b94':'b94','b95':'b95','k99a':'k99a','k99b':'k99a','k99d':'k99a'};
const TH81={cur:null,Z0:8000,edge:3000};
window.TH81_DEM=window.TH81_DEM||{};   // отдельно от трасс (window.REAL_TRACKS, docs/terrain)
function th81File(op){return op&&TH81_OF[op]?'th81_'+TH81_OF[op]:null;}
function th81Grid(id){const D=id&&window.TH81_DEM[id];if(!D||D.kind!=='th81'||!D.h)return null;if(D.H)return D;
  try{const b=atob(D.h),n=D.n,H=new Float32Array(n*n);for(let i=0;i<n*n;i++){let v=b.charCodeAt(2*i)|(b.charCodeAt(2*i+1)<<8);if(v>=32768)v-=65536;H[i]=v;}D.H=H;}catch(e){errQuiet(e);return null;}return D;}
function th81Load(id,cb){if(!id||window.TH81_DEM[id]||typeof document==='undefined'||!document.head||!document.head.appendChild){if(cb)cb();return;}
  let done=false;const fin=()=>{if(done)return;done=true;if(cb)cb();};
  try{const s=document.createElement('script');s.src='th81/'+id+'.js';s.onload=fin;s.onerror=fin;document.head.appendChild(s);}catch(_){fin();return;}setTimeout(fin,4000);}
// высота сетки в точке сцены (null — за краем) и вес перехода к схеме у края
function th81At(D,x,z){const R=D.R,st=D.step,n=D.n,gx=(x+R)/st,gz=(z-TH81.Z0+R)/st;if(!(gx>=0&&gz>=0&&gx<=n-1&&gz<=n-1))return null;
  const i=Math.min(n-2,Math.floor(gx)),j=Math.min(n-2,Math.floor(gz)),fx=gx-i,fz=gz-j,H=D.H,a=H[j*n+i],b=H[j*n+i+1],c=H[(j+1)*n+i],d=H[(j+1)*n+i+1];
  const h=(a*(1-fx)+b*fx)*(1-fz)+(c*(1-fx)+d*fx)*fz,e=Math.min(x+R,R-x,z-TH81.Z0+R,R-(z-TH81.Z0)),w=sstep(0,TH81.edge,e);return {h,w};}
function th81Use(o){const id=o?th81File(o.id):null,D=th81Grid(id);TH81.cur=D?{id,place:'th_'+o.th,op:o.id}:null;return D;}
{const f0=fwHth;fwHth=function(S,x,z){const h0=f0.apply(this,arguments);const C=TH81.cur;if(!C||!S||S.key!==C.place)return h0;const D=th81Grid(C.id);if(!D)return h0;
  const r=th81At(D,x,z);if(!r)return h0;let hr=r.h<=0?-2-Math.min(40,-r.h*2+8):r.h+(fbm2(x/420,z/420,S.seed+77,2)-0.5)*Math.min(18,4+r.h*0.01);let w=r.w;
  if(S.carrier)w*=sstep(-2500,2500,z);   // авианосец — в море схемы
  if(S.river&&S.river.tgt81){const zr=fwThRiverZ(S,x),d=Math.abs(z-zr),W=S.river.w;if(d<W*0.5+400)hr=Math.min(hr,h0);}   // река цели (мост, плотина); реки театра — уже в рельефе
  if(S.canal&&Math.abs(z-S.canal.z)<S.canal.w*0.5+60)hr=Math.min(hr,h0);
  return h0+(hr-h0)*w;};}
// бриф: карта района — по настоящему рельефу, если файл уже есть; и подгрузка заранее
{const f0=brief80Map;brief80Map=function(B,m){try{const o=B&&B.o;if(o){const id=th81File(o.id);if(id&&!window.TH81_DEM[id])th81Load(id);th81Use(o);}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// вылет: до расчёта задания (цели ищутся по той же высоте) — подгрузить рельеф места, не дольше 4 с
{const f0=sky80Apply;sky80Apply=function(cfg,M){try{th81Use(sky80Op(cfg&&cfg.fm));if(M&&TH81.cur)M.th81=TH81.cur.id;}catch(e){errQuiet(e);}const r=f0.apply(this,arguments);try{if(M&&M.th80&&M.th80.river)M.th80.river.tgt81=1;}catch(e){errQuiet(e);}return r;};}
{const f0=flyStart;flyStart=function(cfg){if(FL.on)return true;try{const H=cfg&&cfg.kind==='war'&&cfg.fm&&cfg.fm.h,id=H?th81File(H.id):null;
    if(id&&!window.TH81_DEM[id]&&!cfg.th81try&&typeof document!=='undefined'&&document.head&&document.head.appendChild){cfg.th81try=1;const self=this;th81Load(id,()=>{try{f0.call(self,cfg);}catch(e){errQuiet(e);}});return true;}}catch(e){errQuiet(e);}
  if(!(cfg&&cfg.kind==='war'))TH81.cur=null;return f0.apply(this,arguments);};}
// «Об игре»: откуда рельеф театров (абзац о трассах с Copernicus уже есть — к нему одно предложение)
{const f0=openAbout;openAbout=function(){f0.apply(this,arguments);try{if(sb&&typeof sb.innerHTML==='string'&&sb.innerHTML.includes('id="abReal"')&&!sb.innerHTML.includes('id="abTh81"'))
  sb.innerHTML=sb.innerHTML.replace(/(<p id="abReal">[\s\S]*?<\/p>)/,'$1<p id="abTh81">Рельеф 70 мест боевых вылетов 1914–1999 годов — тоже Copernicus DEM GLO-30 (сетка 300 м вокруг цели операции).</p>');}catch(e){errQuiet(e);}};}
