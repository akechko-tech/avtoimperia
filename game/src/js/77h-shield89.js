/* ================= 0.89 (89.18): ЩИТ ДОСТИЖЕНИЯ =================
   Слово автора 2 января: «Некрасивая ачивка… Вот тебе пример, как лучше», о вырезках из фотографий: «машину видно криво… Вот здесь машину
   видно нормально, а не криво, ещё и завод». Образец — второй щит автора (Crosley, 1948).
   Слои: картина в окне → рамка (docs/img/shield/fr-<металл>.webp, без единой буквы, окно прозрачное: tools/shield89/frame.py) → живой текст (SVG,
   та же сетка 1199×1312, русский и английский, длинная строка ужимается по настоящей ширине) → блик.
   Картина: spec.img → docs/img/shield/<ключ>.webp (рисованные картины автора: tools/shield89/README.md); файла нет — сцена игры: машина,
   мотоцикл или самолёт из 3D-моделей игры, ровно, в три четверти, камера на высоте фар, на нарисованном вечернем фоне по теме
   (завод, трасса, пляж рекордов, аэродром, море, порт, город) — 77h2-scene89.js.
   shield89HTML(spec,{small,back,off}) — разметка; shield89Show(spec) — показ на весь экран: вырастает, блик, звук, нажатие — оборот, «Дальше», ✕.
   spec: {id, metal:'bronze'|'red'|'blue'|'violet'|'plat', rare, brand, sub, head, num, unit, lines:[3], plate, plate2, img, icon,
          hist:{who,story,end,src,credit}, mine:{carId,y,m,race,text,ahead}} — от achSpec89; необязательно: scene (factory|track|beach|airfield|sea|port|town), c (страна), y (год),
          car (облик модели), paint, no (номер), cond — условие для не взятой (строка или до трёх строк). */
const SH89={dir:'img/shield/',n:0,specs:new Map(),bad:new Set(),q:[],t:0,fonts:0,open:null,then:null,io:null};
const SH89_MET={bronze:['#ffe9d6','#eeb48c','#c07a4e','#8a4a28','#e0a078','#4a2210'],red:['#fff6d0','#fbdc8c','#e8ab3e','#b97420','#fbd578','#6b3c0a'],plat:['#ffffff','#f4f8ff','#cdd8ea','#8f9db8','#f2f6ff','#39465e']};
SH89_MET.blue=SH89_MET.violet=SH89_MET.red;
const sh89Met=m=>SH89_MET[m]?m:'red';
// знак между двумя линиями: центр 0,0, ширина до 84
const SH89_IC={car:'<path d="M-42 6 Q-42 -4 -30 -5 L-24 -6 Q-15 -18 -4 -18 H8 Q18 -18 25 -7 Q41 -6 42 3 V9 H33 A9 9 0 0 0 15 9 H-14 A9 9 0 0 0 -32 9 H-42 Z"/><circle cx="-23" cy="10" r="6.6"/><circle cx="24" cy="10" r="6.6"/>',
  plane:'<path d="M0 -22 Q3 -20 3 -12 L3 -7 L40 -3 L40 3 L3 4 L2 14 L12 18 L12 21 L-12 21 L-12 18 L-2 14 L-3 4 L-40 3 L-40 -3 L-3 -7 L-3 -12 Q-3 -20 0 -22 Z"/><path d="M-12 -23 h24 v2.4 h-24 Z"/>',
  cup:'<path d="M-15 -20 H15 V-8 Q15 6 4 9 V14 H10 V20 H-10 V14 H-4 V9 Q-15 6 -15 -8 Z M-19 -16 H-27 Q-28 0 -14 3 L-16 -1 Q-22 -3 -21 -11 H-18 Z M19 -16 H27 Q28 0 14 3 L16 -1 Q22 -3 21 -11 H18 Z"/>',
  flag:'<path d="M-20 -21 h4 V21 h-4 Z"/><path fill-rule="evenodd" d="M-14 -20 H22 V6 H-14 Z M-11 -17 h7.5 v6.7 h-7.5 Z M4 -17 h7.5 v6.7 h-7.5 Z M-3.5 -10.3 h7.5 v6.6 h-7.5 Z M11.5 -10.3 h7.5 v6.6 h-7.5 Z M-11 -3.7 h7.5 v6.7 h-7.5 Z M4 -3.7 h7.5 v6.7 h-7.5 Z"/>',
  gauge:'<path fill-rule="evenodd" d="M-24 14 A25 25 0 1 1 24 14 L18 11 A19 19 0 1 0 -18 11 Z"/><path d="M-3 4 L14 -11 L3 7 A4 4 0 1 1 -3 4 Z"/>',
  moto:'<path fill-rule="evenodd" d="M-24 -2 a12 12 0 1 1 -.1 0 Z m0 5 a7 7 0 1 0 .1 0 Z M24 -2 a12 12 0 1 1 -.1 0 Z m0 5 a7 7 0 1 0 .1 0 Z"/><path d="M-20 -8 H-2 L4 -13 H14 L10 -20 H18 V-16 L27 8 L23 10 L16 -7 L8 9 H-10 L-14 -3 H-20 Z"/>',
  ship:'<path d="M-38 4 H38 L30 18 H-30 Z M-22 -8 H20 V2 H-22 Z M-10 -20 H-2 V-10 H-10 Z M4 -20 H12 V-10 H4 Z"/>',
  town:'<path d="M-34 18 V-6 H-18 V-18 H0 V-2 H14 V-12 H34 V18 Z"/>',factory:'<path d="M-34 18 V-2 L-18 -12 V-2 L-2 -12 V-2 L14 -12 V-20 H22 V18 Z"/>',star:'<path d="M0 -22 L6 -7 L22 -6 L10 4 L14 20 L0 11 L-14 20 L-10 4 L-22 -6 L-6 -7 Z"/>'};
const SH89_ICA={cars:'car',wins:'flag',titles:'cup',aaa:'cup',f:'flag',records:'gauge',air:'plane',motos:'moto',export:'ship',dealers:'town',share:'town',trophy:'cup',globe:'ship','🚗':'car','🏁':'flag','🏆':'cup','⏱':'gauge','✈':'plane','🏍':'moto','🌍':'ship','🏭':'factory','🚢':'ship','📊':'town','⚔':'plane','🛩':'plane','🥇':'cup'};
const sh89Icon=s=>{const k=String(s.icon||'').replace(/\uFE0F/g,'');return SH89_IC[k]?k:SH89_ICA[k]||SH89_ICA[String(s.id||'').replace(/[^a-z].*$/,'')]||'star';};
/* ---------- живой текст ---------- */
// строка: fs — желаемый размер, max — место по ширине; настоящая ширина меряется после вставки (sh89Fit), до неё — оценка по числу букв
function sh89T(x,y,txt,fs,max,font,extra,o){o=o||{};const t=String(txt==null?'':txt);if(!t)return '';const k=o.k||.56,ls=o.ls||0,w=t.length*(fs*k+ls),q=w>max?fs*max/w:fs;
  return `<text x="${x}" y="${y}" text-anchor="middle" data-m="${max}" data-f="${fs}" data-l="${ls}" style="font:${font.replace('$',q.toFixed(1)+'px')};letter-spacing:${(ls*q/fs).toFixed(2)}px${o.up?';text-transform:uppercase':''}${o.num?";font-feature-settings:'lnum';word-spacing:-.13em":''}" ${extra||''}>${esc(t)}</text>`;}
const SH89_F={b:"700 $ 'Sh Serif','Old Standard TT',Georgia,serif",i:"italic 400 $ 'Sh Serif','Old Standard TT',Georgia,serif",n:"900 $ 'Sh Num','Playfair Display',Georgia,serif",s:"400 $ 'Sh Script','Playfair Display',Georgia,cursive",o:"700 $ 'Sh Cond','Big Shoulders Display',Arial Narrow,sans-serif"};
const sh89Sub=s=>(Array.isArray(s.sub)?s.sub:String(s.sub||'').split(/\n|\s*\|\s*/)).map(x=>String(x||'').trim()).filter(Boolean).slice(0,2);
function sh89Svg(s,small,off,u){const g=SH89_MET[sh89Met(s.metal)],cr=off?'#8d99ab':s.metal==='plat'?'#f1f4fa':'#f8ecd2',F=SH89_F,sub=small?[]:sh89Sub(s),I=sh89Icon(s),L=[].concat(off&&s.cond||s.lines||[]).map(x=>String(x==null?'':x).trim()).filter(Boolean).slice(0,3),num=String(s.num==null?'':s.num).replace(/\s/g,'\u00a0'),
    uw=s.unit?Math.min(200,String(s.unit).length*40+24):0,sh=small?'':`filter="url(#${u}s)"`,dk=off?'#96a2b3':'#15171b';
  const br=String(s.brand||''),caps=br.length>3&&br===br.toUpperCase()&&/[A-ZА-ЯЁ]/.test(br),/* фамилия гонщика прописными — прямым узким шрифтом, рукописный для прописных не годится */cyr=/[А-Яа-яЁё]/.test(br),brandY=!sub.length?204:cyr||caps||br.length>14?196:182;
  let h=`<defs><linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".2" stop-color="${g[1]}"/><stop offset=".52" stop-color="${g[2]}"/><stop offset=".64" stop-color="${g[3]}"/><stop offset=".82" stop-color="${g[4]}"/><stop offset="1" stop-color="${g[2]}"/></linearGradient>
<linearGradient id="${u}e" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".5" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[3]}"/></linearGradient><path id="${u}r" d="M330 88 Q600 30 870 88"/>${small?'':`
<filter id="${u}x" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .25 0 0 0 0 .12 0 0 0 0 0 0 0 0 1.6 -.66" result="d"/><feComposite in="d" in2="SourceAlpha" operator="in" result="q"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="q"/></feMerge></filter>
<filter id="${u}s" x="-10%" y="-40%" width="120%" height="190%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#000" flood-opacity=".9"/></filter><filter id="${u}d" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#000" flood-opacity=".9"/></filter>`}</defs>`;
  // лента
  const rb='ДОСТИЖЕНИЕ',rt=(c,dy,o)=>`<text dy="${dy}" text-anchor="middle" data-m="404" data-f="60" data-l="1" style="font:${F.b.replace('$','54px')}" fill="${c}"${o?` opacity="${o}"`:''}><textPath href="#${u}r" startOffset="50%">${esc(rb)}</textPath></text>`;
  h+=rt('#fff3c8',0,.7)+rt(off?'#1d2530':'#1c130a',-2);
  // имя марки или гонщика, под ним — завод и город
  if(br&&!off){const red=!cyr&&!caps&&br.length<=14&&sub.length>0,fs=caps?104:br.length>12?104:red?114:132;
    h+=`<g transform="rotate(${red?-4:0} 600 ${brandY})" ${small?'':`filter="url(#${u}d)"`}>${sh89T(600,brandY,br,fs,sub.length?470:520,caps?'italic '+F.o:F.s,`fill="#fbefd4" stroke="#0a1626" stroke-width="6" paint-order="stroke"`,{k:caps?.56:.45,ls:caps?4:0})}</g>`;
    if(red)h+=`<path d="M450 226 Q438 226 447 216 Q560 192 812 180 Q640 202 468 228 Z" fill="${s.metal==='bronze'?'#2f8a4c':s.metal==='blue'?'#2f62c8':s.metal==='violet'?'#8a45c4':'#d8232a'}" ${sh}/>`;
    sub.forEach((t,i)=>{h+=sh89T(600,i?275:249,t,i?20:28,i?300:340,F.o,`fill="#f3e9d2" class="sh89-ln" ${sh}`,{ls:i?3:4,k:.52,up:1});});}
  // заголовок и число — полностью, «10 000», не «10 тыс.»
  h+=sh89T(600,small?648:636,s.head,small?82:62,small?760:690,F.b,`fill="${cr}" ${sh}`,{k:.54});
  const nx=600-uw/2,nfs=small?250:196,ny=small?846:792,nm=612-uw,nt=a=>sh89T(nx,ny,num,nfs,nm,F.n,a+' class="sh89-n"',{k:.56,num:1});
  if(off)h+=nt('fill="#75839a"');else if(small)h+=nt(`fill="${g[5]}" stroke="${g[5]}" stroke-width="10" stroke-linejoin="round" transform="translate(0 5)"`)+nt(`fill="url(#${u}g)" stroke="url(#${u}e)" stroke-width="5"`);
  else h+=`<g filter="url(#${u}d)">${nt(`fill="${g[5]}" stroke="${g[5]}" stroke-width="10" stroke-linejoin="round"`)}</g>${nt(`fill="url(#${u}e)" stroke="url(#${u}e)" stroke-width="6" stroke-linejoin="round"`)}<g filter="url(#${u}x)">${nt(`fill="url(#${u}g)"`)}</g>`;
  if(s.unit)h+=`<text class="sh89-u" x="${600+nm/2}" y="${ny}" text-anchor="middle" style="font:${F.b.replace('$','66px')}" fill="${off?'#75839a':g[1]}" ${sh}>${esc(s.unit)}</text>`;
  h+=`<g${small?' transform="translate(0 72)"':''}><g fill="${off?'#4f5b6b':g[1]}" ${sh}><path d="M318 820 H532 V823.4 H336 Z M352 828.4 H532 V830.6 H368 Z M882 820 H668 V823.4 H864 Z M848 828.4 H668 V830.6 H832 Z"/></g><g transform="translate(600,826)" fill="${off?'#5d6a7b':g[1]}" ${sh}>${SH89_IC[I]}</g></g>`;
  // три строки, табличка, ярлык; в коллекции строки не прочесть — их нет, зато цифра крупнее
  if(!small)L.forEach((t,i)=>{h+=sh89T(600,876+(i+(3-L.length)/2)*38.5,t,39,[770,740,680][i],F.i,`fill="${cr}" ${sh}`,{k:.5});});
  const p2=small||off?'':String(s.plate2||''),pf=small?72:58,pl=s.plate,py=p2?1040:1056;
  h+=(off?'':sh89T(600,py+2.5,pl,pf,570,F.b,'fill="#fff" opacity=".6"',{k:.6}))+sh89T(600,py,pl,pf,570,F.b,`fill="${dk}"`,{k:.6});
  if(p2)h+=sh89T(600,1079,p2,27,400,F.o,`fill="${dk}" class="sh89-p2" data-c="${off?'#4a5666':{bronze:'#1f7a3d',blue:'#1f4db0',violet:'#6a2fa8'}[s.metal]||'#b3161d'}"`,{ls:3,k:.52,up:1});
  h+=sh89T(600,1138,off?'Не взято':s.rare,small?44:34,small?226:206,F.b,`fill="${cr}" ${sh}`,{ls:5,k:.72,up:1});
  return `<svg class="sh89-t" viewBox="0 0 1199 1312" aria-hidden="true">${h}</svg>`;}
// подгон строк по настоящей ширине: шрифты свои, ширина букв у русского и английского разная
function sh89Fit(root){(root||document).querySelectorAll('.sh89 text[data-m]').forEach(t=>{const m=+t.dataset.m,f=+t.dataset.f,l=+t.dataset.l;t.style.fontSize=f+'px';t.style.letterSpacing=l+'px';let w=0;try{w=t.getComputedTextLength();}catch(e){return;}if(!w)return;const k=w>m?m/w:1;if(k<1){t.style.fontSize=(f*k).toFixed(2)+'px';t.style.letterSpacing=(l*k).toFixed(2)+'px';}
    // черты по бокам строки — от её настоящей ширины
    const ln=t.classList.contains('sh89-ln'),p2=t.classList.contains('sh89-p2');if(ln||p2){const q=t.nextElementSibling;if(q&&q.classList.contains('sh89-hr'))q.remove();const hw=Math.min(w,m)/2+14,y=+t.getAttribute('y')-(p2?10:8),a=p2?Math.min(100,290-hw):Math.min(52,222-hw);if(a>12){const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('class','sh89-hr');e.setAttribute('d',`M${600-hw} ${y}h${-a}M${600+hw} ${y}h${a}`);e.setAttribute('stroke',p2?t.dataset.c:'#f3e9d2');e.setAttribute('stroke-width',p2?5:2);e.setAttribute('opacity',p2?1:.8);t.after(e);}}
    if(t.classList.contains('sh89-n')){const s=t.ownerSVGElement.querySelector('.sh89-u');if(s){const z=Math.min(w,m),uw=s.getComputedTextLength(),x0=600-(z+uw+20)/2;t.setAttribute('x',x0+z/2);s.setAttribute('x',x0+z+20+uw/2);}}});}
/* ---------- разметка ---------- */
function shield89HTML(s,o){o=o||{};const u='sh'+(++SH89.n),m=sh89Met(s.metal),off=!!o.off;SH89.specs.set(u,s);if(SH89.specs.size>160)SH89.specs.delete(SH89.specs.keys().next().value);sh89Css();
  const say=[off?'не взято':'',s.brand,s.head,s.num,s.unit,s.plate,off?'':s.rare].filter(x=>x!=null&&x!=='').join(' ');
  const face=`<div class="sh89-f"><div class="sh89-w"><div class="sh89-pic" data-sh="${u}" data-q="${o.small?1:2}"></div></div><img class="sh89-fr" src="${SH89.dir}fr-${m}.webp" alt="" onerror="this.parentNode.classList.add('nofr')">${sh89Svg(s,o.small,off,u)}${o.small?'':'<i class="sh89-gl"></i><i class="sh89-sp a"></i><i class="sh89-sp b"></i><i class="sh89-sp c"></i>'}</div>`;
  sh89Scan();return `<div class="sh89 ${m}${o.small?' small':''}${off?' off':''}${o.back?' back':''}" id="${u}" role="img" aria-label="${esc(say)}"><div class="sh89-i">${face}${o.small?'':sh89Back(s,u)}</div></div>`;}
// оборот: своя машина в своей окраске, дата и цифры партии, рассказ о марке и чем она кончила — с источником
function sh89Back(s,u){const H=s.hist||{},M=s.mine||{},md=sh89Own(s),dt=M.y?`${M.m!=null&&typeof MONTHS!=='undefined'&&MONTHS[M.m]?MONTHS[M.m]+' ':''}${M.y}`:'';
  const src=H.src?(/^https?:/.test(H.src)?`<a class="sh89-src" href="${esc(H.src)}" target="_blank" rel="noopener">источник</a>`:`<span>${esc(H.src)}</span>`):'';
  const mine=[md?`«${md.name}»`:'',M.race,dt].filter(Boolean).map(esc).join(' · ');
  return `<div class="sh89-b"><div class="sh89-bi"><div class="sh89-bt"><small>В вашей партии</small><div><span>${esc(String(s.head||'').replace(/:?\s*$/,':'))}</span><b>${esc(s.num==null?'':s.num)}${s.unit?' '+esc(s.unit):''}</b></div></div>
   ${md?`<div class="sh89-own" data-sh="${u}" data-own="1" data-q="2"></div>`:''}${mine?`<p class="sh89-me"><b>${mine}</b></p>`:''}${M.text?`<p>${esc(M.text)}</p>`:''}
   ${H.who||H.story||H.end?`<h4>${esc(H.who||'Как это было')}</h4>${H.story?`<p>${esc(H.story)}</p>`:''}${H.end?`<p>${esc(H.end)}</p>`:''}`:''}${M.ahead?`<p><b>Впереди:</b> ${esc(M.ahead)}</p>`:''}${src||H.credit?`<p class="sh89-cr">${src}${H.credit?`<span>${esc(H.credit)}</span>`:''}</p>`:''}</div></div>`;}
function sh89Own(s){const M=s&&s.mine;if(!M||M.carId==null||typeof G==='undefined'||!G)return null;return (G.models||[]).find(x=>x.id===M.carId)||(G.air&&G.air.models||[]).find(x=>x.id===M.carId)||null;}
/* ---------- вид ---------- */
function sh89Css(){try{if(typeof document==='undefined'||!document.head||!document.head.appendChild||document.getElementById('sh89css'))return;const st=document.createElement('style');st.id='sh89css';
  const ff=(n,f,w,i)=>[['cyrillic','U+0400-045F,U+0490-0491,U+2116'],['latin','U+0000-00FF,U+2000-206F,U+2212'],['latin-ext','U+0100-02BA,U+1E00-1E9F']].map(([k,r])=>`@font-face{font-family:'${n}';font-weight:${w};font-style:${i};font-display:swap;src:url(${SH89.dir}f/${f}-${k}-${w}-${i}.woff2) format('woff2');unicode-range:${r}}`).join('');
  st.textContent=ff('Sh Serif','pt-serif',700,'normal')+ff('Sh Serif','pt-serif',400,'italic')+ff('Sh Num','playfair-display',900,'normal')+ff('Sh Script','lobster',400,'normal')+ff('Sh Cond','oswald',700,'normal')+`
.sh89{position:relative;width:100%;aspect-ratio:1199/1312;user-select:none;-webkit-user-select:none}.sh89-i,.sh89-f,.sh89-b{position:absolute;inset:0}.sh89-i{transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,.7,.25,1)}
.sh89-f,.sh89-b{backface-visibility:hidden;-webkit-backface-visibility:hidden}.sh89-b{transform:rotateY(180deg)}.sh89.back .sh89-i{transform:rotateY(180deg)}.sh89.small .sh89-i{transform-style:flat;-webkit-transform-style:flat}
.sh89-w{position:absolute;inset:0;-webkit-clip-path:polygon(5.9% 13.2%,11% 9.6%,24% 6.9%,50% 5.5%,75.5% 6.9%,88.6% 9.8%,93.8% 13.2%,93.8% 53%,5.9% 53%);clip-path:polygon(5.9% 13.2%,11% 9.6%,24% 6.9%,50% 5.5%,75.5% 6.9%,88.6% 9.8%,93.8% 13.2%,93.8% 53%,5.9% 53%)}
.sh89-pic,.sh89-own{background:linear-gradient(#0d2340,#35557f 55%,#b98d6a 78%,#1d2836 82%,#0a1a2c)}.sh89-pic{position:absolute;left:5.67%;top:5.79%;width:88.41%;height:45.43%}.sh89-own{position:relative;width:100%;box-sizing:border-box;aspect-ratio:1060/500;margin:10px 0 8px;border-radius:8px;overflow:hidden;box-shadow:0 0 0 1px rgba(232,171,62,.55)}
.sh89-pic img,.sh89-pic canvas,.sh89-own canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%;opacity:0;transition:opacity .35s}.sh89-own canvas{object-position:50% 80%}.sh89-pic .on,.sh89-own .on{opacity:1}
.sh89-fr,.sh89-t{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.sh89-t{overflow:visible}.sh89-t text{font-feature-settings:'lnum';font-variant-numeric:lining-nums}
.sh89 .nofr{background:linear-gradient(rgba(10,26,44,0) 46%,#0a1a2c 53%);border-radius:8% 8% 50% 50%/6% 6% 34% 34%;box-shadow:inset 0 0 0 6px #c98f2e}.sh89 .nofr .sh89-fr{display:none}
.sh89.off .sh89-fr{filter:grayscale(1) brightness(.36)}.sh89.off .sh89-pic{filter:grayscale(.85) brightness(.3)}
.sh89-gl{position:absolute;inset:0;pointer-events:none;overflow:hidden;-webkit-mask:var(--fr) center/100% 100%;mask:var(--fr) center/100% 100%}.sh89-gl:before{content:'';position:absolute;top:-20%;bottom:-20%;left:-60%;width:34%;background:linear-gradient(100deg,transparent,rgba(255,246,214,.75),transparent);transform:skewX(-18deg)}
.sh89-sp{position:absolute;width:10%;aspect-ratio:1;pointer-events:none;margin:-5% 0 0 -5%;background:radial-gradient(closest-side,rgba(255,250,230,.9),rgba(255,214,140,.28) 16%,rgba(255,190,90,.07) 42%,rgba(255,190,90,0) 75%);opacity:.7}.sh89-sp.a{left:9.8%;top:7.9%}.sh89-sp.b{left:89.2%;top:7.9%}.sh89-sp.c{left:50%;top:73.6%;width:16%;margin:-8% 0 0 -8%;opacity:.5}.sh89.plat .sh89-sp{filter:hue-rotate(170deg) saturate(.5)}
.sh89-bi{position:absolute;inset:3% 4% 3%;box-sizing:border-box;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:4.5% 6%;display:flex;flex-direction:column;color:#f5ead2;font:italic 400 clamp(14px,2.3vmin,23px)/1.4 'Sh Serif','Old Standard TT',Georgia,serif;background:radial-gradient(120% 90% at 50% 0,#153456,#0b1e34 62%,#081523);border:3px solid;border-color:#fbdc8c #b97420 #8a5212 #e8ab3e;outline:2px solid #6b3c0a;outline-offset:-9px;border-radius:16px;box-shadow:0 12px 34px rgba(0,0,0,.55),inset 0 0 40px rgba(0,0,0,.5)}
.sh89.bronze .sh89-bi{border-color:#eeb48c #94542f #6d3a1e #c07a4e}.sh89.plat .sh89-bi{border-color:#fff #a3b0c8 #7886a0 #dbe4f2;outline-color:#55627c}
.sh89-bt{text-align:center;font-style:normal;padding-bottom:6px;border-bottom:1px solid rgba(232,171,62,.45)}.sh89-bt>div{display:flex;align-items:baseline;justify-content:center;gap:4px 10px;flex-wrap:wrap}.sh89-bt b{font:900 clamp(26px,5.4vmin,52px)/1.05 'Sh Num','Playfair Display',Georgia,serif;font-feature-settings:'lnum';color:#f3c35c}.sh89.plat .sh89-bt b{color:#e6edf8}.sh89.bronze .sh89-bt b{color:#e0a078}.sh89-bt small{font:700 12px/1.3 'Sh Cond',sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.85}.sh89-bt span{font-weight:700;font-style:normal}
.sh89-bi h4{margin:10px 0 2px;font:700 1.05em/1.3 'Sh Serif','Old Standard TT',Georgia,serif;color:#f3c35c}.sh89-bi p{margin:0 0 5px}.sh89-bi:before,.sh89-bi:after{content:'';flex:1 0 0}.sh89-bi>*{flex:none}.sh89-me{text-align:center}.sh89-me b{font-style:normal}.sh89-cr{font-size:12px;opacity:.85;display:flex;gap:10px;flex-wrap:wrap;align-items:center}.sh89-src{color:#9cc4ff;min-height:44px;display:inline-flex;align-items:center}
.sh89-o{position:fixed;inset:0;z-index:9200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:calc(8px + env(safe-area-inset-top,0px)) 7px calc(10px + env(safe-area-inset-bottom,0px));background:radial-gradient(90% 70% at 50% 42%,rgba(28,66,108,.97),rgba(8,20,36,.985) 70%,#050d18);color:#f5ead2;box-sizing:border-box;animation:sh89in .25s ease-out}
.sh89-o .sh89-box{width:min(calc(100vw - 14px),calc((100vh - 148px)*.9139),880px);width:min(calc(100vw - 14px),calc((100dvh - 148px)*.9139),880px);--h:min(calc(100vw - 14px),calc((100vh - 148px)*.9139),880px);height:max(calc(var(--h)*1.0943),min(calc(100vh - 148px),calc(var(--h)*1.62)));perspective:1800px;cursor:pointer;flex:none}
/* высокий экран: оборот занимает и место над и под щитом — рассказ виден без прокрутки */
.sh89-o .sh89{height:100%;aspect-ratio:auto}.sh89-o .sh89-f{inset:auto;left:0;top:50%;width:100%;aspect-ratio:1199/1312;transform:translateY(-50%)}
.sh89-x{position:absolute;right:calc(6px + env(safe-area-inset-right,0px));top:calc(6px + env(safe-area-inset-top,0px));width:48px;height:48px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(8,20,36,.72);color:#fff;font-size:20px;z-index:3;padding:0}.sh89-bb{display:flex;gap:10px;width:min(100%,460px);flex:none}.sh89-bb button{flex:1;min-height:48px;border-radius:12px;font:600 16px/1.2 var(--body,inherit);border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.07);color:#f5ead2}.sh89-bb .go{border-color:#fbdc8c;background:linear-gradient(#fbdc8c,#d8952e);color:#1c130a;font-weight:700}
@keyframes sh89in{from{opacity:0}}@media (prefers-reduced-motion:no-preference){.sh89-o .sh89-box.pop{animation:sh89pop .62s cubic-bezier(.2,1.25,.35,1) both}.sh89-o .sh89-gl:before{animation:sh89gl 1.5s .55s ease-in-out 2}.sh89-o .sh89-sp{animation:sh89sp 2.6s ease-in-out infinite alternate}.sh89-o .sh89-sp.b{animation-delay:.9s}.sh89-o .sh89-sp.c{animation-delay:1.7s}}
@keyframes sh89pop{from{transform:scale(.28);opacity:0}}@keyframes sh89gl{to{left:130%}}@keyframes sh89sp{from{opacity:.2;transform:scale(.7)}to{opacity:.95;transform:scale(1.15)}}
@media (prefers-reduced-motion:reduce){.sh89-o,.sh89-i,.sh89-pic img,.sh89-pic canvas,.sh89-own canvas{animation:none!important;transition:none!important}.sh89-gl{display:none}}
.sh89s{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 8px;margin-top:10px}.sh89s>button{display:block;width:100%;min-width:0;padding:0;border:0;background:none;color:inherit;text-align:center;font:inherit}.sh89s small{display:block;margin-top:2px;font-size:12px;line-height:1.3;color:var(--muted)}`;
  document.head.appendChild(st);}catch(e){errQuiet(e);}}
/* ---------- показ ---------- */
function sh89Close(){const el=SH89.open;if(!el)return false;SH89.open=null;el.remove();document.removeEventListener('keydown',sh89Key,true);const f=SH89.then;SH89.then=null;try{if(f)f();else if(typeof achShow81==='function')achShow81();}catch(e){errQuiet(e);}return true;}
function sh89Turn(){const q=SH89.open&&SH89.open.querySelector('.sh89');if(!q)return;const b=q.classList.toggle('back'),t=SH89.open.querySelector('.sh89-tb');if(t)t.textContent=b?'Лицо':'Оборот';}
function sh89Key(e){if(!SH89.open)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();sh89Close();}else if(e.key==='Tab'){const B=[...SH89.open.querySelectorAll('button')],i=B.indexOf(document.activeElement);e.preventDefault();B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus();}}
function sh89Sound(s){try{if(typeof AU==='undefined'||!AU.on||!AU.on.sfx)return;const m=sh89Met(s.metal);auFanfare(m==='plat'?'record':m==='violet'?'title':m==='blue'?'cup':m==='red'?'medal':'deal');}catch(e){errQuiet(e);}}
function shield89Show(s,o){o=o||{};if(typeof document==='undefined'||!document.body||!document.body.appendChild)return null;if(SH89.open){SH89.open.remove();SH89.open=null;}sh89Css();
  const el=document.createElement('div');el.className='sh89-o';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Достижение');
  el.innerHTML=`<button class="sh89-x" data-s="x" aria-label="Закрыть">✕</button><div class="sh89-box${o.quiet?'':' pop'}" data-s="t">${shield89HTML(s,{back:o.back,off:o.off})}</div><div class="sh89-bb"><button class="sh89-tb" data-s="t">${o.back?'Лицо':'Оборот'}</button><button class="go" data-s="x">Дальше</button></div>`;
  el.addEventListener('click',e=>{if(e.target.closest('a'))return;const b=e.target.closest('[data-s]');if(!b)return;if(b.dataset.s==='x')sh89Close();else sh89Turn();});
  document.body.appendChild(el);SH89.open=el;SH89.then=o.then||null;const r=el.querySelector('.sh89'),gl=el.querySelector('.sh89-gl');if(gl)gl.style.setProperty('--fr',`url(${new URL(SH89.dir+'fr-'+sh89Met(s.metal)+'.webp',location.href).href})`);
  document.addEventListener('keydown',sh89Key,true);try{el.querySelector('.go').focus({preventScroll:true});}catch(e){errQuiet(e);}if(!o.quiet)sh89Sound(s);sh89Run();return r;}
if(typeof window!=='undefined'&&window.androidBack){const f0=window.androidBack;window.androidBack=function(){if(sh89Close())return true;return f0.apply(this,arguments);};}
// новое достижение: поздравляет раздел «Достижения» (77g-ach89.js: achShow89 → shield89Show); запись со своим spec или с ключом ступени — тоже щит,
// остальное — прежняя карточка
function sh89Spec(a){if(a&&a.spec)return a.spec;if(!a||!a.k||typeof achSpec89!=='function')return null;try{return achSpec89(G,a.k,+a.lv)||null;}catch(e){errQuiet(e);return null;}}
{const f0=achShow81;achShow81=function(){const s=G;if(SH89.open)return;if(s&&s.achShow81&&s.achShow81.length&&!(s.pending&&s.pending.length)&&typeof document!=='undefined'&&document.body&&typeof document.body.appendChild==='function'){let busy=true;try{busy=typeof sheet!=='undefined'&&!sheet.hidden||typeof R!=='undefined'&&!!R||typeof FL!=='undefined'&&!!FL.on;}catch(e){busy=true;}if(busy)return;
    const S=sh89Spec(s.achShow81[0]);if(S){s.achShow81.shift();shield89Show(S);return;}}return f0.apply(this,arguments);};}
/* ---------- картины: очередь, файл по ключу или сцена игры ---------- */
function sh89Scan(){if(SH89.t||typeof requestAnimationFrame!=='function')return;SH89.t=1;requestAnimationFrame(()=>{SH89.t=0;sh89Run();});}
function sh89Run(){if(typeof document==='undefined'||!document.querySelectorAll)return;sh89Fit();
  if(!SH89.fonts&&document.fonts&&document.fonts.load){SH89.fonts=1;Promise.all(["700 20px 'Sh Serif'","italic 400 20px 'Sh Serif'","900 20px 'Sh Num'","400 20px 'Sh Script'","700 20px 'Sh Cond'"].map(f=>document.fonts.load(f,'АбвAbc10').catch(()=>0))).then(()=>{SH89.fonts=2;sh89Fit();});}
  document.querySelectorAll('.sh89 [data-sh]').forEach(el=>{if(!SH89.specs.has(el.dataset.sh)){el.removeAttribute('data-sh');return;}
    if(el.dataset.q==='1'&&typeof IntersectionObserver==='function'){if(!SH89.io)SH89.io=new IntersectionObserver(L=>L.forEach(x=>{if(!x.isIntersecting)return;SH89.io.unobserve(x.target);sh89Pic(x.target);}),{rootMargin:'250px'});if(!el.dataset.w){el.dataset.w=1;SH89.io.observe(el);}}else sh89Pic(el);});}
function sh89Pic(el){const s=SH89.specs.get(el.dataset.sh),own=!!el.dataset.own,k=!own&&s&&s.img&&/^[a-z0-9_-]+$/i.test(s.img)?s.img:'';el.removeAttribute('data-sh');if(!s)return;
  if(k&&!SH89.bad.has(k)){const im=new Image();im.alt='';im.onload=()=>im.classList.add('on');im.onerror=()=>{SH89.bad.add(k);im.remove();sh89Queue(el,s);};im.src=SH89.dir+k+'.webp';el.appendChild(im);}
  else sh89Queue(el,s,own);}
function sh89Queue(el,s,own){SH89.q.push([el,s,own]);if(SH89.q.length===1)setTimeout(sh89Pump,30);}
function sh89Pump(){const j=SH89.q[0];if(!j)return;const next=()=>{SH89.q.shift();if(SH89.q.length)setTimeout(sh89Pump,24);},[el,s,own]=j;if(!el.isConnected){next();return;}
  sh89Scene(s,el.dataset.q==='1'?.5:1,own).then(c=>{if(c&&el.isConnected){const cv=mkCanvas(c.width,c.height);cv.getContext('2d').drawImage(c,0,0);el.appendChild(cv);requestAnimationFrame(()=>cv.classList.add('on'));}next();}).catch(e=>{errQuiet(e);next();});}
