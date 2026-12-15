/* ===== 0.81 · трассы, 81.Т22: карточка-лицензия пилота вместо фото (решение автора 15 декабря: «4», «Да») =====
   Фото и узнаваемых портретов реальных людей Claude не делает — на месте фото карточка эпохи: флаг страны своего времени,
   инициалы, годы в гонках, марки, титулы (LIC81_TITLES), победы по паспортам гонок игры (PASS80). Вид — по эпохе пилота:
   бумага 1920–30-х, картон 1940–60-х, пластик с 1970-х. Если автор положит фото в docs/img/drivers/<id>.jpg — показывается фото.
   Истории — LIC81_BIO (помощники, у каждой ссылка на источник): добавляются, где своей истории у игры нет.
   Гражданство: у пилотов из протоколов (p80_*) игра пишет страну гонки — флаг ставим только по истории пилота. */
const LIC81_RU={uk:'Великобритания',us:'США',it:'Италия',fr:'Франция',de:'Германия',be:'Бельгия',ch:'Швейцария',at:'Австрия',nl:'Нидерланды',
  ar:'Аргентина',br:'Бразилия',au:'Австралия',jp:'Япония',se:'Швеция',fi:'Финляндия',es:'Испания',mx:'Мексика',ca:'Канада',nz:'Новая Зеландия',
  za:'ЮАР',dk:'Дания',no:'Норвегия',cs:'Чехословакия',pl:'Польша',hu:'Венгрия',su:'СССР',pt:'Португалия',ie:'Ирландия',mc:'Монако',th:'Таиланд',
  hk:'Гонконг',mo:'Макао',cn:'Китай',uy:'Уругвай',cl:'Чили',ve:'Венесуэла',co:'Колумбия',ma:'Марокко',rh:'Родезия',ru:'Россия'};
const LIC81_BYRU=(()=>{const m={};Object.entries(LIC81_RU).forEach(([k,v])=>m[v]=k);
  Object.assign(m,{'Англия':'uk','Шотландия':'uk','Германия (ФРГ)':'de','ФРГ':'de','ГДР':'de','Чехия':'cs','Российская империя':'ru','Россия':'ru','Корея':'kr','Индия':'in'});return m;})();
const lic81Prot=d=>/^p80_\d+$/.test(d.id);
function lic81Nat(d){if(lic81Prot(d))return LIC81_NAT[d.id]||'';return LIC81_BYRU[d.nat]||LIC81_NAT[d.id]||'';}
function lic81Lat(d){if(LIC81_LAT[d.id])return LIC81_LAT[d.id];const w=typeof DRIVER_WIKI!=='undefined'&&DRIVER_WIKI[d.id];if(w)return w.replace(/\s*\(.*?\)/g,'').replace(/,.*$/,'');
  const m=/^p80_(\d+)$/.exec(d.id);if(m&&typeof PILOTS80!=='undefined'&&PILOTS80[+m[1]])return PILOTS80[+m[1]].n;return '';}
const lic81Norm=s=>String(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase();
function lic81Key(d){const L=lic81Lat(d);if(L){const p=lic81Norm(L).split(/[\s.]+/).filter(w=>w&&!/^(jr|sr|ii|iii)$/.test(w));if(p.length)return {sur:p[p.length-1],ini:p.length>1?p[0][0]:'',full:lic81Norm(L)};}
  if(/^[a-z_]+$/.test(d.id)){const p=d.id.split('_');return {sur:p[p.length-1].replace(/\d+$/,''),ini:p.length>1&&p[0].length===1?p[0]:'',full:''};}return null;}
const lic81Yr=d=>{const a=d.from&&d.from<9000?d.from:0,b=d.to&&d.to<9000?d.to:0;return [a||b,b||a];};
function lic81Titles(d){const k=lic81Key(d);if(!k)return [];const [a,b]=lic81Yr(d);
  return LIC81_TITLES.filter(t=>t[0]===k.sur&&(!k.ini||!t[1]||t[1]===k.ini)&&(!a||(t[3]>=a-3&&t[3]<=b+3))).map(t=>({what:t[2],y:t[3]})).sort((x,y)=>x.y-y.y);}
let LIC81_RK=null;
function lic81Wins(d){const k=lic81Key(d);if(!k||typeof PASS80==='undefined')return [];const [a,b]=lic81Yr(d);
  if(!LIC81_RK){LIC81_RK={};(typeof RACES!=='undefined'?RACES:[]).forEach(r=>LIC81_RK[r.key]=r.name);}
  const re=k.full?null:new RegExp('\\b'+k.sur+'\\b','i'),L=[],seen=new Set();
  for(const [key,p] of Object.entries(PASS80)){const w=lic81Norm(p&&p.w);if(!w)continue;
    if(k.full?!w.includes(k.full):!re.test(w))continue;const y=parseInt(String(p.d||'').slice(0,4),10);if(!y||(a&&(y<a-2||y>b+2)))continue;
    const n=LIC81_RK[key]||key,id=y+'|'+n;if(seen.has(id))continue;seen.add(id);L.push({y,name:n});}
  return L.sort((x,y)=>x.y-y.y);}
function lic81Era(d){const [a,b]=lic81Yr(d),m=a&&b?(a+b)/2:(a||b||1950);return m<1940?'c30':m<1970?'c50':'c90';}
function lic81Ini(d){return String(d.n||'').replace(/«[^»]*»|\([^)]*\)/g,'').split(/\s+/).filter(w=>w.length>1&&/^[А-ЯЁA-Z]/.test(w)).map(w=>w[0]).slice(0,3).join('.')+'.';}
// флаги своего времени, упрощённо (без гербов, где они мелкие)
function lic81Flag(cc,y){const tri=(a,b,c,v)=>v?`<rect width="3" height="2" fill="${a}"/><rect y=".667" width="3" height=".667" fill="${b}"/><rect y="1.333" width="3" height=".667" fill="${c}"/>`:
    `<rect width="1" height="2" fill="${a}"/><rect x="1" width="1" height="2" fill="${b}"/><rect x="2" width="1" height="2" fill="${c}"/>`;
  const cross=(bg,fg,inner)=>`<rect width="3" height="2" fill="${bg}"/><rect x=".8" width=".4" height="2" fill="${fg}"/><rect y=".8" width="3" height=".4" fill="${fg}"/>${inner?`<rect x=".9" width=".2" height="2" fill="${inner}"/><rect y=".9" width="3" height=".2" fill="${inner}"/>`:''}`;
  const uj=(s)=>`<g transform="scale(${s})"><rect width="3" height="2" fill="#012169"/><path d="M0 0L3 2M3 0L0 2" stroke="#fff" stroke-width=".4"/><path d="M0 0L3 2M3 0L0 2" stroke="#c8102e" stroke-width=".13"/><rect x="1.3" width=".4" height="2" fill="#fff"/><rect y=".8" width="3" height=".4" fill="#fff"/><rect x="1.37" width=".26" height="2" fill="#c8102e"/><rect y=".87" width="3" height=".26" fill="#c8102e"/></g>`;
  const F={
    uk:uj(1),fr:tri('#0055a4','#fff','#ef4135'),it:tri('#009246','#fff','#ce2b37')+(y<1946?'<rect x="1.3" y=".65" width=".4" height=".55" fill="#ce2b37" stroke="#1f3b8c" stroke-width=".05"/><rect x="1.46" y=".7" width=".08" height=".45" fill="#fff"/><rect x="1.35" y=".88" width=".3" height=".08" fill="#fff"/>':''),
    de:(y<1919||(y>=1933&&y<1946))?tri('#000','#fff','#dd0000',1):tri('#000','#dd0000','#ffce00',1),
    be:tri('#000','#fdda24','#ef3340'),nl:tri('#ae1c28','#fff','#21468b',1),at:tri('#ed2939','#fff','#ed2939',1),
    hu:tri('#ce2939','#fff','#477050',1),ie:tri('#169b62','#fff','#ff883e'),mx:tri('#006847','#fff','#ce1126')+'<circle cx="1.5" cy="1" r=".18" fill="#8b5a2b"/>',
    es:(y>=1931&&y<1939)?tri('#c60b1e','#ffc400','#6c3b8d',1):'<rect width="3" height="2" fill="#c60b1e"/><rect y=".5" width="3" height="1" fill="#ffc400"/>',
    pt:'<rect width="3" height="2" fill="#ff0000"/><rect width="1.2" height="2" fill="#006600"/><circle cx="1.2" cy="1" r=".35" fill="#ffcc00"/>',
    ch:'<rect width="3" height="2" fill="#d52b1e"/><rect x="1.3" y=".55" width=".4" height=".9" fill="#fff"/><rect x="1.05" y=".8" width=".9" height=".4" fill="#fff"/>',
    se:cross('#006aa7','#fecc00'),fi:cross('#fff','#003580'),dk:cross('#c8102e','#fff'),no:cross('#ba0c2f','#fff','#00205b'),
    us:'<rect width="3" height="2" fill="#fff"/>'+[0,2,4,6,8,10,12].map(i=>`<rect y="${i*2/13}" width="3" height="${2/13}" fill="#b22234"/>`).join('')+'<rect width="1.3" height="1.077" fill="#3c3b6e"/>'+[0,1,2,3].map(r=>[0,1,2,3,4].map(c=>`<circle cx="${.15+c*.25}" cy="${.15+r*.26}" r=".05" fill="#fff"/>`).join('')).join(''),
    ar:'<rect width="3" height="2" fill="#74acdf"/><rect y=".667" width="3" height=".667" fill="#fff"/><circle cx="1.5" cy="1" r=".18" fill="#f6b40e"/>',
    br:'<rect width="3" height="2" fill="#009c3b"/><polygon points="1.5,.25 2.75,1 1.5,1.75 .25,1" fill="#ffdf00"/><circle cx="1.5" cy="1" r=".42" fill="#002776"/>',
    au:'<rect width="3" height="2" fill="#012169"/>'+uj(.5)+'<circle cx="2.2" cy=".5" r=".08" fill="#fff"/><circle cx="2.5" cy="1" r=".08" fill="#fff"/><circle cx="2.2" cy="1.6" r=".08" fill="#fff"/><circle cx=".75" cy="1.5" r=".14" fill="#fff"/>',
    nz:'<rect width="3" height="2" fill="#012169"/>'+uj(.5)+'<circle cx="2.2" cy=".55" r=".08" fill="#cc142b"/><circle cx="2.55" cy="1" r=".08" fill="#cc142b"/><circle cx="2.2" cy="1.55" r=".08" fill="#cc142b"/>',
    ca:y<1965?'<rect width="3" height="2" fill="#c8102e"/>'+uj(.5):'<rect width="3" height="2" fill="#fff"/><rect width=".75" height="2" fill="#d52b1e"/><rect x="2.25" width=".75" height="2" fill="#d52b1e"/><polygon points="1.5,.45 1.75,.95 1.95,.85 1.85,1.3 1.15,1.3 1.05,.85 1.25,.95" fill="#d52b1e"/>',
    jp:'<rect width="3" height="2" fill="#fff"/><circle cx="1.5" cy="1" r=".6" fill="#bc002d"/>',
    za:y<1994?tri('#e8601a','#fff','#002395',1):'<rect width="3" height="2" fill="#007a4d"/><rect width="3" height=".6" fill="#de3831"/><rect y="1.4" width="3" height=".6" fill="#002395"/><polygon points="0,0 1.1,1 0,2" fill="#000"/>',
    su:'<rect width="3" height="2" fill="#cc0000"/><circle cx=".55" cy=".45" r=".14" fill="#ffd700"/>',ru:tri('#fff','#0039a6','#d52b1e',1),
    cs:'<rect width="3" height="2" fill="#fff"/><rect y="1" width="3" height="1" fill="#d7141a"/><polygon points="0,0 1.5,1 0,2" fill="#11457e"/>',
    pl:'<rect width="3" height="2" fill="#fff"/><rect y="1" width="3" height="1" fill="#dc143c"/>',mc:'<rect width="3" height="2" fill="#fff"/><rect width="3" height="1" fill="#ce1126"/>',
    th:'<rect width="3" height="2" fill="#a51931"/><rect y=".33" width="3" height="1.33" fill="#f4f5f8"/><rect y=".67" width="3" height=".67" fill="#2d2a4a"/>',
    cn:'<rect width="3" height="2" fill="#de2910"/><circle cx=".5" cy=".5" r=".2" fill="#ffde00"/>',
    uy:'<rect width="3" height="2" fill="#fff"/>'+[1,3,5,7].map(i=>`<rect y="${i*2/9}" width="3" height="${2/9}" fill="#0038a8"/>`).join('')+'<rect width="1.1" height="1.1" fill="#fff"/><circle cx=".55" cy=".55" r=".25" fill="#fcd116"/>',
    cl:'<rect width="3" height="2" fill="#fff"/><rect y="1" width="3" height="1" fill="#d52b1e"/><rect width="1" height="1" fill="#0039a6"/><circle cx=".5" cy=".5" r=".15" fill="#fff"/>',
    ve:tri('#ffcc00','#00247d','#cf142b',1),co:'<rect width="3" height="2" fill="#ce1126"/><rect width="3" height="1.5" fill="#003893"/><rect width="3" height="1" fill="#fcd116"/>',
    ma:'<rect width="3" height="2" fill="#c1272d"/><circle cx="1.5" cy="1" r=".35" fill="none" stroke="#006233" stroke-width=".08"/>'};
  const s=F[cc];return s?`<svg class="lic81-flag" viewBox="0 0 3 2" aria-hidden="true">${s}</svg>`:'';}
function lic81CardHTML(d){const e=lic81Era(d),cc=lic81Nat(d),[a,b]=lic81Yr(d),ti=lic81Titles(d),wins=lic81Wins(d);
  const country=cc?LIC81_RU[cc]||'':'',head=(e==='c30'?'Лицензия гонщика':'Лицензия пилота')+(country?' · '+country:'');
  const grp={};ti.forEach(t=>(grp[t.what]=grp[t.what]||[]).push(t.y));
  const tline=Object.entries(grp).map(([w,ys])=>`${w}${ys.length>1?' ×'+ys.length:''} · ${ys.join(', ')}`);
  const nick=(/«([^»]+)»/.exec(d.n||'')||[])[1]||'',name=String(d.n||'').replace(/\s*«[^»]*»\s*/,' ').trim();
  const G={};wins.forEach(w=>(G[w.name]=G[w.name]||[]).push(w.y));
  const top=Object.entries(G).sort((x,y)=>y[1].length-x[1].length||x[1][0]-y[1][0]).slice(0,4).map(([n,ys])=>`${esc(n)}${ys.length>1?' ×'+ys.length:''} ${ys.length>2?ys[0]+'–'+ys[ys.length-1]:ys.join(', ')}`).join(' · ');
  const icons=Array.from({length:Math.min(ti.length,12)},()=>'⭐').join('')+Array.from({length:Math.min(wins.length,24)},()=>'🏆').join('');
  const ph=lic81Photo(d);
  return `<div class="lic81 ${e}"><div class="lic81-t">${esc(head)}</div>
    <div class="lic81-row"><div class="lic81-mono">${ph?`<img src="${ph}" alt="" onerror="this.remove()">`:''}<span>${esc(lic81Ini(d))}</span></div>
      <div class="lic81-side">${lic81Flag(cc,a||b||1950)}${a?`<div class="lic81-k">в гонках</div><div class="lic81-y">${a===b?a:a+'–'+b}</div>`:''}
        ${(d.mq||[]).length?`<div class="lic81-k">${e==='c90'?'команды':'марки'}</div><div class="lic81-m">${d.mq.slice(0,4).map(esc).join(' · ')}</div>`:''}</div></div>
    <div class="lic81-n">${esc(name)}</div>${nick?`<div class="lic81-nick">«${esc(nick)}»</div>`:''}
    ${tline.map(t=>`<div class="lic81-ti">${esc(t)}</div>`).join('')}
    ${wins.length?`<div class="lic81-k" style="margin-top:8px">победы в гонках игры — ${wins.length}</div><div class="lic81-w">${top}</div>`:''}
    ${icons?`<div class="lic81-ic">${icons}</div>`:''}
    ${e==='c30'&&a?`<div class="lic81-stamp">ДОПУЩЕН<br>К ГОНКАМ<br>${Math.min(b,Math.max(a,a+2))}</div>`:''}${e==='c90'?'<div class="lic81-holo"></div>':''}
    <div class="lic81-f">Карточка игры «Автоимперия» · не документ</div></div>`;}
// фото, которое положит автор (docs/img/drivers/<id>.jpg); список файлов — LIC81_PH (пока пуст)
const LIC81_PH=typeof LIC81_PHOTOS!=='undefined'?LIC81_PHOTOS:{};
function lic81Photo(d){return LIC81_PH[d.id]?'img/drivers/'+d.id+'.jpg':'';}
// истории помощников — там, где своей истории у игры нет
try{Object.entries(LIC81_BIO).forEach(([id,v])=>{if(!DRIVER_BIO[id])DRIVER_BIO[id]=v[0];});}catch(e){errQuiet(e);}
{const f0=drvPhoto;drvPhoto=function(d){const h=f0.apply(this,arguments);try{if(!d||!d.id||(typeof IMG!=='undefined'&&IMG[DRIVER_WIKI[d.id]]))return h;
    const cc=lic81Nat(d),ph=lic81Photo(d);
    return h.replace(/<span class="drv-ph drv-ini">[^<]*<\/span>/,`<span class="drv-ph drv-ini lic81-mini ${lic81Era(d)}">${ph?`<img src="${ph}" alt="" onerror="this.remove()">`:''}<b>${esc(lic81Ini(d))}</b>${lic81Flag(cc,lic81Yr(d)[0]||1950)}</span>`);}catch(e){errQuiet(e);return h;}};}
{const f0=drvBioHTML;drvBioHTML=function(d,s){let h=f0.apply(this,arguments);try{
    if(!(typeof IMG!=='undefined'&&IMG[DRIVER_WIKI[d.id]]))h=h.replace('<div class="drv-bio">','<div class="drv-bio">'+lic81CardHTML(d));
    const cc=lic81Nat(d);if(lic81Prot(d))h=h.replace(esc(d.nat)+' · гонки',(cc?esc(LIC81_RU[cc]):'страна не указана')+' · гонки');
    const B=LIC81_BIO[d.id];if(B&&DRIVER_BIO[d.id]===B[0]){let host='';try{host=new URL(B[2]).hostname.replace(/^www\./,'');}catch(e){host='';}
      h=h.replace('<button class="btn primary block"',`<p class="small muted" style="margin-top:8px">${B[1]?'Годы жизни: '+esc(B[1])+' · ':''}Источник: ${esc(host||B[2])}</p><button class="btn primary block"`);}
    if(!h.includes('Победы в хронике игры')){const w=lic81Wins(d);if(w.length)h=h.replace('<button class="btn primary block"',`<div class="label" style="margin-top:14px">Победы в хронике игры</div><ul class="log" style="margin-top:4px">${w.slice(0,12).map(x=>`<li class="good"><time>${x.y}</time><p>${esc(x.name)}</p></li>`).join('')}</ul><button class="btn primary block"`);}
  }catch(e){errQuiet(e);}return h;};}
// оформление (свои стили, общий style.css не трогаем)
try{if(typeof document!=='undefined'&&document.head&&!document.getElementById('lic81css')){const st=document.createElement('style');st.id='lic81css';st.textContent=`
.lic81{position:relative;border-radius:10px;padding:16px 18px 34px;margin:4px 0 10px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.35);max-width:420px}
.lic81-t{font-size:11px;letter-spacing:.16em;text-transform:uppercase;margin-bottom:10px}
.lic81-row{display:flex;justify-content:space-between;gap:10px}
.lic81-mono{position:relative;width:92px;height:114px;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:bold;overflow:hidden;flex:none}
.lic81-mono img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.lic81-side{text-align:right;min-width:0}.lic81-flag{width:60px;height:40px;border:1px solid rgba(0,0,0,.25);display:inline-block}
.lic81-k{font-size:10px;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin-top:6px}.lic81-y{font-size:17px}.lic81-m{font-size:11px;line-height:1.35}
.lic81-n{font-size:20px;font-weight:bold;margin-top:10px}.lic81-nick{font-style:italic;font-size:12px}
.lic81-ti{display:inline-block;margin-top:6px;margin-right:6px;padding:3px 8px;font-size:11px;font-weight:bold}
.lic81-w{font-size:12px;line-height:1.4}.lic81-ic{margin-top:6px;font-size:13px;letter-spacing:1px;max-width:260px;line-height:1.5}
.lic81-f{position:absolute;left:18px;bottom:10px;font-size:10px;opacity:.7}
.lic81-stamp{position:absolute;right:16px;bottom:16px;width:70px;height:70px;border:2px solid rgba(160,30,30,.65);border-radius:50%;color:rgba(160,30,30,.75);display:flex;align-items:center;justify-content:center;text-align:center;font-size:9px;line-height:1.2;transform:rotate(-14deg)}
.lic81-holo{position:absolute;right:16px;bottom:26px;width:46px;height:32px;border-radius:5px;background:conic-gradient(#ff9a9e,#fad0c4,#a1c4fd,#c2e9fb,#d4fc79,#ff9a9e);opacity:.85}
.lic81.c30{padding-bottom:96px;background:#efe4c8;color:#2d2416;font-family:Georgia,"DejaVu Serif",serif}.lic81.c30 .lic81-t{border-top:2px solid #5a4423;border-bottom:2px solid #5a4423;padding:5px 0;text-align:center}
.lic81.c30 .lic81-mono{border:2px solid #5a4423;background:#e6d7b2;font-style:italic}.lic81.c30 .lic81-ti{background:#5a4423;color:#efe4c8}
.lic81.c50{background:#f4f1e8;color:#1d2433;padding-top:0}.lic81.c50 .lic81-t{background:#2a4a7f;color:#fff;margin:0 -18px 12px;padding:10px 18px}
.lic81.c50 .lic81-mono{background:#dfe6f2;border:2px dashed #2a4a7f;color:#2a4a7f;font-size:24px}.lic81.c50 .lic81-ti{background:#2a4a7f;color:#fff}.lic81.c50 .lic81-w{font-family:"DejaVu Sans Mono",monospace}
.lic81.c90{background:linear-gradient(135deg,#0f1b2d,#1d3557 55%,#24486f);color:#fff}.lic81.c90 .lic81-t{color:#9fc3ff}
.lic81.c90 .lic81-mono{border-radius:8px;background:linear-gradient(160deg,#2f5d8f,#16283f);border:1px solid rgba(255,255,255,.25)}.lic81.c90 .lic81-ti{background:#f2c94c;color:#1d2433;border-radius:3px}
.drv-ph.lic81-mini{position:relative;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}
.drv-ph.lic81-mini b{font-size:12px;line-height:1}.drv-ph.lic81-mini img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.drv-ph.lic81-mini .lic81-flag{width:22px;height:14px;margin-top:3px;border:0}
.drv-ph.lic81-mini.c30{background:#efe4c8;color:#2d2416}.drv-ph.lic81-mini.c50{background:#dfe6f2;color:#2a4a7f}.drv-ph.lic81-mini.c90{background:#1d3557;color:#fff}`;
  document.head.appendChild(st);}}catch(e){errQuiet(e);}
