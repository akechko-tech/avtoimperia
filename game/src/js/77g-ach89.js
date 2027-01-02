/* ================= 0.89 (89.9, 89.11, 89.16, 89.18): ДОСТИЖЕНИЯ — ЧЕСТНЫЙ СЧЁТ И СРАВНЕНИЕ РАВНОГО С РАВНЫМ =================
   Слово автора: «Есть разница между победами пилота и марки, нужно сравнивать лайк-то-лайк. Мои 50 побед — показываем карточку исторического
   пилота, который одержал 50 побед в мероприятиях такого же уровня»; «отдельно ААА, Ф-1 и другие серии».
   • У каждой гонки — уровень: мировая, значимая, региональная, клубная (raceLv89, правила — 77g1-racelv89-data.js).
   • Две лестницы побед: фирмы (только гонки после основания или покупки, кто бы ни был за рулём) и за рулём (всё, что выиграл сам игрок).
     Каждая — ещё и по уровням; общее число — короткой карточкой со своей машиной.
   • Чемпионаты — своя карточка у каждой серии, марке и гонщику отдельно (titles89 — 77f-champ89.js).
   • Историческая сторона — кто дошёл до этой ступени на том же уровне и не поднялся до следующей; рассказ — всегда о нём же (77g0-ach89-data.js).
   • Вид щита рисуют shield89HTML / shield89Show; здесь — только содержание (achSpec89). Нет их — простая карточка.
   Прежние функции 30t/30t2 остаются именами: учёт вывоза и доли — там же, счёт, показ и поздравление — отсюда. */
const LV89=['world','major','regional','club'];
const LV89_N={world:['мировая','мировых','Мировых побед','гонка мирового уровня'],major:['значимая','значимых','Значимых побед','чемпионат США, Себринг, Дейтона и равные им'],regional:['региональная','региональных','Региональных побед','NASCAR, туринг, национальные гонки и пробеги'],club:['клубная','клубных','Клубных побед','клубные дни и подъёмы для любителей']};
const LV89_1={world:'мировая',major:'значимая',regional:'региональная',club:'клубная'},LV89_P={world:'Мировые победы',major:'Значимые победы',regional:'Региональные победы',club:'Клубные победы'};
const LV89_C={world:'#e8b923',major:'#5c8df6',regional:'#8fa3b5',club:'#7cb98b'};
/* ---------- уровень гонки ---------- */
function raceId89(key){const k=String(key),s=/^(s81_.+?)_\d+-\d{4}$/.exec(k);if(s)return s[1];if(/^bkh81_\d+-\d{4}$/.test(k))return 'brooklands';if(/-\d{4}[a-z]?$/.test(k))return k.replace(/-\d{4}[a-z]?$/,'');
  if(k.includes('|'))return /^(rec|tr)\|/.test(k)?k.split('|').slice(0,2).join('|'):k.split('|')[0];return k.replace(/(-\d+|-\*)+$/,'');}
const RLC89=new Map();
function raceLv89(key,name){const k=String(key||''),ck=k+'~'+(name||'');let v=RLC89.get(ck);if(v)return v;const H=(o,i)=>Object.prototype.hasOwnProperty.call(o,i),R=RLV89;
  v=(()=>{if(H(R.keys,k))return R.keys[k];const id=raceId89(k),y=+((/-(\d{4})[a-z]?$/.exec(k)||[])[1]||0);
    for(const p of R.patterns){if(p.id!==id||p.y&&!(y>=p.y[0]&&y<=p.y[1])||p.name&&!new RegExp(p.name).test(String(name||'')))continue;return p.level;}
    for(const i of [id,id.split('-')[0],id.split('|')[0]])if(H(R.ids,i))return R.ids[i];return R.default;})();
  if(RLC89.size>20000)RLC89.clear();RLC89.set(ck,v);return v;}
function raceLvOf89(rc){return rc?raceLv89(rc.key,rc.name):'regional';}
function lvTag89(rc){if(!rc)return '';const l=rc.lv89||raceLvOf89(rc);return ` <span class="lv89 ${l}" title="${esc(LV89_N[l][3])}">${LV89_N[l][0]}</span>`;}
/* ---------- чья победа ---------- */
function meN89(s){if(s&&s.racer&&s.racer.name)return s.racer.name;try{return typeof me89==='function'?me89(s):meName(s);}catch(e){return '';}}
function mineRace89(s,r){if(!r)return false;if('works' in r)return true;const n=String(r.drv||'');return !!n&&(n===meN89(s)||n===OWN_NM88||/^Вы(,|$)/.test(n)||(s.racer&&n===s.racer.name));}
// архив побед: журнал гонок обрезается (300 и 600 строк), счёт — нет. [ключ, год, 1 — фирма | 2 — за рулём | 4 — мото, модель, гонка, пилот, команда]
function wSync89(s){if(!s||!Array.isArray(s.raceLog))return [];const A=s.wa89=s.wa89||[];
  // фирму начали заново (журнал пуст) — прежние победы уже не её
  if(!s.raceLog.length&&A.length&&!s.wa89z){s.wa89z=1;A.forEach(a=>{a[2]&=~1;});}else if(s.raceLog.length)delete s.wa89z;
  const sg=(k,y,n,m)=>(k||'?'+y+n)+(m?'~m':'');const C=new Map();A.forEach((a,i)=>C.set(sg(a[0],a[1],a[4],a[2]&4),i));const own=new Set(ownRaces(s));
  for(const r of s.raceLog){if(!r||r.place!==1)continue;const m=r.cls==='moto',k=sg(r.key,r.y,r.name||'',m),f=(own.has(r)?1:0)|(mineRace89(s,r)?2:0)|(m?4:0),i=C.get(k);
    if(i!=null){if(!(f&1))A[i][2]&=~1;continue;}C.set(k,A.length);A.push([r.key||'',r.y||s.y,f,r.model||'',String(r.name||'').trim(),r.drv||'',r.works||'']);}
  return A;}
function wOf89(s,who,lv){const b=who==='me'?2:who==='firm'?1:0;return wSync89(s).filter(a=>(!b||a[2]&b)&&(!lv||raceLv89(a[0],a[4])===lv));}
function wBy89(s,who){const o={world:0,major:0,regional:0,club:0,all:0};wOf89(s,who).forEach(a=>{o[raceLv89(a[0],a[4])]++;o.all++;});return o;}
// «мировых 4 · значимых 1 · … »
function lvLine89(o,all){return LV89.filter(l=>o[l]||all).map(l=>`${LV89_N[l][1]} ${fullN89(o[l])}`).join(' · ');}
function fullN89(n){return Math.round(n||0).toLocaleString('ru-RU');}
/* ---------- чемпионаты ---------- */
function titL89(s){if(typeof titles89==='function')return titles89(s);
  return (s.titles||[]).filter(t=>t&&!/^(king-|dch$|gbc$|gp$|d87)/.test(String(t.id||''))).map(t=>({y:t.y,ser:t.id==='champ'?'aaa':t.id==='wc'?'f1':t.id==='d84'?'other':t.id,kind:t.id==='d84'?'me':'firm',n:'',carId:t.carId}));}
function titOf89(s,who,ser){return titL89(s).filter(t=>t.ser===ser&&t.ser!=='gp'&&(who==='firm'?t.kind==='firm':t.kind==='me')).sort((a,b)=>a.y-b.y);}
const WORLD89=new Set(['f1','aiacr','wsc','wrc','imc']);
const SER89_N={aaa:['Чемпион Америки','AAA · USAC · CART'],f1:['Чемпион мира, Ф-1','«Формула-1»'],aiacr:['Чемпион мира','чемпионат мира 1925–1927'],euro:['Чемпион Европы','чемпионат Европы 1931–1939'],nascar:['Чемпион NASCAR','NASCAR'],wrc:['Чемпион мира, ралли','чемпионат мира по ралли'],wsc:['Чемпион мира, выносливость','чемпионат мира спортивных машин'],imc:['Кубок мира, ралли','кубок производителей'],etrc:['Чемпион Европы, грузовики','гонки грузовиков'],irl:['Чемпион Indy Racing','Indy Racing League']};
function serNm89(ser){if(SER89_N[ser])return SER89_N[ser];let n=ser;try{n=(SER81_DEF[ser]||(typeof GEN84!=='undefined'&&GEN84[ser])||{}).n||(CHAMPS[ser]&&CHAMPS[ser].name?CHAMPS[ser].name(1970):ser);}catch(e){errQuiet(e);}
  const b=String(n).replace('Турисмо Carretera','Turismo Carretera').replace(/\s*\([^)]*\)/g,'').replace(/ \/ .*$/,'');return ser==='other'?['Чемпион серии','серия чемпионата']:[/^Чемпионат /.test(b)?'Чемпион '+b.slice(10):/^Немецкий чемпионат/.test(b)?'Чемпион Германии':/^[«A-Z]/.test(b)&&!/ [а-я]/.test(b)?'Чемпион '+b:`Чемпион «${b}»`,b];}
/* ---------- показатели ---------- */
// ключ → {who, ic, n — имя, head — строка над цифрой, w — формы слова, st — ступени, v — значение}
const WST89=[1,3,5,10,25,50,100],TST89=[1,2,3,4,5,7,10],APL89={win:['победа','победы','побед'],car:['машина','машины','машин'],moto:['мотоцикл','мотоцикла','мотоциклов'],rec:['рекорд','рекорда','рекордов'],title:['титул','титула','титулов'],cary:['машина за год','машины за год','машин за год'],pct:['% за год','% за год','% за год']};
function def89(k){let m=/^(firm|me):(world|major|regional|club)$/.exec(k);
  if(m)return {k,who:m[1],lv:m[2],ic:m[1]==='me'?'🏁':'🏆',n:m[1]==='me'?`${LV89_P[m[2]]} за рулём`:`${LV89_P[m[2]]} фирмы`,head:LV89_N[m[2]][2],w:APL89.win,st:WST89,v:s=>wOf89(s,m[1],m[2]).length};
  m=/^(firm|me):all$/.exec(k);if(m)return {k,who:m[1],tot:1,ic:'🏁',n:m[1]==='me'?'Всего побед за рулём':'Всего побед фирмы',head:'Всего побед',w:APL89.win,st:[10,50,100],v:s=>wOf89(s,m[1]).length};
  if(k==='old:all')return {k,who:'all',tot:1,ic:'🏁',n:'Всего побед',head:'Всего побед',w:APL89.win,st:[1,10,50,100],v:s=>wOf89(s,'').length};
  m=/^(firm|me):t:(.+)$/.exec(k);if(m){const N=serNm89(m[2]);return {k,who:m[1],ser:m[2],ic:'🏆',n:`${N[0]} — ${m[1]==='me'?'за рулём':'марка'}`,head:N[0].replace(/^Чемпион(?= )/,'Титулов чемпиона').replace(/^Кубок мира/,'Кубков мира'),w:APL89.title,st:TST89,v:s=>titOf89(s,m[1],m[2]).length};}
  if(k==='titles')return {k,who:'firm',tot:1,ic:'🏆',n:'Титулы чемпиона мира',head:'Титулов чемпиона мира',w:APL89.title,st:[1,5,10],v:s=>titL89(s).filter(t=>WORLD89.has(t.ser)).length};
  if(k==='me:air')return {k,who:'me',ic:'✈',n:'Победы в небе за штурвалом',head:'Победы в небе',w:APL89.win,st:[1,5],v:s=>airMe89(s).length};
  const A={cars:['🚗','Выпущено машин',APL89.car],motos:['🏍','Выпущено мотоциклов',APL89.moto],records:['⏱','Мировые рекорды',APL89.rec],air:['✈','Победы в небе',APL89.win],export:['🚢','Вывоз за год',APL89.cary],share:['📊','Доля рынка дома',APL89.pct]}[k];
  return A?{k,who:'firm',ic:A[0],n:A[1],head:A[1],w:A[2],st:(typeof BSTEP89!=='undefined'&&BSTEP89[k])||ACH80_STEPS[k],v:s=>achVal80(s,k)}:null;}
// полёты самого игрока, выигранные им: «Путь гонщика» ведёт их отдельно от журнала гонок
function airMe89(s){const A=s.racer&&s.racer.aev||{};return Object.keys(A).filter(k=>A[k]&&A[k].place===1).map(k=>({k,y:A[k].y||0,m:A[k].m==null?null:A[k].m})).sort((a,b)=>a.y-b.y||(a.m||0)-(b.m||0));}
// серии, где у игрока есть титул или идёт борьба
function serAct89(s){const T=new Set(),F=new Set();titL89(s).forEach(t=>{if(t.ser&&t.ser!=='gp')T.add((t.kind==='firm'?'firm':t.kind==='me'?'me':'')+':t:'+t.ser);});
  try{const C=s.company,y=s.y;Object.keys(s.season||{}).forEach(q=>{const ch=s.season[q];if(!ch||ch.y!==y||!ch.rows||!CHAMPS[ch.id]||/^(gp|loc_84)$/.test(ch.id))return;const id=ch.id==='champ'?'aaa':ch.id==='wc'?'f1':ch.id;if(ch.rows[C]&&s.mode!=='racer')F.add('firm:t:'+id);if(ch.dr)for(const d in ch.dr)if(ch.dr[d].mine&&(ch.dr[d].n===meN89(s)||d===meKey(s)))F.add('me:t:'+id);});
    if(s.mode==='racer'&&s.racer&&s.racer.team&&s.racer.team.ser)F.add('me:t:'+(s.racer.team.ser==='champ'?'aaa':s.racer.team.ser));}catch(e){errQuiet(e);}
  T.forEach(k=>{if(k[0]===':')T.delete(k);});F.forEach(k=>{if(T.has(k))F.delete(k);});return {have:[...T],run:[...F]};}
function keys89(s){const rx=s.mode==='racer',K=[];const drv=!!s.racer||wOf89(s,'me').length>0;
  if(!rx)LV89.forEach(l=>{if(l!=='club'||wOf89(s,'firm',l).length)K.push('firm:'+l);});if(drv)LV89.forEach(l=>K.push('me:'+l));if(airMe89(s).length||s.racer&&s.racer.disc==='air')K.push('me:air');
  const A=serAct89(s);K.push(...A.have);if(!rx)K.push('cars','motos','records','air','export','share');
  if(!rx)K.push('firm:all');if(drv)K.push('me:all');if(titL89(s).some(t=>WORLD89.has(t.ser)))K.push('titles');if(s.ach89o)K.push('old:all');return K;}
function achLvl89(s,k){const D=def89(k);if(!D)return -1;const v=D.v(s);let i=-1;D.st.forEach((n,j)=>{if(v>=n)i=j;});if(k==='old:all')i=Math.max(i,s.ach89o||0);return i;}
/* ---------- редкость и металл: один на всю игру ---------- */
const RAR89=[['обычная','bronze','#c07a4e'],['редкая','red','#d8a33a'],['особая','blue','#5c8df6'],['легендарная','violet','#9575cd'],['мифическая','plat','#d9e2ec']];
function rar89(k,lv){const D=def89(k);if(!D)return RAR89[0];const n=D.st[lv];if(D.lv)return RAR89[{1:0,3:0,5:1,10:1,25:2,50:3,100:4}[n]||0];if(D.ser)return RAR89[{1:0,2:1,3:2,4:3,5:3,7:4,10:4}[n]||0];if(D.tot)return RAR89[{1:0,5:2,10:1,50:3,100:4}[n]||0];if(k==='records')return RAR89[Math.min(4,lv+2)];return RAR89[Math.min(4,lv)];}
/* ---------- слова ---------- */
function unit89(k,n){const D=def89(k);return k==='share'?'%':plural(n,D.w[0],D.w[1],D.w[2]);}
function numT89(k,n){return k==='share'?n+' %':`${fullN89(n)} ${unit89(k,n)}`;}
const AMGEN89=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function date89(d){const m=/^(\d{4})(?:-(\d\d)(?:-(\d\d))?)?/.exec(String(d||''));if(!m)return '';return m[3]?`${+m[3]} ${AMGEN89[m[2]-1]} ${m[1]} года`:m[2]?`${MONTHS_N[m[2]-1]} ${m[1]} года`:`${m[1]} год`;}
// родительный падеж имени: «Ален Прост» → «Алена Проста». Женские фамилии на согласную и имена на -о, -и, -у, -э не меняются
const FEM89=new Set(['Элишка','Мишель Мутон','Ширли','Луэлла','Жанна','Паула']);const KEEP89=/^(?:Эй|Джей|ла|Ло|Де|де|ди|Ди|фон|ван|да|дер|Реми|Дюма|Фанхио|Мл\.?|мл\.?)$/;
function gen89(n){const t=String(n||'').trim();if(!/[а-яё]/i.test(t))return t;const fem=FEM89.has(t)||FEM89.has(t.split(' ')[0]),W=t.split(' ');
  const g=(w,last)=>{if(/-младший$/.test(w))return g(w.slice(0,-8),0)+'-младшего';if(/-ст\.$/.test(w))return g(w.slice(0,-4),0)+'-ст.';if(KEEP89.test(w)||/\.$/.test(w)||/[оеиуэюы]$/i.test(w)||/«/.test(w))return w;if(/-/.test(w)){const P=w.split('-');return P.slice(0,-1).concat(g(P[P.length-1],last)).join('-');}
    if(fem){if(/(ова|ева|ина)$/.test(w)&&last)return w.slice(0,-1)+'ой';if(/ая$/.test(w))return w.slice(0,-2)+'ой';if(/[гкхжчшщ]а$/.test(w))return w.slice(0,-1)+'и';if(/а$/.test(w))return w.slice(0,-1)+'ы';if(/я$/.test(w))return w.slice(0,-1)+'и';return w;}
    if(last&&/(ск|цк)ий$/.test(w))return w.slice(0,-2)+'ого';if(last&&/ый$/.test(w))return w.slice(0,-2)+'ого';if(/ия$/.test(w))return w.slice(0,-1)+'и';if(/я$/.test(w))return w.slice(0,-1)+'и';if(/[гкхжчшщ]а$/.test(w))return w.slice(0,-1)+'и';if(/[аеёиоуыэюя]а$/i.test(w))return w;if(/а$/.test(w))return w.slice(0,-1)+'ы';
    if(/[йь]$/.test(w))return w.slice(0,-1)+'я';return /[бвгджзклмнпрстфхцчшщ]$/i.test(w)?w+'а':w;};
  return W.map((w,i)=>g(w,i===W.length-1&&W.length>1)).join(' ');}
function yGap89(my,his,who){if(!my||!his)return '';const d=his-my;return d===0?`Вы и ${who} — в одном и том же ${my} году.`:`Вы — в ${my} году, ${who} — в ${his}-м: на ${Math.abs(d)} ${plural(Math.abs(d),'год','года','лет')} ${d>0?'раньше':'позже'}.`;}
/* ---------- кто в истории вровень ---------- */
const KIND89={circuit:'circuit',road:'circuit',endurance:'circuit',oval:'oval',sprint:'oval',rally:'rally',hill:'hillclimb'};
const REGX89=c=>({us:'am',ca:'am',mx:'am',br:'am',ar:'am',jp:'as',kr:'as',cn:'as',in:'as',sg:'as',au:'oc',nz:'oc',za:'af'}[c]||'eu');
function at89(s,k,lv){const D=def89(k),n=D.st[lv];if(D.lv){const W=wOf89(s,D.who,D.lv);return W[n-1]||null;}if(D.tot&&k!=='titles'){const W=wOf89(s,D.who==='all'?'':D.who);return W[n-1]||null;}return null;}
function y89(s,k,lv){const D=def89(k),a=at89(s,k,lv);if(a)return a[1];if(k==='me:air'){const q=airMe89(s)[D.st[lv]-1];if(q)return q.y;}if(D.ser){const t=titOf89(s,D.who,D.ser)[D.st[lv]-1];if(t)return t.y;}const d=s.ach89d&&s.ach89d[k]&&s.ach89d[k][lv]||s.ach81d&&s.ach81d[k]&&s.ach81d[k][lv];return d?d.y:0;}
// строка истории → общий вид
const drvRow89=r=>({t:'drv',id:r[2]+'|'+r[1],lat:r[2],who:r[3],c:r[4],total:r[5],race:r[6],date:r[7],y:+String(r[7]).slice(0,4)||0,car:r[8],kind:r[9],story:r[10],src:r[11],job:r[12],q:r[13],cap:r[14],img:r[15],last:r[16],ser:r[17],n:r[1],lv:r[0]});
const brRow89=r=>({t:'br',id:r[3]+'|'+r[1],who:r[3],c:r[2],total:r[4],years:r[5],y:+String(r[12]).slice(0,4)||r[16]||0,ym:r[6],car:r[7],story:r[8],end:r[9],src:r[10],race:r[11],date:r[12],drv:r[13],place:r[14],img:r[15],n:r[1],q:0});
let NMT89=null;
function nmTT89(n){if(!NMT89){NMT89={'Peter DePaolo':'Пит Де Паоло'};DRV89.forEach(r=>{NMT89[r[2]]=r[3];});}return Object.prototype.hasOwnProperty.call(NMT89,n)?NMT89[n]:typeof ruName82==='function'?ruName82(n):n;}
function achRows89(s,k,lv){const D=def89(k),n=D.st[lv],nx=D.st[lv+1]||Infinity;if(!D||D.tot)return [];if(k==='records'){const q=rec89(s);if(q&&q.k!=='lsr')return [];}/* суточный рекорд и рекорд мотоцикла — не то же, что рекорд скорости на суше */
  if(D.lv&&D.who==='me')return DRV89.filter(r=>r[0]===D.lv&&r[1]===n).map(drvRow89);
  if(D.ser){const T=TT89[D.ser];if(!T)return [];return T[D.who==='me'?'d':'m'].filter(r=>r[1].length>=n&&r[1].length<nx).map(r=>{const nm=nmTT89(r[0]),y=r[1][r[1].length-1],E=r[4]||[];return {t:'tt',id:r[0]+'|'+n,who:nm,lat:r[0],c:E[5]||'',total:r[1].length,Y:r[1],y:r[1][n-1]||y,ym:E[3]||0,car:r[2],img:r[3],story:E[0]||'',place:E[4]||'',src:[E[2]||D.who==='firm'&&TTSRC89[D.ser+'m']||TTSRC89[D.ser]||TTSRC89.nat].filter(Boolean),n,q:(r[1].length===n?0:1)+(D.ser==='aaa'&&y<1916?2:0)};});}
  const mk=D.lv?{world:'fw',major:'fm',regional:'fr'}[D.lv]:k==='me:air'?'air':k;return BRL89.filter(r=>r[0]===mk&&r[1]===n).map(brRow89);}
function pick89(s,k,lv){const L=achRows89(s,k,lv);if(!L.length)return null;const ch=s.ach89c&&s.ach89c[k+'|'+lv];const kd89=w=>{if(w[2]&4)return 'moto';const q=raceByKey(w[0]);return KIND89[q&&q.t]||(raceLv89(w[0],w[4])==='club'&&/подъём/i.test(w[4])?'hillclimb':'circuit');};if(ch){const r=L.find(o=>o.id===ch);if(r)return r;}
  const D=def89(k),a=at89(s,k,lv),kd=a?kd89(a):D.lv?(W=>W.length?kd89(W[W.length-1]):'circuit')(wOf89(s,D.who)):'',y=y89(s,k,lv)||s.y,C=s.racer&&D.who==='me'?s.racer.nat||s.country:s.country,own=o=>o.t==='br'&&String(o.who).split(' ')[0].toLowerCase()===String(s.company||'').split(' ')[0].toLowerCase();
  const sc=o=>{const near=-Math.abs((o.y||o.ym||y)-y),cty=o.c===C?1:0,reg=o.c&&REGX89(o.c)===REGX89(C)?1:0;
    if(o.t==='drv')return -(o.q||0)*1e4+(o.kind===kd?1e3:0)+near*2+cty*1.5+reg*.5;if(o.t==='tt')return -(o.q||0)*1e4+near;
    return (own(o)?1e5:0)+(D.lv?near+cty*40+reg*15:cty*1e4+reg*1e3+near);};
  // автогонщика с мотогонщиком не сравниваем: сто мировых побед на машинах не одержал никто — карточка со своей машиной
  const Q=kd&&kd!=='moto'?L.filter(o=>o.t!=='drv'||o.kind!=='moto'):L;if(!Q.length)return null;
  return Q.map(o=>[sc(o),o]).sort((p,q)=>q[0]-p[0])[0][1];}
// кто впереди: у автогонщика — автогонщик, у мотогонщика — мотогонщик; нет такого — только число (было: Прост, «впереди — Агостини»)
function next89(s,k,lv,h){const x=pick89(s,k,lv);if(!x||x.t!=='drv')return x;const m=h&&h.t==='drv'?h.kind==='moto':(D=>{const W=wOf89(s,D.who,D.lv),w=W[W.length-1];return !!w&&!!(w[2]&4);})(def89(k)),same=o=>(o.kind==='moto')===m;return same(x)?x:achRows89(s,k,lv).filter(same).sort((a,b)=>(a.q||0)-(b.q||0))[0]||null;}
/* ---------- своё: машина, дата, слова ---------- */
function md89(s,a){if(!a)return null;const e={model:a[3],key:a[0]};if(a[6]||!(a[2]&1))return null;try{return a[2]&4?(s.models||[]).find(m=>m.name===a[3])||null:raceLogMd82(s,e);}catch(x){errQuiet(x);return null;}}
function topMd89(s,moto){const L=(s.models||[]).filter(m=>!!isMoto(m)===!!moto&&m.status!=='dev');return L.sort((a,b)=>(b.totalSold||0)-(a.totalSold||0))[0]||null;}
function mine89(s,k,lv){const D=def89(k),n=D.st[lv],a=at89(s,k,lv),h=pick89(s,k,lv),v=D.v(s),M={carId:null,y:0,m:null,race:'',text:'',ahead:''};
  if(a){const rc=raceByKey(a[0]),md=md89(s,a);M.carId=md?md.id:null;M.y=a[1];M.m=rc&&rc.m!=null?rc.m:null;M.race=a[4];M.drv=a[5];M.model=a[3];
    const w1=D.lv?`${LV89_1[D.lv]} победа`:'победа',wn=D.who==='firm'?`${w1} фирмы`:w1;M.full=`${D.tot||n>1?`${fullN89(n)}-я ${wn}`:`Первая ${wn}`} — ${a[4].replace(/^Клубная гонка: /,'')}, ${M.m!=null?`${MONTHS_N[M.m]} ${a[1]} года`:`${a[1]} год`}${a[3]?` · ${a[3]}`:''}${D.who!=='me'&&a[5]?` · ${a[5]}`:''}`;
    M.text=`${D.who==='me'?'Ваша ':''}${D.tot||n>1?`${fullN89(n)}-я ${wn}`:`${D.who==='me'?'первая':'Первая'} ${wn}`}${M.carId==null&&a[3]?`, машина — ${a[3]}`:''}${D.who!=='me'&&a[5]?`, за рулём — ${a[5]}`:''}.`;}
  else if(k==='me:air'){const q=airMe89(s)[n-1];if(q){let nm='';try{const ev=(typeof AIR_EV!=='undefined'?AIR_EV:[]).find(x=>x.key===q.k);nm=ev&&ev.name||'';}catch(e){errQuiet(e);}M.y=q.y;M.m=q.m;M.race=nm;M.text=`${n>1?`Ваша ${n}-я победа`:'Ваша первая победа'} в небе${nm?`: ${nm}`:''}.`;}}
  else if(D.ser){const T=titOf89(s,D.who,D.ser),t=T[n-1]||T[T.length-1];if(t){M.carId=t.carId==null?null:t.carId;M.y=t.y;M.race=serNm89(D.ser)[1];M.text=`${plural(T.length,'Титул','Титулы','Титулы')}: ${T.map(x=>x.y).join(', ')}`;}}
  else{const d=s.ach89d&&s.ach89d[k]&&s.ach89d[k][lv]||s.ach81d&&s.ach81d[k]&&s.ach81d[k][lv];if(d){M.y=d.y;M.m=d.m;}const md=topMd89(s,k==='motos');M.carId=md?md.id:null;if(md)M.model=md.name;
    if(k==='records'){const R=rec89(s);M.text=R?`${REC_CLS[R.k].n}: ${String(R.v).replace('.',',')} ${REC_CLS[R.k].un}, ${R.who}`:'';if(R&&R.md!=null)M.carId=R.md;if(R&&!M.y){M.y=R.y;M.m=R.m;}}
    else M.text=`У вас — ${numT89(k,Math.round(v))}${md&&/^(cars|motos)$/.test(k)?`. Самая массовая модель — «${md.name}»`:''}`;
    if(M.y)M.text+=`${M.text?'. ':''}Ступень взята: ${M.m!=null?MONTHS_N[M.m]+' ':''}${M.y} ${M.m!=null?'года':'год'}.`;}
  if(D.tot&&k!=='titles')M.by=lvLine89(wBy89(s,D.who==='all'?'':D.who));
  M.full=M.full||M.text;M.text=M.text.replace(/([^.])$/,'$1.');if(h&&M.y&&h.y){M.gap=yGap89(M.y,h.y,h.who);M.text=[M.text,M.gap].filter(Boolean).join(' ');}if(M.by)M.text+=` По уровням: ${M.by}.`;
  const nx=D.st[lv+1];if(nx)M.ahead=nx>v?`до ступени «${numT89(k,nx)}» — ещё ${numT89(k,Math.ceil(nx-v))}.`:`ступень «${numT89(k,nx)}» уже взята.`;return M;}
function rec89(s){const R=s.rec||{};return ['lsr','mlsr','h24'].map(k=>R[k]&&Object.assign({k},R[k])).filter(Boolean)[0]||null;}
/* ---------- что написано в заголовке: серия, если все победы — из неё ---------- */
function serRace89(a){const id=raceId89(a[0]),n=a[4];if(/^s81_nascar/.test(id))return 'NASCAR';if(/^s81_wrc|^s81_imc/.test(id))return 'чемпионате мира по ралли';if(a[2]&4)return 'мотогонках';if(/^Гран-при|Большой приз/.test(n))return a[1]>=1950&&raceLv89(a[0],n)==='world'?'«Формуле-1»':'Гран-при';return '';}
function head89(s,k){const D=def89(k);if(!D.lv||D.lv==='club')return D.head;const W=wOf89(s,D.who,D.lv),S=new Set(W.map(serRace89)),x=[...S][0];return W.length&&S.size===1&&x?`Побед в ${x}`:D.head;}
const SUBC89={us:'США',ca:'Канада',mx:'Мексика',br:'Бразилия',ar:'Аргентина',be:'Бельгия',ch:'Швейцария',at:'Австрия',fi:'Финляндия',hu:'Венгрия',au:'Австралия',sg:'Сингапур',pl:'Польша',es:'Испания',nl:'Нидерланды',za:'ЮАР',nz:'Новая Зеландия',cz:'Чехословакия',se:'Швеция'};
function cn89(c){return c?(COUNTRIES[c]&&COUNTRIES[c].name)||SUBC89[c]||'':'';}
// «1939–1952» → « за 1939–1952 годы», «1903–…» → « с 1903 года»
const yr89=(y,f)=>{const m=/^(\d{4})–…$/.exec(y);return m?` с ${m[1]} года`:f&&/\d$/.test(y)?` за ${y} годы`:` за ${y}`;};
const brn89=w=>String(w).replace(/\s*\(.*$/,'');   // «Урал (ИМЗ)» → «Урал»
const brp89=w=>/[А-Яа-яЁё]/.test(w)?`марки «${brn89(w)}»`:brn89(w);
const fit89=L=>L.find(x=>x.length<=46)||L[L.length-1];
/* ---------- содержание щита ---------- */
function achSpec89(s,k,lv){const D=def89(k);if(!D||lv<0||!D.st[lv])return null;const n=D.st[lv],nx=D.st[lv+1],R=rar89(k,lv),h=pick89(s,k,lv),M=mine89(s,k,lv),L=[];let num=fullN89(n),unit=k==='share'?'%':'',head=head89(s,k);
  const nh=nx?next89(s,k,lv+1,h):null,next=nx?(nh?`Впереди — ${nh.t==='drv'||D.who==='me'?nh.who:brn89(nh.who)}: ${numT89(k,nx)}`:`Впереди — ${numT89(k,nx)}`):'Выше ступеней нет';
  const rc=k==='records'&&rec89(s);if(rc){head=rc.k==='h24'?'Суточный рекорд':rc.k==='mlsr'?'Рекорд скорости, мото':'Рекорд скорости';num=String(rc.v).replace('.',',');unit='км/ч';}
  const sp={id:k+'|'+lv,k,lv,n,metal:R[1],rare:R[0],brand:'',sub:'',head,num,unit,lines:L,plate:'',plate2:'',img:'',icon:{'📊':'town','🚢':'ship'}[D.ic]||D.ic,who:D.who,c:s.country,y:M.y||s.y,hist:null,mine:M};
  if(h){sp.img=h.img||'';sp.c=h.c||sp.c;sp.y=h.ym||h.y||(/^\d{4}/.test(h.years||'')?+h.years.slice(0,4)+10:0)||sp.y;sp.car=h.car||'';const hw=h.t==='drv'||h.t==='tt'&&D.who==='me';sp.brand=hw?surn89(h.who).toUpperCase():h.who.replace(/\s*\(.*$/,'');
    const own=h.t==='br'&&String(h.who).split(' ')[0].toLowerCase()===String(s.company||'').split(' ')[0].toLowerCase();
    L.push(own?'Вы повторили собственную историю:':`Вы повторили путь ${hw?gen89(h.who):brp89(h.who)}:`);
    if(h.t==='drv'){const ht=h.lv==='club'&&/hill/.test(h.kind)?' на подъёмах':'',d=date89(h.date),sh=String(h.race).split(/[:(]/)[0].replace(/^Подъём (на гору |на )?/,'').trim().replace(/^(Гонка|Приз) /,x=>x.toLowerCase()),sh2=sh.split(',')[0];sp.sub=[h.ser||(h.lv==='club'?'клубные гонки':''),cn89(h.c)].filter(Boolean);
      const o=n===1?'первая':`${n}-я`;
      if(h.cap)L.push(h.cap);else L.push(fit89([...(n===1&&/^Первая /.test(sh)?[`${sh}, ${d}`,`${sh}, ${h.y} год`]:[]),`${o}${ht} — ${sh}, ${d}${h.total?`, всего ${h.total}`:''}`,`${o} — ${sh}, ${d}`,`${o} — ${sh2}, ${d}`,`${o}${ht} — ${sh}, ${h.y} год`,`${o} — ${sh}, ${h.y} год`,`${o} — ${sh2}, ${h.y} год`]));
      const wj=`Кем был${FEM89.has(h.who)||FEM89.has(h.who.split(' ')[0])?'а':''}`;if(h.job){L.push(fit89([`${wj}: ${h.job}`,`${wj}: ${h.job.split(',')[0]}`]));sp.job=h.job;}else L.push(next);
      sp.plate=[h.car,h.y].filter(Boolean).join(' · ');sp.plate2=h.cap?'':`${o} победа`;
      const T=h.total||0,nn=nx||0,she=FEM89.has(h.who)||FEM89.has(h.who.split(' ')[0]);const fate=h.cap?`${h.cap}. На прежних ступенях — только подъёмы по протоколам чемпионата, там у него 6 побед.`:T?`Всего — ${T} ${plural(T,'победа','победы','побед')} этого уровня${ht}${h.last&&T>1?`, последняя в ${h.last}-м`:''}.${nn&&T<nn&&T>1?` До ${nn} не ${she?'дошла':'дошёл'}.`:''}`:'';
      sp.hist={who:h.who,story:h.story,end:fate,src:(h.src||[])[0]||'',credit:'',race:h.race,date:d,car:h.car,job:h.job||''};}
    else if(h.t==='tt'){const Y=h.Y,many=Y.length>1,ys=Y.length>5?`${Y.slice(0,4).join(', ')} … ${Y[Y.length-1]}`:Y.join(', ');sp.sub=[h.place,serNm89(D.ser)[1]].filter(Boolean);
      const byCar=D.who==='firm'&&!/^(f1|wrc|wsc|transam|aiacr|imc)$/.test(D.ser);L.push(byCar?`на ${/[А-Яа-яЁё]/.test(h.who)?`машинах «${brn89(h.who)}»`:brn89(h.who)} ${plural(Y.length,'выигран','выиграно','выиграно')} ${Y.length} ${plural(Y.length,'титул','титула','титулов')}: ${ys}`:`${many?'титулы':'титул'} ${ys} ${many?'годов':'года'}`);L.push(next);
      sp.plate=[h.car||(D.who==='firm'?h.who:''),h.car||D.who==='firm'?h.ym||h.y:''].filter(Boolean).join(' · ')||h.who.toUpperCase();sp.plate2=h.car||D.who==='firm'?'Машина чемпиона':'';
      sp.hist={who:h.who,story:(h.story?h.story+' ':'')+`${h.who} — ${byCar?'машина чемпионов':'чемпион'} в серии «${serNm89(D.ser)[1].replace(/[«»]/g,'')}»: ${Y.join(', ')}.${D.ser==='aaa'&&Y.some(y=>y>1905&&y<1920&&y!==1916)?' Титулы 1909–1915 и 1917–1919 годов присвоены задним числом.':''}`,end:`Всего титулов до 2000 года — ${Y.length}.`,src:(h.src||[])[0]||'',credit:'',car:h.car};}
    else{sp.sub=h.place?h.place.split(/,\s*(?=[^,]*$)/).filter(Boolean):cn89(h.c);const tt=h.total==null?'':k==='share'||k==='export'?`лучший год — ${numT89(k,h.total)}`:`всего ${numT89(k,h.total)}`;
      const od=k==='records'||/air$/.test(k)?'':`${n===1?'первая':n+'-я'} — `;L.push(h.race?fit89([`${od}${h.race}, ${date89(h.date)}`,`${od}${h.race}, ${h.y} год`,`${h.race}, ${h.y} год`,`${h.race}, ${h.y}`]):/^\d{4}$/.test(h.years)?(h.total===1?`единственная победа — ${h.years} год`:`${tt}, ${h.years} год`):fit89([`${tt}${h.years?yr89(h.years,1):''}`,`${tt}${h.years?yr89(h.years):''}`,tt]));L.push(next);
      sp.plate=[h.car||h.who,h.car?h.ym||h.y:''].filter(Boolean).join(' · ');sp.plate2=/^(cars|motos)$/.test(k)&&h.car?'Самая массовая модель':h.race&&h.drv?h.drv:'';
      sp.hist={who:h.who,story:h.story,end:[(D.lv||k==='records')&&h.total!=null&&!/^Всего/.test(h.end)?`Всего — ${numT89(k,h.total)}${h.years?`, ${h.years}`:''}.`:'',h.end].filter(Boolean).join(' '),src:(h.src||[])[0]||'',credit:'',race:h.race,date:date89(h.date),car:h.car};}
  }else{const md=M.carId!=null&&(s.models||[]).find(m=>m.id===M.carId);sp.brand=D.who==='me'?meN89(s):String(s.company||'');sp.sub=D.tot?D.n:D.who==='me'?'за рулём':'';
    if(D.tot&&k!=='titles'){const o=wBy89(s,D.who==='all'?'':D.who),P=LV89.filter(l=>o[l]).map(l=>`${LV89_N[l][1]} ${fullN89(o[l])}`);L.push(P.slice(0,2).join(' · '));L.push(P.slice(2).join(' · '));L.push(nx?`Впереди — ${numT89(k,nx)}`:'Выше ступеней нет');}
    else{if(D.ser){const T=TT89[D.ser],X=T&&T[D.who==='me'?'d':'m'];if(D.ser==='aaa'&&D.who==='firm'||!X||!X.length){L.push(D.who==='firm'?'Зачёта марок в истории':'Личного зачёта в истории');L.push('в этом чемпионате не было');}else{L.push('Столько титулов в этой серии');L.push('до 2000 года не было ни у кого');}}
      else{L.push(M.race||String(s.company||''));L.push(!M.y?'':M.m!=null?`${MONTHS_N[M.m]} ${M.y} года`:`${M.y} год`);}L.push(next);}
    sp.plate=[(md&&md.name)||M.model||sp.brand,M.y||''].filter(Boolean).join(' · ');sp.plate2='Ваша машина';}
  while(L.length<3)L.push('');sp.head=sp.head.replace(/:?$/,':');sp.sc=scene89(k,h);return sp;}
// какая машина стоит в окне: мотоцикл, закрытая (сток-кары, ралли, туринг), двухместная (Ле-Ман); пусто — гоночная по году
function scene89(k,h){if(!h)return '';if(h.kind==='moto')return 'moto';const c=h.car||'',ser=(/:t:(.+)$/.exec(k)||[])[1]||'';if(/Audi R8|Porsche 9[1-6]|MS670|D-Type/.test(c))return 'sport';
  const r=x=>/NASCAR|ралли|Сафари/i.test(x)?'sedan':/Ле-Ман(?!,|$)|Ле-Мана|Дейтоны»|Себринг/.test(x)?'sport':'';if(ser)return /^(nascar|wrc|imc|transam|irl_tc)$|^n_(ar_tc|atcc|br_sc|bric|btcc|drm|dtm|es|frst|itst|jtc|se|za_tc)$/.test(ser)?'sedan':/^(wsc|canam|imsa|n_frpr)$/.test(ser)?'sport':'';
  return r(h.race||'')||(/ и |, /.test(h.ser||'')?'':r(h.ser||''))||(h.t==='br'&&!h.race?r(h.story||''):'');}
function surn89(n){const W=String(n).split(' ');if(W.length<2)return n;const i=W.findIndex((w,j)=>j>0&&/^(де|ди|фон|ван|Де|Ди|Ван|Фон)$/.test(w));return (i>0?W.slice(i):W.slice(-1)).join(' ');}
/* ---------- учёт ступеней ---------- */
function achCheck89(s){if(!s)return;const first=!s.ach89;
  if(first){if(s.exMax80==null&&s.shMax80==null&&totalSold(s)>0)s.ach89q=mi(s)+13;s.ach89={};s.ach89d=s.ach89d||{};const w=s.ach80&&s.ach80.wins;if(w>=0&&w!=null&&achLvl89(s,'firm:all')<w-1&&achLvl89(s,'me:all')<w-1)s.ach89o=w;/* ступень общего счёта уже выдана — остаётся */}
  s.ach89d=s.ach89d||{};const up=[];keys89(s).forEach(k=>{const lv=achLvl89(s,k),was=s.ach89[k]!=null?s.ach89[k]:-1;if(lv<=was)return;s.ach89[k]=lv;if(first||s.ach89q>mi(s)&&(k==='export'||k==='share'))return;const E=s.ach89d[k]=s.ach89d[k]||{};for(let i=was+1;i<=lv;i++)E[i]=E[i]||{y:s.y,m:s.m};up.push([k,lv]);});
  // титул, выданный по ошибке («Гонщик года» считался чемпионатом), снимается
  for(const k in s.ach89)if(/:t:|^titles$/.test(k)){const lv=achLvl89(s,k);if(lv<s.ach89[k]){if(lv<0)delete s.ach89[k];else s.ach89[k]=lv;}}
  if(s.ach80)s.ach80.titles=Math.max(-1,(l=>{let i=-1;ACH80_STEPS.titles.forEach((n,j)=>{if(l>=n)i=j;});return i;})(achVal80(s,'titles')));
  up.sort((a,b)=>RAR89.indexOf(rar89(b[0],b[1]))-RAR89.indexOf(rar89(a[0],a[1])));
  up.forEach(([k,lv])=>{try{const D=def89(k);(s.achShow89=s.achShow89||[]).push([k,lv]);const A0=G;G=s;try{addLog(`Достижение: ${D.n} — ${numT89(k,D.st[lv])}.`,'good');}finally{G=A0;}}catch(e){errQuiet(e);}});if((s.achShow89||[]).length>6)s.achShow89=s.achShow89.slice(0,6);}
{const f0=achVal80;achVal80=function(s,k){if(k==='wins')return wOf89(s,'firm').length;if(k==='titles')return titL89(s).filter(t=>WORLD89.has(t.ser)).length;return f0.apply(this,arguments);};}
achCheck80=function(s){if(!s)return;if(!s.recSig80&&!s.ach80){s.recSig80={};let n=0;const R=s.rec||{};for(const k in R){const r=R[k];if(r&&!r.lost){s.recSig80[k]=r.v+'|'+r.t;n++;}}s.recSet80=Math.max(s.recSet80||0,n);}
  const first=!s.ach89;achCheck89(s);s.ach80=s.ach80||{};Object.keys(ACH80_K).forEach(k=>{const lv=achLv80(s,k);if(k==='titles'||first&&s.ach80[k]==null||lv>(s.ach80[k]??-1))s.ach80[k]=lv;});};
// «Путь гонщика»: прежний учёт там молчал
{const f0=step;step=function(){const s=G,r=f0.apply(this,arguments);try{if(r!==false&&s&&!arguments.length){wSync89(s);if(s.mode==='racer'&&!s.over)achCheck89(s);}}catch(e){errQuiet(e);}return r;};}
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{if(s){if(s.achShow81)delete s.achShow81;if(s.rb89!==1){s.rb89=1;if((s.raceLog||[]).some(r=>r&&(r.rx||'works' in r))&&s.raceLog.length<300){delete s.rbest81;delete s.rb81seen;}}wSync89(s);if(!s.ach89)achCheck80(s);}}catch(e){console.warn('ach89',e);}return s;};}
/* ---------- поздравление ---------- */
function achShow89(){const s=G;if(!s||!s.achShow89||!s.achShow89.length||s.pending&&s.pending.length)return;if(busy89())return;
  const a=s.achShow89.shift(),sp=achSpec89(s,a[0],a[1]);if(sp)show89(sp);}
// окна — по очереди: сначала заезд, полёт, газета, вручение и открытый лист, потом щит
function busy89(){try{if(typeof sheet!=='undefined'&&!sheet.hidden||typeof R!=='undefined'&&!!R||typeof FL!=='undefined'&&!!FL.on||typeof MS!=='undefined'&&MS&&MS.hidden===false)return true;if(typeof document==='undefined')return false;const w=document.getElementById('paperWrap');return !!(w&&!w.hidden||document.querySelector('.sh89-o,.cer89,.cel'));}catch(e){return true;}}
function show89(sp){if(typeof shield89Show==='function')return shield89Show(sp,{then:()=>{try{achShow89();}catch(e){errQuiet(e);}}});openSheet(`<div class="row"><h2>Достижение</h2><button class="btn sm" data-act="close">✕</button></div>${plain89(sp,1)}`);}
achShow81=function(){achShow89();};
/* ---------- простая карточка — пока нет щита ---------- */
function plain89(sp,big){const c=(RAR89.find(r=>r[1]===sp.metal)||RAR89[0])[2],M=sp.mine||{},H=sp.hist;
  return `<div class="ach81${big?' big81':''}" style="--rc:${c}${big?';margin-top:14px':''}"><span class="ach81-r">${esc(sp.rare)}</span><b>${esc(sp.brand)}</b><small class="ach81-c">${esc(sp.head)}</small><b class="ach81-n">${esc(sp.num)}${sp.unit?' '+esc(sp.unit):''}</b>${sp.lines.filter(Boolean).map(l=>`<small class="ach81-f">${esc(l)}</small>`).join('')}<small class="ach81-h">${esc(sp.plate)}</small>${big?`<p class="small" style="margin-top:8px">${esc(M.text||'')}</p>${M.ahead?`<p class="small">${esc(M.ahead)}</p>`:''}${H?`<p class="small muted" style="margin-top:6px">${esc([H.story,H.end].filter(Boolean).join(' '))}</p>`:''}`:''}</div>`;}
function small89(sp){let h='';if(typeof shield89HTML==='function')try{h=shield89HTML(sp,{small:true});}catch(e){errQuiet(e);}return h||plain89(sp);}
/* ---------- коллекция в «Империи» ---------- */
function off89(s,k){const D=def89(k),v=Math.round(D.v(s));let sh='';if(typeof shield89HTML==='function')try{sh=shield89HTML(offSpec89(s,k),{small:true,off:true});}catch(e){errQuiet(e);}return `<button class="off89" data-act="ach89" data-k="${esc(k)}">${sh||`<span class="off89-s"><i>${D.ic}</i><b>${esc(numT89(k,D.st[0]))}</b></span>`}<small>${esc(D.n)}</small><small class="muted">у вас ${esc(numT89(k,v))}</small></button>`;}
function offSpec89(s,k){const D=def89(k),n=D.st[0];return {id:k+'|off',metal:'bronze',rare:'',brand:'',head:D.head.replace(/:?$/,':'),num:fullN89(n),unit:k==='share'?'%':'',lines:['',`у вас — ${numT89(k,Math.round(D.v(s)))}`,''],plate:k==='share'?'своей страны':unit89(k,n),plate2:'',img:'',icon:D.ic,hist:null,mine:{}};}
function on89(s,k){const lv=achLvl89(s,k),D=def89(k),sp=achSpec89(s,k,lv),nx=D.st[lv+1];return `<div class="on89"><button class="on89-b" data-act="ach89s" data-k="${esc(k)}" data-v="${lv}" aria-label="${esc(D.n)}: ${esc(numT89(k,D.st[lv]))}">${small89(sp)}</button><button class="linkbtn small" data-act="ach89" data-k="${esc(k)}">${esc(D.n)}</button><small class="muted">${nx?`${fullN89(D.v(s))} из ${fullN89(nx)}`:'высшая ступень'}</small></div>`;}
const ON89=8;
achCardHTML80=function(s){if(!s)return '';if(!s.ach89)achCheck80(s);const K=keys89(s),A=serAct89(s),got=K.filter(k=>achLvl89(s,k)>=0),no=K.filter(k=>achLvl89(s,k)<0&&!/:all$|^titles$/.test(k)).concat(A.run);
  const rk=k=>RAR89.indexOf(rar89(k,achLvl89(s,k)));got.sort((a,b)=>rk(b)-rk(a));
  const f=wBy89(s,'firm'),m=wBy89(s,'me'),rx=s.mode==='racer',rest=['aaa','f1','aiacr','euro','nascar','wrc','wsc','etrc'].concat(Object.keys(TT89)).filter((x,i,L)=>L.indexOf(x)===i&&!A.have.concat(A.run).some(k=>k.endsWith(':t:'+x)));
  const line=(n,o)=>`<p class="small" style="margin-top:4px"><b>${n} — ${fullN89(o.all)}</b>${o.all?`: ${lvLine89(o)}`:''}</p>`;
  // на виду — взятые, не больше восьми; остальные взятые, не взятые и чужие серии — по кнопке (иначе раздел — пять экранов)
  const all=isOpen('ach89all',false)||!got.length,hid=got.length?Math.max(0,got.length-ON89)+no.length:0;
  return `<section class="card" id="fc-ach80"><div class="row"><h2>Достижения</h2><span class="pill ${got.length?'good':'muted'}">${got.length} из ${got.length+no.length}</span></div>
    ${rx?'':line(`Победы «${esc(s.company)}»`,f)}${m.all||s.racer?line('Победы за рулём',m):''}
    ${got.length?`<div class="ach89s">${(all?got:got.slice(0,ON89)).map(k=>on89(s,k)).join('')}</div>`:''}
    ${hid?`<button class="btn sm block all89" data-act="fold" data-k="ach89all" data-def="0">${all?'Свернуть':`Показать все — ещё ${hid}`}</button>`:''}
    ${all&&no.length?`<div class="label" style="margin-top:14px">Ещё не взяты</div><div class="ach89s off">${no.map(k=>off89(s,k)).join('')}</div>`:''}
    ${all?`<details class="ser89"><summary class="small">Чемпионаты других серий — ${rest.length}</summary><p class="small muted" style="margin-top:4px">${rest.map(x=>esc(serNm89(x)[1])).join(' · ')}. Первая ступень — один титул, марке и гонщику отдельно.</p></details>`:''}
    <p class="small muted" style="margin-top:6px">Победы сравниваются с победами того же уровня. Нажмите на щит — он раскроется, на подпись — вся лестница.</p></section>`;};
// вся лестница показателя: у каждой ступени — кто вровень; сравнение можно выбрать самому
function achSheet89(s,k){const D=def89(k);if(!D)return;const lv=achLvl89(s,k),v=Math.round(D.v(s));
  openSheet(`<div class="row"><h2>${D.ic} ${esc(D.n)}</h2><button class="btn sm" data-act="close">✕</button></div><p class="small muted" style="margin-top:4px">У вас — ${esc(numT89(k,v))}${k==='export'||k==='share'?' (лучший год)':''}.${D.lv?` Уровень — ${esc(LV89_N[D.lv][3])}.`:''}</p>
    ${D.tot&&k!=='titles'?`<p class="small" style="margin-top:4px">${esc(lvLine89(wBy89(s,D.who==='all'?'':D.who),1))}</p>`:''}
    ${D.st.map((n,i)=>{const R=rar89(k,i),ok=i<=lv,h=pick89(s,k,i),L=achRows89(s,k,i).filter(o=>!h||o.id!==h.id),sp=ok?achSpec89(s,k,i):null;
      return `<div class="card lad89" style="--rc:${R[2]};border-color:${ok?R[2]:'var(--line)'};opacity:${ok?1:.75}"><div class="row"><b>${esc(numT89(k,n))}</b><small style="color:${R[2]}">${ok?'✓ ':''}${R[0]}</small></div>
      ${h?`<p class="small" style="margin-top:4px"><b>${esc(h.who)}</b>${cn89(h.c)?' · '+esc(cn89(h.c)):''}${h.job?` · ${esc(h.job)}`:''}</p><p class="small muted">${esc(histLine89(k,D,h,n))}</p>${h.story?`<p class="small muted" style="margin-top:2px">${esc(h.story)}</p>`:''}${h.end?`<p class="small muted">${esc(h.end)}</p>`:''}${(h.src||[])[0]?`<a class="credit" href="${esc(h.src[0])}" target="_blank" rel="noopener">источник</a>`:''}`:D.tot?'':`<p class="small muted" style="margin-top:4px">${D.ser&&TT89[D.ser]&&!(D.ser==='aaa'&&D.who==='firm')?'Столько титулов в этой серии до 2000 года не было ни у кого.':'Ступень без соперника из истории.'}</p>`}
      ${sp&&sp.mine.full?`<p class="small" style="margin-top:4px">${/^У вас/.test(sp.mine.full)?'':'Вы: '}${esc(sp.mine.full)}</p>`:''}${sp&&sp.mine.gap?`<p class="small muted">${esc(sp.mine.gap)}</p>`:''}
      <div class="btns" style="margin-top:6px">${ok?`<button class="btn sm" data-act="ach89s" data-k="${esc(k)}" data-v="${i}">Щит</button>`:''}${L.length?`<details class="alt89"><summary class="small">Сравнить с другим — ${L.length}</summary>${L.slice(0,8).map(o=>`<button class="btn sm block" style="margin-top:4px" data-act="ach89c" data-k="${esc(k)}" data-v="${i}" data-id="${esc(o.id)}">${esc(o.who)}${o.y?` · ${o.y}`:''}</button>`).join('')}</details>`:''}</div></div>`;}).join('')}`);}
function histLine89(k,D,h,n){if(h.cap)return h.cap;if(h.t==='tt')return `${h.Y.length>1?'Титулы':'Титул'}: ${h.Y.join(', ')}${h.car?` · ${h.car}`:''}`;
  if(h.t==='drv')return `${n===1&&/^Первая /.test(h.race)?'':`${n===1?'Первая':n+'-я'} — `}${h.race}, ${date89(h.date)}${h.car?` · ${h.car}`:''}${h.total?`. Всего — ${h.total}`:''}`;
  return `${h.race?`${k==='records'||/air$/.test(k)?'':`${n===1?'Первая':n+'-я'} — `}${h.race}, ${date89(h.date)}. `:''}${h.total!=null?`Всего — ${numT89(k,h.total)}${h.years?`, ${h.years}`:''}`:h.years||''}${h.car?` · ${h.car}`:''}`;}
ladder81=function(s,k,n){const D=def89(k),i=D?D.st.indexOf(n):-1,h=i<0?null:pick89(s,k,i);return h?{k,n,c:h.c,who:h.who,total:h.total,years:h.years||h.y,story:h.story,end:h.end||'',src:h.src[0]||''}:null;};
achSheet80=function(s,k){achSheet89(s,k==='wins'?'firm:all':k);};
Object.assign(ACT,{ach80:d=>achSheet80(G,d.k),ach89:d=>achSheet89(G,d.k),ach89s:d=>{const sp=achSpec89(G,d.k,+d.v);if(sp)show89(sp);},
  ach89c:d=>{const s=G;(s.ach89c=s.ach89c||{})[d.k+'|'+d.v]=d.id;try{save();}catch(e){errQuiet(e);}achSheet89(s,d.k);}});
// «Путь гонщика»: та же коллекция во вкладке «Империя»
{const f0=vRxLog84;vRxLog84=function(s){const h=f0.apply(this,arguments);try{const i=h.indexOf('<section class="card"><h2>Титулы</h2>'),c=achCardHTML80(s);return i>=0?h.slice(0,i)+c+h.slice(i):h+c;}catch(e){errQuiet(e);return h;}};}
/* ---------- «Гонки» в «Империи»: уровень вместо ступеней престижа, победы гонщика до фирмы — отдельной строкой ---------- */
prestige81=function(id,name){const o=RACES.find(r=>r.id===id);return LV89.indexOf(raceLv89(o?o.key:id,name))+1;};
Object.assign(PRESTIGE81_NAME,{1:'мировые',2:'значимые',3:'региональные',4:'клубные'});
{const f0=rb81Id;rb81Id=function(e){const cl=e&&/^s81_loc_84_/.test(e.key||'');return (cl?'s81_loc_84|'+String(e.name||'').trim():f0.apply(this,arguments))+(e&&(e.rx||'works' in e)?'·rx':'');};}
{const f0=rb81Rows;rb81Rows=function(s){const L=f0.apply(this,arguments);L.forEach(r=>{const rx=/·rx$/.test(r.id),all=((s.rbest81||{})[r.id]||{}).all||[],y=(all[0]||[])[0];r.tier=/^s81_loc_84/.test(r.id)?4:LV89.indexOf(raceLv89(r.id.replace(/·(rx|moto)/g,'')+(y?'-'+y:''),r.n))+1;if(rx){r.held=raceYears81(r.id.replace(/·(rx|moto)/g,''));if(s.mode!=='racer')r.n+=' · за рулём до фирмы';}});
  return L.sort((a,b)=>a.tier-b.tier||a.best-b.best||b.held-a.held||b.yrs.length-a.yrs.length||a.n.localeCompare(b.n));};}
/* ---------- лицензия: победы по уровням ---------- */
{const f0=ownLic88;ownLic88=function(s){const h=f0.apply(this,arguments);try{const o=wBy89(s,'me');return o.all?h.replace(/(<div class="lic81-k"[^>]*>победы — )\d+(<\/div>)/,(m,a,b)=>`${a}${o.all}${b}<div class="lic89">${lvLine89(o,1)}</div>`):h;}catch(e){errQuiet(e);return h;}};}
let LICK89=null;
function licBy89(d){const o={world:0,major:0,regional:0,club:0,all:0};if(d.id==='me')return G?wBy89(G,'me'):o;if(!LICK89){LICK89=new Map();RACES.forEach(r=>{const q=r.y+'|'+r.name;if(!LICK89.has(q))LICK89.set(q,r.key);});}
  lic81Wins(d).forEach(w=>{const k=LICK89.get(w.y+'|'+w.name);o[raceLv89(k||'',w.name)]++;o.all++;});return o;}
{const f0=lic81CardHTML;lic81CardHTML=function(d){const h=f0.apply(this,arguments);try{const o=licBy89(d);return o.all?h.replace(/(<div class="lic81-k"[^>]*>победы в гонках игры — )\d+(<\/div>)/,(m,a,b)=>`${d.id==='me'?a.replace('победы в гонках игры','победы'):a}${o.all}${b}<div class="lic89">${lvLine89(o,d.id==='me')}</div>`):h;}catch(e){errQuiet(e);return h;}};}
/* ---------- прочие отметки: «10 побед» — у фирмы или у гонщика, а не вместе ---------- */
{const A=ACH.find(a=>a.id==='legend');if(A)A.test=s=>Math.max(wOf89(s,'firm').length,wOf89(s,'me').length)>=10;}
try{if(typeof document!=='undefined'&&document.head&&!document.getElementById('ach89css')){const st=document.createElement('style');st.id='ach89css';st.textContent=`
.lv89{display:inline-block;font-size:10px;font-weight:600;line-height:1.5;font-family:var(--sans,system-ui,sans-serif);text-transform:none;letter-spacing:.03em;padding:0 6px;border-radius:8px;vertical-align:middle;border:1px solid currentColor;white-space:nowrap}
.lv89.world{color:#e8b923}.lv89.major{color:#7ea6ff}.lv89.regional{color:var(--muted)}.lv89.club{color:#7cb98b}
.ach89s{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 10px;margin-top:10px}@media(min-width:760px){.ach89s{grid-template-columns:repeat(4,minmax(0,1fr))}}
.on89{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;min-width:0}.on89-b{display:block;width:100%;padding:0;border:0;background:none;color:inherit;cursor:pointer}.on89 .linkbtn{min-height:44px;padding:2px 4px;line-height:1.25}
.off89{display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:none;color:inherit;padding:0;cursor:pointer;min-width:0;text-align:center}
.off89-s{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;max-width:150px;aspect-ratio:1200/1312;background:#101a26;clip-path:polygon(8% 6%,50% 0,92% 6%,96% 60%,80% 84%,50% 100%,20% 84%,4% 60%);color:#8796a8}.off89-s i{font-style:normal;font-size:24px;filter:grayscale(1);opacity:.5}.off89-s b{font-size:13px;padding:0 14px}
.all89{margin-top:12px;min-height:44px}
.lad89{margin-top:8px;padding:8px 10px}.ser89{margin-top:10px}.ser89 summary,.alt89 summary{cursor:pointer;min-height:44px;display:list-item;padding-top:12px}.lad89 .btn{min-height:44px}.ser89>.small{line-height:1.5}.alt89{flex:1 1 100%}
.lic89{font-size:12px;line-height:1.4;font-weight:600}`;document.head.appendChild(st);}}catch(e){errQuiet(e);}
