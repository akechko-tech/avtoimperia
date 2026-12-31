/* ================= 0.88 (слово автора 31 декабря): НОВОГОДНЕЕ ОФОРМЛЕНИЕ — меню, открытка, снег =================
   «Добавь элементы новогоднего праздника в эту сборку)». Праздник идёт по дате устройства: с 20 декабря по 14 января.
   Чистый показ: партия, деньги, случайности и сохранения не меняются. Выключатель — «Звук и графика» (AU.on.ng88, ключ avt-audio).
   Для проверок: window.NG88_FORCE = 1 или 0. В проверках без браузера (node) праздника нет, пока его не включат явно. */
const NG88={y:'avt-ng88',snow:null,node:typeof process!=='undefined'&&!!(process.versions&&process.versions.node)};
function ngForce88(){const g=typeof globalThis!=='undefined'?globalThis:window;return g.NG88_FORCE;}
function ngDate88(d){d=d||new Date();const m=d.getMonth(),q=d.getDate();return m===11&&q>=20||m===0&&q<=14;}
function ngOn88(d){const f=ngForce88();if(f!==undefined&&f!==null){if(!f)return false;}else if(NG88.node||!ngDate88(d))return false;return !(AU.on&&AU.on.ng88===false);}
// какой год встречаем: в декабре — следующий, в январе — этот
function ngYear88(d){d=d||new Date();return d.getFullYear()+(d.getMonth()>=6?1:0);}
const ngHi88=()=>`С Новым ${ngYear88()} годом!`;
/* ---------- рисунки: гирлянда, еловая ветка, снег ---------- */
const NG88_C=['#ff5a4a','#ffd24a','#5ad06a','#5ab4ff','#ff9ad8'];
function ngGarland88(W,n,o){o=o||{};const sag=o.sag||13,y0=o.y||3,sw=W/n,per=o.per||4;let wire='',b='',k=0;
  for(let i=0;i<n;i++){const x0=i*sw,x1=x0+sw;wire+=`M${x0.toFixed(1)} ${y0}Q${(x0+sw/2).toFixed(1)} ${y0+sag*2} ${x1.toFixed(1)} ${y0}`;
    for(let j=0;j<per;j++){const t=(j+.5)/per,x=x0+sw*t,y=y0+4*sag*t*(1-t),c=NG88_C[k%5];b+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t-.5)*-34).toFixed(0)})"><rect x="-1.7" y="-.6" width="3.4" height="3.4" rx=".8" fill="#20382a"/><g class="b b${k%4}"><circle cy="6.6" r="8" fill="${c}" opacity=".22"/><path d="M0 2.4C3.4 3.4 3.7 7.6 0 11.4C-3.7 7.6-3.4 3.4 0 2.4Z" fill="${c}"/><ellipse cx="-1" cy="5.6" rx=".8" ry="1.6" fill="#fff" opacity=".75"/></g></g>`;k++;}}
  return `<svg class="ng88-gar" width="${W}" height="${y0+sag+18}" viewBox="0 0 ${W} ${y0+sag+18}" aria-hidden="true"><path d="${wire}" fill="none" stroke="#2f5a3c" stroke-width="1.6"/>${b}</svg>`;}
// ветка: стебель по дуге, хвоя штрихами трёх тонов, сверху — иней
function ngTwig88(x0,y0,x1,y1,bend,len,r){const G3C=['#1d5a36','#2f7d4a','#4a9a5c'],mx=(x0+x1)/2-(y1-y0)*bend,my=(y0+y1)/2+(x1-x0)*bend,P=t=>[(1-t)*(1-t)*x0+2*t*(1-t)*mx+t*t*x1,(1-t)*(1-t)*y0+2*t*(1-t)*my+t*t*y1],D=['','','',''];
  const n=Math.round(Math.hypot(x1-x0,y1-y0)/1.5);for(let i=0;i<=n;i++){const t=i/n,p=P(t),q=P(Math.min(1,t+.02)),pp=P(Math.max(0,t-.02)),a=Math.atan2(q[1]-pp[1],q[0]-pp[0]),L=len*(1-.55*t)*(.8+r()*.4);
    [-1,1].forEach(s=>{const b=a+s*(.62+r()*.3),k=Math.floor(r()*3),ex=p[0]+Math.cos(b)*L,ey=p[1]+Math.sin(b)*L;D[k]+=`M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`;if(Math.sin(b)<-.25&&r()<.4)D[3]+=`M${(p[0]*.45+ex*.55).toFixed(1)} ${(p[1]*.45+ey*.55).toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`;});}
  return `<path d="M${x0} ${y0}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1} ${y1}" stroke="#5a3d28" stroke-width="1.8" fill="none"/>`+D.map((d,k)=>`<path d="${d}" stroke="${k<3?G3C[k]:'#eef6ff'}" stroke-width="${k<3?1.25:1.1}" stroke-linecap="round" fill="none"/>`).join('');}
function ngBall88(x,y,R,c,c2,h){return `<path d="M${x} ${y-R-h}V${y-R}" stroke="#d9b65a" stroke-width=".8"/><rect x="${x-R*.24}" y="${y-R*1.22}" width="${R*.48}" height="${R*.34}" rx=".6" fill="#e6c46a"/><circle cx="${x}" cy="${y}" r="${R}" fill="${c}"/><path d="M${x-R*.96} ${y+R*.1}Q${x} ${y+R*.62} ${x+R*.96} ${y+R*.1}" stroke="${c2}" stroke-width="${(R*.2).toFixed(1)}" fill="none"/><circle cx="${x}" cy="${y}" r="${R}" fill="url(#ngb88)"/>`;}
const NG88_DEF='<defs><radialGradient id="ngb88" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".22" stop-color="#fff" stop-opacity=".18"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>';
function ngBranch88(){const r=mulberry32(88);return `<svg viewBox="0 0 112 96" aria-hidden="true">${NG88_DEF}${ngTwig88(4,14,104,34,.12,15,r)}${ngTwig88(4,14,78,66,.1,14,r)}${ngTwig88(4,14,34,84,-.06,12,r)}${ngBall88(82,48,8.5,'#c8202a','#f3d27a',8)}${ngBall88(52,68,10.5,'#d9a62e','#fff3cf',9)}${ngBall88(22,62,7,'#2a62b8','#dfeaff',7)}</svg>`;}
// сугроб по верхнему краю плашки: W — ширина, H — высота
function ngDrift88(W,H,seed){const r=mulberry32(seed||5),n=Math.max(4,Math.round(W/46));let d=`M0 ${H}`,x=0,y=H*.62;d+=`C0 ${y} 2 ${y} 6 ${y}`;x=6;for(let i=0;i<n;i++){const nx=i===n-1?W-6:6+(W-12)*(i+1)/n,ny=H*(.22+r()*.5),c=(nx-x)/2;d+=`C${(x+c).toFixed(1)} ${y.toFixed(1)} ${(nx-c).toFixed(1)} ${ny.toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`;x=nx;y=ny;}
  d+=`C${W-1} ${y.toFixed(1)} ${W} ${H*.7} ${W} ${H}Z`;return `<svg class="ng88-drift" width="${W}" height="${H+3}" viewBox="0 0 ${W} ${H+3}" aria-hidden="true"><path d="${d}" transform="translate(0 2.4)" fill="#8fb0d0" opacity=".75"/><path d="${d}" fill="#f6faff"/></svg>`;}
/* ---------- падающий снег: один лёгкий холст, 30 кадров в секунду, стоит, когда его не видно ---------- */
function ngSnow88(box,o){o=o||{};const cv=document.createElement('canvas');cv.className='ng88-snow';cv.setAttribute('aria-hidden','true');box.insertBefore(cv,o.last?null:box.firstChild);
  const S={cv,raf:0,last:0,P:[],n:o.n||60,vis:o.vis||(()=>true),frames:0,off:false},g=cv.getContext('2d');if(!g)return S;
  const fit=()=>{const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}};
  const mk=y=>{const z=Math.random();return {x:Math.random(),y:y===undefined?-.03:y,z,r:.7+z*z*2.5,v:16+z*38,ph:Math.random()*6.28,a:.35+z*.5};};
  for(let i=0;i<S.n;i++)S.P.push(mk(Math.random()));
  const draw=dt=>{fit();const W=cv.width,H=cv.height;g.clearRect(0,0,W,H);g.fillStyle='#fff';for(let i=0;i<S.P.length;i++){let p=S.P[i];p.ph+=dt*(.5+p.z);p.y+=p.v*dt/Math.max(H,1);if(p.y>1.03)p=S.P[i]=mk();const x=p.x*W+Math.sin(p.ph)*(8+p.z*12),y=p.y*H;g.globalAlpha=p.a;g.beginPath();g.arc(x,y,p.r,0,6.2832);g.fill();}g.globalAlpha=1;S.frames++;};
  S.stop=()=>{S.off=true;cancelAnimationFrame(S.raf);S.raf=0;cv.remove();};
  if(REDUCE){draw(0);return S;}
  const loop=now=>{S.raf=0;if(S.off||!cv.isConnected)return;if(document.hidden||!S.vis()){S.last=0;S.tm=setTimeout(()=>{if(!S.off&&!S.raf)S.raf=requestAnimationFrame(loop);},500);return;}
    if(now-S.last>=32){draw(S.last?Math.min(.08,(now-S.last)/1000):.03);S.last=now;}S.raf=requestAnimationFrame(loop);};
  S.raf=requestAnimationFrame(loop);return S;}
/* ---------- меню ---------- */
function ngMenuOff88(){if(NG88.snow){NG88.snow.stop&&NG88.snow.stop();NG88.snow=null;}if(typeof MS!=='undefined'&&MS){MS.classList.remove('ng88');MS.querySelectorAll('.ng88-x').forEach(e=>e.remove());}}
function ngMenu88(){ngMenuOff88();if(!ngOn88()||!MS||MS.hidden)return;const box=MS.querySelector('.menu-titlebox'),logo=box&&box.querySelector('.menu-logo88');if(!box||!logo)return;MS.classList.add('ng88');
  const add=(p,h,c,b)=>{const e=document.createElement('div');e.className='ng88-x '+c;e.innerHTML=h;p.insertBefore(e,b===undefined?p.firstChild:b);return e;};
  const W=Math.round(box.clientWidth||330);add(box,ngGarland88(W,W>420?4:3),'ng88-top');
  add(box,ngBranch88(),'ng88-br l');add(box,ngBranch88(),'ng88-br r');
  const hi=document.createElement('button');hi.type='button';hi.className='ng88-x ng88-hi';hi.setAttribute('data-act','ngCard88');hi.innerHTML=`<i aria-hidden="true">❄</i><b>${ngHi88()}</b><i aria-hidden="true">❄</i>`;box.insertBefore(hi,box.querySelector('.menu-author'));
  const bt=MS.querySelector('.menu-btns');if(bt)add(bt,ngDrift88(Math.round(bt.clientWidth||320),13),'ng88-dr');
  const sec=MS.querySelector('.menu-sec');if(sec&&typeof ngRace88==='function'&&ngRaceOk88()){const b=document.createElement('button'),odd=sec.children.length%2;b.type='button';b.className='btn block ng88-x ng88-go'+(odd?'':' wide');b.setAttribute('data-act','ngRace88');b.textContent='Новогодний заезд';sec.appendChild(b);}
  NG88.snow=ngSnow88(MS,{n:innerWidth>700?90:60,vis:()=>!MS.hidden&&(typeof sheet==='undefined'||!sheet||sheet.hidden)&&!document.getElementById('ng88card')});NG88.snow.cv.classList.add('ng88-x');}
if(typeof document!=='undefined'&&typeof showMainMenu==='function'){
  {const f0=showMainMenu;showMainMenu=function(){const r=f0.apply(this,arguments);try{ngMenu88();ngCardAuto88();}catch(e){errQuiet(e);}return r;};}
  {const f0=hideMainMenu;hideMainMenu=function(){try{ngMenuOff88();ngCardClose88();}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
}
/* ---------- открытка: сама — один раз на год, потом — по поздравительной строке ---------- */
function ngCardSeen88(){try{return +localStorage.getItem(NG88.y)||0;}catch(e){return 9999;}}
// проверки ставят avt-tips3d или avt-film больше, чем бывает у игрока, — им открытка не мешает (у игрока tips3d — не больше 2)
function ngTest88(){try{return (navigator.webdriver&&!window.NG88_FORCE)||+localStorage.getItem('avt-tips3d')>2||localStorage.getItem('avt-film')==='9';}catch(e){return false;}}
function ngCardAuto88(){if(!ngOn88()||ngCardSeen88()>=ngYear88()||ngTest88()||document.getElementById('ng88card'))return false;// сначала — выбор языка (74a-lang88.js), если он на экране; открытка — после него
  const go=()=>{if(MS.hidden||!ngOn88()||ngCardSeen88()>=ngYear88())return;if(document.getElementById('lang88')||typeof sheet!=='undefined'&&sheet&&!sheet.hidden){setTimeout(go,600);return;}ngCard88();};setTimeout(go,650);return true;}
function ngCardClose88(){const e=document.getElementById('ng88card');if(!e)return false;if(e._sn&&e._sn.stop)e._sn.stop();e.remove();return true;}
// рисунок открытки: ночь, луна, ёлки, старинная машина везёт ёлку и подарки
function ngScene88(){const r=mulberry32(2027),st=[];for(let i=0;i<34;i++)st.push(`<circle cx="${(r()*340).toFixed(0)}" cy="${(r()*78).toFixed(0)}" r="${(.4+r()*.9).toFixed(1)}" fill="#fff" opacity="${(.35+r()*.6).toFixed(2)}"/>`);
  const fir=(x,y,h,c,sn)=>{let s=`<rect x="${x-h*.035}" y="${y-h*.1}" width="${h*.07}" height="${h*.12}" fill="#3a2a1e"/>`;[[.1,.5,.36],[.33,.42,.3],[.56,.42,.22]].forEach(([b,hh,w])=>{const yb=y-h*b,yt=yb-h*hh;s+=`<path d="M${x} ${yt.toFixed(1)}L${(x+h*w).toFixed(1)} ${yb.toFixed(1)}Q${x} ${(yb+h*.06).toFixed(1)} ${(x-h*w).toFixed(1)} ${yb.toFixed(1)}Z" fill="${c}"/>`;if(sn)s+=`<path d="M${x} ${yt.toFixed(1)}L${(x+h*w*.52).toFixed(1)} ${(yt+h*hh*.52).toFixed(1)}Q${(x+h*w*.2).toFixed(1)} ${(yt+h*hh*.4).toFixed(1)} ${x} ${(yt+h*hh*.56).toFixed(1)}Q${(x-h*w*.2).toFixed(1)} ${(yt+h*hh*.4).toFixed(1)} ${(x-h*w*.52).toFixed(1)} ${(yt+h*hh*.52).toFixed(1)}Z" fill="#eef5ff"/>`;});return s;};
  const wheel=(x,y,R)=>{let s=`<circle cx="${x}" cy="${y}" r="${R}" fill="#17181c"/><circle cx="${x}" cy="${y}" r="${R*.74}" fill="#f0dca6"/><circle cx="${x}" cy="${y}" r="${R*.62}" fill="#5b1218"/>`;for(let i=0;i<10;i++){const a=i*Math.PI/5;s+=`<path d="M${x} ${y}L${(x+Math.cos(a)*R*.68).toFixed(1)} ${(y+Math.sin(a)*R*.68).toFixed(1)}" stroke="#f0dca6" stroke-width="1.5"/>`;}return s+`<circle cx="${x}" cy="${y}" r="${R*.2}" fill="#d9a62e"/>`;};
  return `<svg class="ng88-sc" viewBox="0 0 340 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="ngs88" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1c3c"/><stop offset=".6" stop-color="#28508a"/><stop offset="1" stop-color="#7fa6cf"/></linearGradient><linearGradient id="ngr88" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8483e"/><stop offset=".45" stop-color="#c01f26"/><stop offset="1" stop-color="#7a1118"/></linearGradient><linearGradient id="ngl88" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></linearGradient><radialGradient id="ngm88"><stop offset="0" stop-color="#fff6d8"/><stop offset=".3" stop-color="#fff0c0"/><stop offset=".34" stop-color="#fff0c0" stop-opacity=".35"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></radialGradient></defs>
  <rect width="340" height="170" fill="url(#ngs88)"/>${st.join('')}<circle cx="284" cy="34" r="44" fill="url(#ngm88)"/>
  <path d="M0 112Q50 84 104 104T214 96T340 108V170H0Z" fill="#b9d0e8"/>${fir(26,122,52,'#1d4a3c',1)}${fir(56,118,38,'#24584a',1)}${fir(304,124,60,'#1d4a3c',1)}${fir(272,117,36,'#24584a',1)}${fir(330,122,40,'#24584a',1)}
  <path d="M0 126Q80 112 170 122T340 120V170H0Z" fill="#dfeafa"/><path d="M0 146Q90 138 190 144T340 141V170H0Z" fill="#f7fbff"/>
  <path d="M242 122L340 104V146L242 132Z" fill="url(#ngl88)"/>
  <g transform="rotate(-9 150 74)">${(()=>{let s='<path d="M94 78H214" stroke="#5a3d28" stroke-width="4" stroke-linecap="round"/>';[[104,15],[124,18],[145,15],[166,11],[185,7]].forEach(([x,w],i)=>{s+=`<path d="M${x-9} ${78-w}Q${x-4} 78 ${x-9} ${78+w}L${x+27} 78Z" fill="${i%2?'#2c7a4c':'#215f3c'}"/>`;});return s+[[106,70,'#ffd24a'],[118,86,'#ff6a5a'],[134,68,'#5ab4ff'],[150,84,'#ffd24a'],[166,74,'#ff6a5a'],[182,81,'#5ad06a']].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="2.7" fill="${q[2]}"/>`).join('');})()}</g>
  <path d="M100 88H176V92H100Z" fill="#2a1c14"/><path d="M108 92L104 112M168 92L176 112M138 92V112" stroke="#2a1c14" stroke-width="2.6"/>
  <path d="M84 134V113Q84 107 91 107H180L188 113H232Q240 113 240 120V134Z" fill="url(#ngr88)"/><path d="M88 111H178" stroke="#ffb0a4" stroke-width="1.4" opacity=".8"/><path d="M190 118H233M190 122.500H233M190 127H233" stroke="#5b0d13" stroke-width="1.3" opacity=".75"/><path d="M130 110V133M172 110V133" stroke="#7a1118" stroke-width="1"/>
  <path d="M72 134Q76 114 98 115Q117 116 121 134" fill="none" stroke="#5b0d13" stroke-width="4.600"/><path d="M198 134Q202 115 221 115Q240 116 244 134" fill="none" stroke="#5b0d13" stroke-width="4.600"/><path d="M118 135H202" stroke="#2a1c14" stroke-width="4"/>
  <circle cx="244" cy="117" r="5.600" fill="#d9a62e"/><circle cx="245.500" cy="117" r="4" fill="#fff6cf"/><path d="M239 110H242V135H239Z" fill="#e0b64a"/>
  <g><path d="M146 107V95Q148 88 155 88T164 96V107Z" fill="#2c4a78"/><path d="M158 97L172 100" stroke="#2c4a78" stroke-width="4" stroke-linecap="round"/><path d="M174 96L170 107" stroke="#1a120c" stroke-width="2.200"/><circle cx="156" cy="82" r="6" fill="#f0c8a4"/><path d="M149.500 80Q150 71 158 70.500Q147 63 139 72Q144 72 149.500 80Z" fill="#d2222c"/><path d="M149 80.500Q155 76.500 162.500 78.500" stroke="#fff" stroke-width="3.200" stroke-linecap="round"/><circle cx="139" cy="72.500" r="2.800" fill="#fff"/><path d="M148 90Q138 88 128 92" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></g>
  <g><rect x="92" y="95" width="17" height="13" fill="#2f7d4a"/><path d="M100.500 95V108M92 101.500H109" stroke="#ffd24a" stroke-width="2"/><rect x="112" y="99" width="13" height="9" fill="#e0b64a"/><path d="M118.500 99V108" stroke="#c01f26" stroke-width="2"/><path d="M100.500 95Q95 89 97 94M100.500 95Q106 89 104 94" stroke="#ffd24a" stroke-width="1.600" fill="none"/></g>
  ${wheel(98,138,16)}${wheel(221,138,16)}<path d="M66 154Q90 149 116 153T200 153T262 153" stroke="#c9dbef" stroke-width="2.400" fill="none"/></svg>`;}
function ngCard88(){if(typeof document==='undefined')return;ngCardClose88();try{localStorage.setItem(NG88.y,String(ngYear88()));}catch(e){errQuiet(e);}
  const el=document.createElement('div');el.id='ng88card';el.setAttribute('role','dialog');el.setAttribute('aria-label',ngHi88());
  el.innerHTML=`<div class="ng88-card"><div class="ng88-pic">${ngScene88()}${ngGarland88(340,3,{per:4})}<img src="${LOGO88}" alt="" width="77" height="72"></div>
    <div class="ng88-t"><small>${esc(GAME_NAME88)}</small><h2>${ngHi88()}</h2><p>Эта игра — подарок от Алексея Кечко.</p><p>Пусть год будет быстрым, дорога — ровной, а мотор — громким.</p>
    <div class="ng88-b"><button class="btn primary block" data-act="ngClose88">Поехали!</button>${typeof ngRace88==='function'&&ngRaceOk88()?'<button class="btn block" data-act="ngRace88">Новогодний заезд</button>':''}</div></div></div>`;
  document.body.appendChild(el);el._sn=ngSnow88(el,{n:44,last:1});el.addEventListener('click',e=>{if(e.target===el||e.target===(el._sn&&el._sn.cv))ngCardClose88();});}
ACT.ngCard88=()=>ngCard88();ACT.ngClose88=()=>ngCardClose88();
if(typeof window!=='undefined'&&window.androidBack){const f0=window.androidBack;window.androidBack=function(){if(ngCardClose88())return true;return f0.apply(this,arguments);};}
/* ---------- выключатель в «Звук и графика» ---------- */
function ngSet88(on){AU.on.ng88=!!on;auApply();try{ngChanged88();}catch(e){errQuiet(e);}}
// облик сменился: снимки и модели с колпаками и без — заново
function ngChanged88(){if(typeof STU!=='undefined'){STU.cache.clear();if(STU.cvs)STU.cvs.clear();}if(typeof MS!=='undefined'&&MS&&!MS.hidden){ngMenu88();if(typeof title82Menu==='function'&&typeof ngMus88==='function')ngMus88();}else if(typeof G!=='undefined'&&G&&typeof render==='function')render();}
ACT.ngSet88=()=>{ngSet88(AU.on.ng88===false);openSettings();};
{const f0=openSettings;openSettings=function(){const r=f0.apply(this,arguments);try{const b=document.querySelector('#sheet [data-act=demoToggle]');if(b){const on=AU.on.ng88!==false,e=document.createElement('button');e.className='btn'+(on?' primary':'');e.setAttribute('data-act','ngSet88');e.textContent='Новогоднее оформление: '+(on?'вкл':'выкл');b.parentNode.appendChild(e);
    const p=document.createElement('p');p.className='small muted';p.style.marginTop='4px';p.textContent='Новогоднее оформление видно с 20 декабря по 14 января. На ход партии оно не влияет.';b.parentNode.parentNode.insertBefore(p,b.parentNode.nextSibling);}}catch(e){errQuiet(e);}return r;};}
