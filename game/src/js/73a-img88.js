/* ================= 0.88 (88.4): СВОИ ИЗОБРАЖЕНИЯ — портрет, знаки, рисунки на борт, фото людей =================
   Полный снимок лежит только на устройстве: IndexedDB, база avtoimperia-media. В партии — ключ и маленькая копия до 6 КБ
   (s.pics88), чтобы партия из кода показала хоть её. В сеть, в журнал ошибок и в код целиком снимки не попадают.
   Места (slot): me — портрет своего персонажа (в партии); drv:<id>, hero:<ключ>, head:<имя>, brand:<марка> — на устройстве, для всех партий;
   art:<ключ> — рисунок в раскраске или знаке (в партии). */
const IMG88={mem:new Map(),dev:{},ready:false,face:null,faceK:'',wait:'',crop:null,busy:new Set(),n:0};
const IMG88_OK=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/,IMG88_T=6144;
let MDB88=null;
function img88Db(){if(MDB88)return MDB88;MDB88=new Promise(ok=>{try{if(typeof indexedDB==='undefined'){ok(null);return;}const r=indexedDB.open('avtoimperia-media',1);r.onupgradeneeded=()=>{const d=r.result;['pics','album','shelf'].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n);});};r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null);r.onblocked=()=>ok(null);}catch(e){ok(null);}});return MDB88;}
function img88Tx(st,mode,fn){return img88Db().then(db=>new Promise(ok=>{if(!db){ok(null);return;}try{const tx=db.transaction(st,mode),q=fn(tx.objectStore(st));let v;if(q)q.onsuccess=()=>{v=q.result;};tx.oncomplete=()=>ok(mode==='readwrite'?true:v);tx.onerror=()=>ok(null);tx.onabort=()=>ok(null);}catch(e){ok(null);}}));}
const img88Put=(st,k,v)=>img88Tx(st,'readwrite',o=>o.put(v,k)),img88Del=(st,k)=>img88Tx(st,'readwrite',o=>o.delete(k)),img88Get=(st,k)=>img88Tx(st,'readonly',o=>o.get(k)),img88Keys=st=>img88Tx(st,'readonly',o=>o.getAllKeys());
function img88All(st){return img88Db().then(db=>new Promise(ok=>{if(!db){ok({});return;}try{const out={},q=db.transaction(st,'readonly').objectStore(st).openCursor();q.onsuccess=()=>{const c=q.result;if(c){out[c.key]=c.value;c.continue();}else ok(out);};q.onerror=()=>ok(out);}catch(e){ok({});}}));}
/* ---------- картинки в памяти ---------- */
function img88Load(u){return typeof Image==="undefined"?Promise.resolve(null):new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=u;});}
// ключ → картинка: сразу, если уже прочитана; иначе — читаем и перерисовываем. t — маленькая копия из партии
function img88Now(k,t){const m=IMG88.mem.get(k);if(m&&m.im)return m.im;if(!k||IMG88.busy.has(k)||m&&m.no)return null;const u=(m&&m.u)||t||(art88Of(G,k)||{}).t;if(!u||!IMG88_OK.test(u)){if(IMG88.ready)IMG88.mem.set(k,{no:1});return null;}
  IMG88.busy.add(k);img88Load(u).then(im=>{IMG88.busy.delete(k);IMG88.mem.set(k,im?{u,im,sm:!(m&&m.u)}:{no:1});if(im)img88Redraw();});return null;}
let IMG88_RT=0;
function img88Redraw(){IMG88.n++;try{STU.cache.clear();if(STU.cvs)STU.cvs.clear();CAR3D.models.clear();CAR3D.cache.clear();if(G3.cache&&G3.cache.liv88&&G3.gl){G3.cache.liv88.forEach(t=>G3.gl.deleteTexture(t));G3.cache.liv88.clear();}}catch(e){errQuiet(e);}
  if(typeof R!=='undefined'&&R&&!R.done)return;clearTimeout(IMG88_RT);IMG88_RT=setTimeout(()=>{try{if(G&&typeof render==='function'&&!document.querySelector('#menuScreen.live'))render();if(typeof LIVED88!=="undefined"&&LIVED88)livEd88Draw();}catch(e){errQuiet(e);}},60);}
function art88Of(s,k){return s&&s.pics88&&s.pics88.art&&s.pics88.art[k]||null;}
/* ---------- места ---------- */
const img88Dev=slot=>/^(drv|hero|head|brand):/.test(slot);
function img88Ref(slot,s){s=s||G;if(!slot)return null;if(img88Dev(slot))return IMG88.dev[slot]||null;return s&&s.pics88&&s.pics88[slot]||null;}
// адрес картинки для <img>: полный снимок, нет его — маленькая копия, нет и её — пусто (игра покажет рисунок)
function pic88(slot,s){const r=img88Ref(slot,s);if(!r)return '';const m=IMG88.mem.get(r.k);if(m&&m.u)return m.u;return r.t&&IMG88_OK.test(r.t)?r.t:'';}
function img88Set(slot,url,thumb,s){s=s||G;const k='p'+liv88Hash(url)+url.length.toString(36),r={k,t:thumb};IMG88.mem.set(k,{u:url});
  if(img88Dev(slot)){IMG88.dev[slot]={k};try{localStorage.setItem('avt-pics88',JSON.stringify(IMG88.dev));}catch(e){errQuiet(e);}}
  else{s.pics88=s.pics88||{};s.pics88[slot]=r;}
  img88Put('pics',k,{u:url,at:Date.now(),slot}).then(ok=>{if(!ok)toast('Снимок не записался на устройство: в игре останется маленькая копия.');});img88Load(url).then(im=>{if(im){IMG88.mem.set(k,{u:url,im});if(slot==='me')face88Sync(s);}img88Redraw();});return r;}
function img88Clear(slot,s){s=s||G;const r=img88Ref(slot,s);if(!r)return false;if(img88Dev(slot)){delete IMG88.dev[slot];try{localStorage.setItem('avt-pics88',JSON.stringify(IMG88.dev));}catch(e){errQuiet(e);}img88Del('pics',r.k);IMG88.mem.delete(r.k);}
  else delete s.pics88[slot];/* снимок с устройства не стираем: он может быть в другом сохранении и в зале славы */if(slot==='me')face88Sync(s);img88Redraw();return true;}
/* ---------- уменьшение ---------- */
function img88Fit(im,max){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,k=Math.min(1,max/Math.max(w,h)),cv=mkCanvas(w*k,h*k),g=cv.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(im,0,0,cv.width,cv.height);return cv;}
// маленькая копия: не длиннее IMG88_T знаков; прозрачность (знак) — webp или png
function img88Small(cv,alpha,lim){lim=lim||IMG88_T;for(const z of [120,96,80,64,48,32]){const c=img88Fit(cv,z);for(const q of alpha?[.8,.6,.4]:[.72,.55,.4]){let u=c.toDataURL(alpha?'image/webp':'image/jpeg',q);if(u.length<=lim)return u;if(alpha&&!/^data:image\/webp/.test(u))break;}}return '';}
/* ---------- лицо на 3D-голове: серая копия 24×32 той части портрета, где лицо (пунктирный овал кадра) ---------- */
const FACE88_BOX=[.24,.16,.52,.6];   // доли портрета 4:5 — где в кадре лицо
function face88Make(im){const W=24,H=32,cv=mkCanvas(W,H),g=cv.getContext('2d',{willReadFrequently:true}),w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,B=FACE88_BOX;g.imageSmoothingQuality='high';const big=mkCanvas(96,128),bg=big.getContext('2d');bg.imageSmoothingQuality='high';bg.drawImage(im,w*B[0],h*B[1],w*B[2],h*B[3],0,0,96,128);g.drawImage(big,0,0,W,H);
  const D=g.getImageData(0,0,W,H).data,px=new Uint8Array(W*H);let m=0,n=0,sr=0,sg=0,sb=0,top=0,tk=0;for(let i=0;i<W*H;i++)px[i]=Math.round(D[i*4]*.3+D[i*4+1]*.59+D[i*4+2]*.11);
  for(let j=Math.round(H*.35);j<Math.round(H*.75);j++)for(let i=Math.round(W*.25);i<Math.round(W*.75);i++){const o=(j*W+i)*4;m+=px[j*W+i];sr+=D[o];sg+=D[o+1];sb+=D[o+2];n++;}m/=n;for(let j=0;j<4;j++)for(let i=6;i<18;i++){top+=px[j*W+i];tk++;}top/=tk;
  // цвет кожи — средний по снимку; у чёрно-белого снимка — обычный тон, у слишком тёмного или светлого — в пределах кожи
  let c=[sr/n,sg/n,sb/n];const lum=c[0]*.3+c[1]*.59+c[2]*.11,sat=Math.max(...c)-Math.min(...c),k=clamp(lum,78,205)/Math.max(lum,1);c=sat<14?[212,168,130].map(v=>v*clamp(lum/165,.55,1.1)):c.map(v=>v*k);
  const hx='#'+c.map(v=>Math.round(clamp(v,30,245)).toString(16).padStart(2,'0')).join('');
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=((i+.5)/W-.5)/.47,y=((j+.5)/H-.54)/.52,r=Math.sqrt(x*x+y*y),q=clamp((1.02-r)/.3,0,1);px[j*W+i]=Math.round(m+(px[j*W+i]-m)*q);}
  return {w:W,h:H,px,mean:m,skin:hx,hair:top>158?'#8a8074':top>115?'#5a4028':'#241a14',own88:1};}
// имя лица меняется вместе со снимком: модели в кэше не путаются
function face88Id(s){const r=s&&s.pics88&&s.pics88.me;return r?'me88'+r.k:'';}
function face88Sync(s){const id=face88Id(s);if(!id){IMG88.face=null;IMG88.faceK='';return;}if(IMG88.faceK===id&&IMG88.face)return;const r=s.pics88.me,m=IMG88.mem.get(r.k),done=im=>{if(!im||face88Id(G||s)!==id)return;try{IMG88.face=face88Make(im);IMG88.faceK=id;img88Redraw();}catch(e){errQuiet(e);}};
  if(m&&m.im)done(m.im);else{const u=pic88('me',s);if(u)img88Load(u).then(done);}}
{const f0=faceOf;faceOf=function(id){if(typeof id==='string'&&id.startsWith('me88'))return IMG88.faceK===id?IMG88.face:null;return f0.apply(this,arguments);};}
// за рулём — свой персонаж: лицо со своего снимка (историческое лицо гонщика, если снимка нет, — как прежде)
{const f0=modelSpec;modelSpec=function(md,prep,y,o){if(o&&o.me88&&IMG88.face&&IMG88.faceK===face88Id(G))o=Object.assign({},o,{drv:IMG88.faceK});return f0.call(this,md,prep,y,o);};}
/* ---------- чужая партия или прежний снимок: в поле — только картинки известного вида и размера ---------- */
function pics88Clean(s){const P=s&&s.pics88;if(!P||typeof P!=='object'){if(s)delete s.pics88;return;}const one=(r,lim)=>{if(!r||typeof r.k!=='string'||!/^[\w-]{1,40}$/.test(r.k))return null;const o={k:r.k};if(typeof r.t==='string'&&r.t.length<=lim&&IMG88_OK.test(r.t))o.t=r.t;return o;},N={};
  for(const k in P)if(k!=='art'&&/^[\w:]{1,40}$/.test(k)){const o=one(P[k],IMG88_T+64);if(o)N[k]=o;}if(P.art&&typeof P.art==='object'){const A={};let sum=0;Object.keys(P.art).slice(0,40).forEach(k=>{const o=one(P.art[k],IMG88_T+64);if(o&&o.k===k&&(sum+=(o.t||'').length)<=52000)A[k]=o;});if(Object.keys(A).length)N.art=A;}s.pics88=N;}
{const f0=migrate;migrate=function(x){const r=f0.apply(this,arguments);try{pics88Clean(r);setTimeout(()=>{if(G===r)face88Sync(r);},0);}catch(e){errQuiet(e);}return r;};}
function img88Boot(){try{IMG88.dev=JSON.parse(localStorage.getItem('avt-pics88')||'{}')||{};}catch(e){IMG88.dev={};}return img88All('pics').then(A=>{for(const k in A)if(A[k]&&IMG88_OK.test(A[k].u||'')){const o=IMG88.mem.get(k);if(!o||!o.im||o.sm)IMG88.mem.set(k,{u:A[k].u});}IMG88.ready=true;IMG88.mem.forEach((v,k)=>{if(v.no)IMG88.mem.delete(k);});if(G)face88Sync(G);if(Object.keys(A).length)img88Redraw();}).catch(()=>{IMG88.ready=true;});}
if(typeof window!=='undefined'&&typeof indexedDB!=='undefined')setTimeout(img88Boot,0);
/* ---------- выбор снимка: Android — мост, веб — поле файла ---------- */
function img88Pick(tag){IMG88.wait=tag;try{if(window.AndroidFiles&&AndroidFiles.pickImage){if(AndroidFiles.pickImage(tag))return;toast('Галерея не открылась. Попробуйте ещё раз.');return;}}catch(e){errQuiet(e);}
  const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.id='img88file';inp.style.cssText='position:fixed;left:-99px;opacity:0';inp.onchange=()=>{const f=inp.files&&inp.files[0];inp.remove();if(f)img88File(tag,f);};const o=document.getElementById('img88file');if(o)o.remove();document.body.appendChild(inp);inp.click();}
function img88File(tag,f){const u=URL.createObjectURL(f);return img88Load(u).then(im=>{URL.revokeObjectURL(u);img88Got(tag,im);});}
function img88Got(tag,im){if(!im||!(im.naturalWidth||im.width)){toast('Снимок не читается: выберите фото JPEG или PNG.');return;}crop88Open(tag,img88Fit(im,1600));}
try{window.onAndroidImage=(tag,u)=>{if(!u||!IMG88_OK.test(u)){toast('Снимок не читается: выберите другое фото.');return;}img88Load(u).then(im=>img88Got(String(tag||IMG88.wait),im));};}catch(_){errQuiet(_);}
/* ---------- лист кадрирования: сдвиг и масштаб пальцем ---------- */
// вид кадра по месту: портрет 4:5 с овалом, знак и рисунок — квадрат
function crop88Kind(tag){return /^(me|drv:|hero:|head:)/.test(tag)?'face':'mark';}
function crop88Open(tag,cv){const face=crop88Kind(tag)==='face',W=face?400:256,H=face?500:256,C=IMG88.crop={tag,cv,W,H,face,x:cv.width/2,y:cv.height/2,rot:0,z:1,min:Math.max(W/cv.width,H/cv.height),p:new Map()};if(!face)C.min=Math.min(W/cv.width,H/cv.height);if(face&&cv.height>cv.width)C.y=cv.height*.42;C.k=Math.max(W/cv.width,H/cv.height);
  openSheet(`<div class="row"><h2>${face?'Кадр портрета':'Кадр картинки'}</h2>${X}</div><p class="small muted" style="margin-top:4px">${face?'Сдвиньте снимок пальцем и растяните двумя. Лицо — в пунктирный овал: оно попадёт на гонщика за рулём.':'Сдвиньте картинку пальцем и растяните двумя. Прозрачный фон сохранится.'}</p>
   <canvas id="crop88" width="${W}" height="${H}" style="display:block;margin:10px auto 0;width:${face?'min(68vw,272px)':'min(72vw,280px)'};touch-action:none;border-radius:8px;background:repeating-conic-gradient(#3a4a5c 0 25%,#2c3a4a 0 50%) 0 0/20px 20px"></canvas>
   <div class="row" style="gap:8px;margin-top:10px"><button class="btn sq88" data-act="crop88z" data-v="-" aria-label="Мельче">−</button><input id="crop88r" type="range" min="0" max="100" value="0" aria-label="Масштаб" style="flex:1"><button class="btn sq88" data-act="crop88z" data-v="+" aria-label="Крупнее">+</button><button class="btn sq88" data-act="crop88rot" aria-label="Повернуть">⟳</button></div>
   <div class="btns t44b" style="margin-top:12px"><button class="btn primary" data-act="crop88ok">Готово</button><button class="btn" data-act="pic88pick" data-k="${esc(tag)}">Другой снимок</button></div>`);
  crop88Bind();crop88Draw();}
const crop88K=()=>{const C=IMG88.crop;return C.k*C.z;};
function crop88Clamp(){const C=IMG88.crop,k=crop88K(),q=C.rot%2,w=(q?C.cv.height:C.cv.width),h=(q?C.cv.width:C.cv.height);C.z=clamp(C.z,C.min/C.k*(C.face?1:.8),8);const hw=C.W/2/k,hh=C.H/2/k;C.x=w>hw*2?clamp(C.x,hw,w-hw):w/2;C.y=h>hh*2?clamp(C.y,hh,h-hh):h/2;}
function crop88Paint(g,W,H){const C=IMG88.crop,k=crop88K()*W/C.W,q=C.rot%4,w=C.cv.width,h=C.cv.height;g.imageSmoothingQuality='high';g.save();g.translate(W/2-C.x*k,H/2-C.y*k);g.scale(k,k);if(q===1){g.translate(h,0);g.rotate(Math.PI/2);}else if(q===2){g.translate(w,h);g.rotate(Math.PI);}else if(q===3){g.translate(0,w);g.rotate(-Math.PI/2);}g.drawImage(C.cv,0,0);g.restore();}
function crop88Draw(){const cv=document.getElementById('crop88'),C=IMG88.crop;if(!cv||!C)return;crop88Clamp();const g=cv.getContext('2d'),W=C.W,H=C.H;g.clearRect(0,0,W,H);crop88Paint(g,W,H);
  if(C.face){g.save();g.fillStyle='rgba(8,20,34,.55)';g.beginPath();g.rect(0,0,W,H);g.moveTo(W-3,H/2);g.ellipse(W/2,H/2,W/2-3,H/2-3,0,0,6.2832,true);g.fill('evenodd');g.strokeStyle='#d9ab52';g.lineWidth=5;g.beginPath();g.ellipse(W/2,H/2,W/2-3,H/2-3,0,0,7);g.stroke();const B=FACE88_BOX;g.setLineDash([12,9]);g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(W*(B[0]+B[2]/2),H*(B[1]+B[3]/2),W*B[2]/2,H*B[3]/2,0,0,7);g.stroke();g.restore();}
  const r=document.getElementById('crop88r');if(r&&document.activeElement!==r)r.value=Math.round(Math.log(C.z*C.k/C.min)/Math.log(8)*100);}
function crop88Bind(){const cv=document.getElementById('crop88');if(!cv||!cv.addEventListener)return;const C=IMG88.crop,sc=()=>C.W/(cv.getBoundingClientRect().width||C.W);
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId);}catch(_){errQuiet(_);}C.p.set(e.pointerId,[e.clientX,e.clientY]);e.preventDefault();});
  const up=e=>C.p.delete(e.pointerId);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('pointermove',e=>{const o=C.p.get(e.pointerId);if(!o)return;const L=[...C.p.values()],k=crop88K(),n=[e.clientX,e.clientY];if(L.length>=2){const b=L.find(q=>q!==o),d0=Math.hypot(o[0]-b[0],o[1]-b[1]),d1=Math.hypot(n[0]-b[0],n[1]-b[1]);if(d0>8)C.z*=d1/d0;C.x-=(n[0]-o[0])/2*sc()/k;C.y-=(n[1]-o[1])/2*sc()/k;}else{C.x-=(n[0]-o[0])*sc()/k;C.y-=(n[1]-o[1])*sc()/k;}C.p.set(e.pointerId,n);crop88Draw();});
  cv.addEventListener('wheel',e=>{C.z*=e.deltaY<0?1.08:.93;crop88Draw();e.preventDefault();},{passive:false});
  const r=document.getElementById('crop88r');if(r)r.addEventListener('input',()=>{C.z=C.min/C.k*Math.pow(8,r.value/100);crop88Draw();});}
function crop88Done(){const C=IMG88.crop;if(!C)return;crop88Clamp();const cv=mkCanvas(C.W,C.H),g=cv.getContext('2d');if(C.face){g.fillStyle='#5a5048';g.fillRect(0,0,C.W,C.H);}crop88Paint(g,C.W,C.H);let u=cv.toDataURL(C.face?'image/jpeg':'image/webp',.88);if(!C.face&&!/^data:image\/webp/.test(u))u=cv.toDataURL('image/png');const t=img88Small(cv,!C.face);IMG88.crop=null;return img88Take(C.tag,u,t);}
// куда лёг готовый снимок
const IMG88_TO={};
function img88Take(tag,u,t){for(const p in IMG88_TO)if(tag.startsWith(p))return IMG88_TO[p](tag,u,t);img88Set(tag,u,t);save();closeSheet();render();toast(tag==='me'?'Портрет готов: он на карточке, в газетах и за рулём.':'Фото заменено на этом устройстве.');}
/* ---------- лист одного места: посмотреть, заменить, убрать ---------- */
function pic88Name(k){const s=G;if(k==='me')return s.racer?s.racer.name:meName(s);const v=k.slice(k.indexOf(':')+1);if(k.startsWith('drv:')){const d=DRIVERS.find(x=>x.id===v);return d?d.n:v;}if(k.startsWith('hero:'))return (PIONEERS[v]||{}).name||v;return v;}
function pic88Sheet(k){const u=pic88(k),own=k==='me'||!img88Dev(k),face=crop88Kind(k)==='face';openSheet(`<div class="row"><h2>${esc(pic88Name(k))}</h2>${X}</div>
  <div style="margin:12px auto 0;width:${face?'160px':'180px'}">${u?`<div class="${face?'ph-oval ph88':'sq88pic'}"><img src="${u}" alt=""></div>`:face?`<div class="ph-oval ph88">${k==='me'||k.startsWith('hero:')?portraitSVG(k==='me'?G.pioneer&&PIONEERS[G.pioneer]?G.pioneer:'custom':k.slice(5)):'<span class="ini88">'+esc(pic88Name(k).split(' ').map(w=>w[0]).slice(0,2).join(''))+'</span>'}</div>`:''}</div>
  <p class="small muted" style="margin-top:12px">${own?'Снимок остаётся на этом устройстве. В партии — ключ и маленькая копия: её увидит тот, кому вы дадите код с фото.':'Фото видно только у вас: оно хранится на этом устройстве и действует во всех партиях.'}</p>
  <div class="stack" style="margin-top:12px"><button class="btn primary block" data-act="pic88pick" data-k="${esc(k)}">${u?'Заменить снимок':'Выбрать снимок'}</button>${u?`<button class="btn block" data-act="pic88off" data-k="${esc(k)}">${k==='me'?'Убрать: вернуть рисованный портрет':'Убрать: вернуть прежнее фото'}</button>`:''}</div>`);}
Object.assign(ACT,{pic88:d=>pic88Sheet(d.k),pic88pick:d=>img88Pick(d.k),pic88off:d=>{img88Clear(d.k);save();closeSheet();render();toast(d.k==='me'?'Рисованный портрет возвращён.':'Прежнее фото возвращено.');},
  crop88z:d=>{const C=IMG88.crop;if(C){C.z*=d.v==='+'?1.15:1/1.15;crop88Draw();}},crop88rot:()=>{const C=IMG88.crop;if(C){const w=C.rot%2?C.cv.height:C.cv.width,h=C.rot%2?C.cv.width:C.cv.height,x=C.x,y=C.y;void w;C.x=h-y;C.y=x;C.rot=(C.rot+1)%4;const W=C.rot%2?C.cv.height:C.cv.width,H=C.rot%2?C.cv.width:C.cv.height;C.k=Math.max(C.W/W,C.H/H);C.min=C.face?C.k:Math.min(C.W/W,C.H/H);crop88Draw();}},crop88ok:()=>crop88Done()});
/* ---------- где виден портрет ---------- */
const ph88=(u,cls)=>`<div class="ph-oval${cls?' '+cls:''}"><img src="${u}" alt=""></div>`;
const isMe88=(s,key)=>!!(s&&(key===s.pioneer||key==='r_custom'||key==='custom')&&/custom$/.test(key||''));
{const f0=portraitHTML;portraitHTML=function(key){const u=isMe88(G,key)?pic88('me'):pic88('hero:'+key);return u?ph88(u,'own88'):f0.apply(this,arguments);};}
{const f0=headPic83;headPic83=function(s,h){h=h||headNow82(s);const u=!h.f?pic88('head:'+h.n):'';return u?ph88(u,'own88'):f0.apply(this,arguments);};}
// карточка гонщика на «Гонщике»: портрет — кнопка; у нарисованного — «добавить фото»
function me88Btn(s){const u=pic88('me',s);return `<button class="pion-link av88b" data-act="lic88" aria-label="Портрет и лицензия">${u?ph88(u,'own88'):`<div class="ph-oval rx-anon"><span>＋</span></div>`}<small>${u?'лицензия':'своё фото'}</small></button>`;}
{const f0=vRxMe;vRxMe=function(s){const h=f0.apply(this,arguments);try{const X0=s.racer;if(!X0||X0.id!=='custom'||h.includes('av88b'))return h;const t=`<h2 style="margin-top:2px">${esc(X0.name)}</h2>`,i=h.indexOf(t);if(i<0)return h;const a=h.lastIndexOf('<div>',i),b=h.indexOf('</div>',i);if(a<0||b<0)return h;
  return h.slice(0,a)+`<div class="me88">${me88Btn(s)}<div>`+h.slice(a+5,b)+'</div></div>'+h.slice(b+6);}catch(e){errQuiet(e);return h;}};}
// лицензия своего гонщика — та же карточка эпохи, что у исторических
function me88Drv(s){const X0=s.racer||null,o=X0||((s.racerOld88||s.ownX87||{}));const y0=(o.start&&o.start.y)||gameStartY(s),mq=[...new Set((X0?X0.teamsBefore||[]:[]).concat(X0&&X0.team?[X0.team.n]:[],!X0&&s.company?[s.company]:[]))].slice(-4);return {id:'me',n:X0?X0.name:meName(s),nat:(COUNTRIES[(X0&&X0.nat)||s.country]||{}).name||'',cc:(X0&&X0.nat)||s.country,from:y0,to:s.y,mq,sk:.8};}
{const f0=lic81Nat;lic81Nat=function(d){return d&&d.id==='me'?d.cc:f0.apply(this,arguments);};}
{const f0=lic81Photo;lic81Photo=function(d){if(d&&d.id){const u=d.id==='me'?pic88('me'):pic88('drv:'+d.id);if(u)return u;}return f0.apply(this,arguments);};}
{const f0=lic81Wins;lic81Wins=function(d){if(d&&d.id==='me')return ((G&&G.raceLog)||[]).filter(r=>r.place===1&&(!r.drv||r.drv===d.n)).map(r=>({y:r.y,name:r.name}));return f0.apply(this,arguments);};}
function lic88Sheet(s){const d=me88Drv(s),u=pic88('me',s);openSheet(`<div class="row"><h2>${esc(d.n)}</h2>${X}</div>${lic81CardHTML(d)}
  <div class="stack" style="margin-top:12px"><button class="btn primary block" data-act="pic88pick" data-k="me">${u?'Заменить портрет':'Выбрать своё фото'}</button>${u?`<button class="btn block" data-act="pic88off" data-k="me">Убрать: вернуть рисованный портрет</button>`:''}</div>
  <p class="small muted" style="margin-top:8px">Снимок остаётся на этом устройстве. В партии — только его маленькая копия.</p>`);}
ACT.lic88=()=>lic88Sheet(G);
{const f0=openFounder;openFounder=function(){const r=f0.apply(this,arguments);try{const s=G,b=document.querySelector('#sheet .ph-oval');if(!b||!s)return r;const h=!s.racer&&!/custom$/.test(s.pioneer||'')&&typeof headNow82==='function'?headNow82(s):null,k=/custom$/.test(s.pioneer||'')?'me':h&&!h.f?'head:'+h.n:'hero:'+s.pioneer;
  b.insertAdjacentHTML('afterend',`<button class="btn sm" style="display:block;margin:8px auto 0;min-height:44px" data-act="pic88" data-k="${esc(k)}">Сменить фото</button>`);}catch(e){errQuiet(e);}return r;};}
// страница гонщика-владельца (88.7): тот же портрет на его лицензии и кнопка под ней
{const f0=ownLic88;ownLic88=function(){let h=f0.apply(this,arguments);try{const u=pic88('me');if(u)h=h.replace('<div class="lic81-mono">',()=>`<div class="lic81-mono"><img src="${u}" alt="">`);h+=`<button class="btn sm" style="display:block;margin:8px auto 0;min-height:44px" data-act="pic88" data-k="me">${u?'Сменить фото':'Добавить своё фото'}</button>`;}catch(e){errQuiet(e);}return h;};}
// пилоты: своё фото поверх любого; «Сменить фото» — в истории гонщика
{const f0=drvPhoto;drvPhoto=function(d){const h=f0.apply(this,arguments);if(!d||!d.id)return h;const u=pic88('drv:'+d.id);if(!u)return h;return `<button class="drv-btn" data-act="drvBio" data-k="${esc(d.id)}" aria-label="История: ${esc(d.n)}"><img class="drv-ph own88" src="${u}" alt=""><i>i</i></button>`;};}
{const f0=drvBioHTML;drvBioHTML=function(d,s){let h=f0.apply(this,arguments);try{if(!d||!d.id||d.id==='me')return h;const k='drv:'+d.id,u=pic88(k);if(u){const im=`<figure class="photo drv-big own88"><img src="${u}" alt=""></figure>`;if(/<figure class="photo drv-big">[\s\S]*?<\/figure>/.test(h))h=h.replace(/<figure class="photo drv-big">[\s\S]*?<\/figure>/,()=>im);}
  h=h.replace(/<button class="btn primary block"(?=[^>]*data-act="close")/,m=>`<button class="btn block" style="margin-top:14px" data-act="pic88" data-k="${esc(k)}">Сменить фото</button>${m}`);}catch(e){errQuiet(e);}return h;};}
// газета о своей победе: портрет победителя
{const f0=racerPaper;racerPaper=function(s){const P=f0.apply(this,arguments);if(P&&pic88('me',s))P.ph88='me';return P;};}
{const f0=showPaper;showPaper=function(o,store){const n=G&&G.papers?G.papers.length:0;try{if(o&&!o.ph88&&store!==false&&G&&!G.racer&&/custom$/.test(G.pioneer||'')&&pic88('me')&&ph88Win(o))o.ph88='me';}catch(e){errQuiet(e);}const r=f0.apply(this,arguments);if(store!==false&&o&&o.ph88&&G.papers.length&&(G.papers.length>n||n>=40)){G.papers[G.papers.length-1].ph88=o.ph88;save();}return r;};}
function ph88Win(o){const L=G.raceLog&&G.raceLog[G.raceLog.length-1];return !!(L&&L.place===1&&L.drv===meName(G)&&String(o.title+o.deck+o.text).includes(L.name));}
function ph88Fig(o){const k=o&&o.ph88;if(!k)return '';if(k==='me'){const u=pic88('me');return u?`<figure class="p-fig old me88p" style="margin-inline:0"><img src="${u}" alt=""></figure><div class="p-cap">${esc(G.racer?G.racer.name:meName(G))}</div>`:'';}return typeof alb88Fig==='function'?alb88Fig(k,o):'';}
{const f0=paperHTML;paperHTML=function(o){let h=f0.apply(this,arguments);try{const f=ph88Fig(o);if(f){const i=h.indexOf('<div class="p-cols">');if(i>0){const own=/<figure class="p-fig[\s\S]*?<\/figure>(<div class="p-cap">[\s\S]*?<\/div>)?/;h=o.ph88!=='me'&&own.test(h.slice(0,i))?h.slice(0,i).replace(own,()=>f)+h.slice(i):h.slice(0,i)+f+h.slice(i);}}}catch(e){errQuiet(e);}return h;};}
// зал славы: ключ портрета (сам снимок — на устройстве)
{const f0=fameAdd;fameAdd=function(e){try{const r=G&&G.pics88&&G.pics88.me;if(r&&e)e.p88=r.k;}catch(x){errQuiet(x);}return f0.apply(this,arguments);};}
{const f0=openFame;openFame=function(){const r=f0.apply(this,arguments);try{const L=fameList();document.querySelectorAll('#sheet table.pl tr').forEach((tr,i)=>{const e=L[i-1],m=e&&e.p88&&IMG88.mem.get(e.p88);if(m&&m.u&&tr.children[1])tr.children[1].insertAdjacentHTML('afterbegin',`<img class="av88 fl" src="${m.u}" alt="">`);});}catch(e){errQuiet(e);}return r;};}
// «Вы за рулём» — в заявке; строка заявки гонщика
function av88Patch(){const u=G&&pic88('me');if(!u)return;try{document.querySelectorAll('#sheet [data-v="me"]').forEach(b=>{if(!b.querySelector('.av88')&&/Вы за рулём/.test(b.textContent)){/* 89.10: снимок и текст — две колонки */b.classList.add('me89');b.innerHTML=`<img class="av88" src="${u}" alt=""><span class="me89t">${b.innerHTML}</span>`;}});
  if(G.racer)document.querySelectorAll('#sheet .label').forEach(l=>{if(l.textContent.trim()==='На чём едете'&&!l.querySelector('.av88'))l.insertAdjacentHTML('beforeend',`<span class="me88row"><img class="av88" src="${u}" alt="">Вы за рулём: ${esc(G.racer.name)}</span>`);});}catch(e){errQuiet(e);}}
{const f0=openSheet;openSheet=function(){const r=f0.apply(this,arguments);av88Patch();return r;};}
/* ---------- код партии: «в коде есть уменьшенное фото», выбор «без фото» ---------- */
function pics88Has(txt){return /"t":"data:image\//.test(txt||'');}
function pics88Strip(txt){return String(txt||'').replace(/,?"t":"data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+\/=]+"/g,'').replace(/\{,/g,'{');}
function code88Text(code){const m=/^(AVT1|AVTZ):([A-Za-z0-9+/=\s]+)$/.exec(String(code||'').trim());if(!m)return Promise.resolve('');const b=atob(m[2].replace(/\s+/g,'')),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);if(m[1]==='AVT1')return Promise.resolve(new TextDecoder().decode(u));return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text().catch(()=>'');}
{const f0=codeSheetHTML;codeSheetHTML=function(C){const h=f0.apply(this,arguments);if(!C||C.has88===undefined)return h;return h.replace(/(<p class="small"[^>]*id="codeSize">[\s\S]*?<\/p>)/,m=>m+(C.has88?`<p class="small" style="margin-top:6px">В коде есть уменьшенные копии ваших фото.</p><div class="chips"><button class="chip on" data-act="code88" data-v="1">С фото<small>их увидит получатель</small></button><button class="chip" data-act="code88" data-v="0">Без фото<small>останутся рисунки</small></button></div>`:C.cut88?`<div class="chips" style="margin-top:6px"><button class="chip" data-act="code88" data-v="1">С фото<small>их увидит получатель</small></button><button class="chip on" data-act="code88" data-v="0">Без фото<small>останутся рисунки</small></button></div>`:''));};}
{const f0=openCode;openCode=function(k){slotCode(k).then(code=>{if(!code)return f0.call(this,k);return code88Text(code).then(t=>{CODE_CUR={code,name:codeFileName(slotMeta(k)),title:slotTitle(k),k,has88:pics88Has(t),txt88:pics88Has(t)?pics88Strip(t):'',full88:code};openSheet(codeSheetHTML(CODE_CUR));});}).catch(e=>{errNote(e,'код сохранения');toast('Не удалось собрать код');});};}
ACT.code88=d=>{const C=CODE_CUR;if(!C)return;if(d.v==='1'){C.code=C.full88;C.has88=true;C.cut88=0;openSheet(codeSheetHTML(C));return;}if(!C.txt88)return;codeOfText(C.txt88).then(code=>{C.code=code;C.has88=false;C.cut88=1;openSheet(codeSheetHTML(C));});};
/* ---------- оформление ---------- */
if(typeof document!=='undefined'&&document.head&&document.head.appendChild){const st=document.createElement('style');st.textContent=`
.ph-oval.own88 img,.drv-ph.own88,.drv-big.own88 img{filter:none}.ph-oval.ph88{width:160px;height:200px;margin:0 auto;display:flex;align-items:center;justify-content:center}.ph-oval.ph88 svg{width:100%;height:100%}.ph-oval.ph88 .ini88{font:700 48px var(--disp,serif)}
.sq88pic{border:1px solid var(--line);border-radius:8px;padding:8px;background:repeating-conic-gradient(#3a4a5c 0 25%,#2c3a4a 0 50%) 0 0/20px 20px}.sq88pic img{display:block;width:100%}
.me88{display:flex;gap:12px;align-items:center;min-width:0}.me88>div{min-width:0}.av88b{background:none;border:0;padding:0;color:inherit;font:inherit;cursor:pointer;flex:none;width:68px;text-align:center}.av88b small{display:block;font-size:11px;color:var(--muted);margin-top:3px}
.av88{width:30px;height:36px;border-radius:50%;object-fit:cover;border:1px solid var(--brass);vertical-align:middle;margin-right:7px}.av88.fl{float:left}.chip.me89{display:inline-flex;align-items:center;max-width:100%}.me89 .av88{flex:none}.me89t{flex:1;min-width:0}.me88row{display:flex;align-items:center;margin-top:6px;letter-spacing:0;text-transform:none;font-family:inherit;color:var(--text,inherit);font-size:13px}
.sq88{min-width:44px;min-height:44px;font-size:18px;padding:0;flex:none}.p-fig.me88p{max-width:230px;margin-left:auto!important;margin-right:auto!important}.p-fig.me88p img{width:100%;filter:grayscale(1) sepia(.25) contrast(1.08)}
#sheet .t44b .btn{min-height:44px}input[type=range]{accent-color:var(--brass);min-height:44px}`;document.head.appendChild(st);}
// оценка — среднее способностей, как у остальных карточек
function me88Attr(X0){const A=atInit84(X0),o=Object.assign({},A);let n=0;ATTR81_K.forEach(k=>{o[k]=Math.round(A[k]);n+=o[k];});if(!isFinite(o.ovr))o.ovr=Math.round(n/ATTR81_K.length);return o;}
{const f0=drvAttr81;drvAttr81=function(d){if(d&&d.id==='me')return G&&G.racer&&typeof atInit84==='function'?me88Attr(G.racer):null;return f0.apply(this,arguments);};}
{const f0=attr81Box;attr81Box=function(d){const h=f0.apply(this,arguments);return d&&d.id==='me'?h.replace(/оценка игры по протоколам гонок|оценка ChatGPT по фактам карьеры/,'ваши способности сейчас'):h;};}
