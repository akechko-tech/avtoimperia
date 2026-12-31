/* ================= 0.61: КОНЦЕРНЫ НАСТОЯЩЕЙ ИСТОРИИ =================
   Решение автора 6 декабря: «Нужно считать только концерн, не прибавляя достижения поглощённых марок во время их независимости.
   И считать только поглощение марки: если Бьюик сохранял независимость, то он останется отдельным игроком».
   Правило. Марка, вошедшая в концерн, с этого дня работает на концерн: её выпуск, выручка, победы и первенства идут в его зачёт.
   Всё, что она сделала раньше, остаётся за ней самой. Марка, которую никто не поглотил, — отдельный игрок.
   В живой партии поглощение по истории случается, только если никто не помешал: голова концерна и сама марка не живые фирмы
   (не вы и не живой соперник) и марку не купили раньше. Иначе марка остаётся отдельным игроком, а концерн складывается покупками.
   Совместно считается только поглощение (покупка фирмы целиком или слияние), а не покупка доли — второе решение того же дня.
   Годы — claude/zhurnal-0.61-koncerny.md. Доля года: General Motors основана 16 сентября 1908 года и на другой день купила Buick. */
const CONCERNS=[
  {n:'General Motors',c:'us',head:['Buick'],m:{'Buick':1908.71,'Oldsmobile':1908.9,'Cadillac':1909.5,'Pontiac':1909.5,'Chevrolet':1918.33,'Vauxhall':1925,'GM-Japan':1927,'Opel':1931}},   // Opel: в марте 1929 года куплено 80 % — это доля; целиком фирма перешла к концерну в 1931-м
  {n:'Ford',c:'us',head:['Ford'],m:{'Lincoln':1922.09,'Mercury':1938.84,'Ford France':1916}},
  {n:'Auto Union',c:'de',head:['DKW','DKW / Auto Union'],m:{'DKW':1932.49,'DKW / Auto Union':1932.49,'Horch':1932.49}},
  {n:'BMC',c:'uk',head:['Austin','Morris'],m:{'Austin':1952.29,'Morris':1952.29,'MG':1952.29}},
  {n:'American Motors',c:'us',head:['Nash'],m:{'Nash':1954.33,'Hudson-Essex':1954.33}},
  {n:'Studebaker-Packard',c:'us',head:['Packard','Studebaker'],m:{'Studebaker':1954.5,'Packard':1954.5}}];
const CONCERN_BRANCH={'Ford France':1,'GM-Japan':1};   // заграничные ветки: своей воли у них нет, свободной маркой они не бывают
const CONCERN_OF={},CONCERN_BY={};CONCERNS.forEach(K=>{CONCERN_BY[K.n]=K;for(const k in K.m)CONCERN_OF[k]={n:K.n,y:K.m[k],K};});
// по истории: чей это зачёт в году t
function concernKey(key,t){const o=CONCERN_OF[key];return o&&t>=o.y?o.n:key;}
// живые фирмы партии: вы, живые соперники, марки, купленные вами или соперником, — их история не поглощает
let CA_S=null,CA_T=-1,CA_L=null;
function concernAlive(s){const now=s?mi(s):-1;if(CA_S===s&&CA_T===now&&CA_L)return CA_L;const L={};
  try{if(s.bots)for(const n in s.bots){if(s.bots[n].gone)continue;L[n]=1;L[coKey(n)]=1;}}catch(_){errQuiet(_);}
  try{if(s.botAcq)for(const n in s.botAcq){L[n]=1;L[coKey(n)]=1;}}catch(_){errQuiet(_);}
  try{for(const T of [COMPS,typeof MCOMPS!=='undefined'?MCOMPS:{}])for(const c in T)T[c].forEach((cp,i)=>{if(pkIs(cp,s)||(T===COMPS&&ctrlByMe(s,c,i)))L[coKey(cp.n)]=1;});}catch(_){errQuiet(_);}
  try{coNames88(s).forEach(z=>{const k=coKey(z);if(k)L[k]=1;});}catch(_){errQuiet(_);}
  CA_S=s;CA_T=now;CA_L=L;return L;}
function concernLive(s,key,t){const o=CONCERN_OF[key];if(!o||t<o.y)return key;const L=concernAlive(s);if(L[key]||L[o.n]||o.K.head.some(h=>L[h]))return key;return o.n;}
function concernName(key){return CONCERN_BY[key]?key:(CONCERN_OF[key]?CONCERN_OF[key].n:'');}
// подпись к рекорду и к строке таблицы: из кого сложен концерн
function concernNote(n){const K=CONCERN_BY[n];if(!K)return '';const L=Object.keys(K.m).filter(k=>k!==n&&k.indexOf(' / ')<0).sort((a,b)=>K.m[a]-K.m[b]).map(k=>k+' — с '+Math.floor(K.m[k]));
  return L.length?'концерн: '+L.join(', ')+'; сделанное марками до вступления в зачёт концерна не идёт':'';}

/* ---------- сохранения до 0.61: в мировом счёте партии марки концернов лежат порознь — делим по доле выпуска после вступления ---------- */
function concernShare(s,key,y0,y1){const o=CONCERN_OF[key];if(!o)return 0;let cp=null;for(const T of [COMPS,typeof MCOMPS!=='undefined'?MCOMPS:{}]){for(const c in T){cp=T[c].find(q=>!q.imp&&coKey(q.n)===key);if(cp)break;}if(cp)break;}
  if(!cp)return y1>=o.y?1:0;let all=0,post=0;for(let y=Math.floor(y0);y<=Math.floor(y1);y++){let v=0;try{v=compVol(cp,{y,m:6,country:s.country})||0;}catch(_){errQuiet(_);}
    const part=y<Math.floor(o.y)?0:y>Math.floor(o.y)?1:1-(o.y-Math.floor(o.y));all+=v;post+=v*part;}
  return all>0?clamp(post/all,0,1):(y1>=o.y?1:0);}
function concernMigrate(s,W){const t=tNow(s),y0=1895+Math.floor((W.since||0)/12),L=concernAlive(s);
  for(const key in CONCERN_OF){const o=CONCERN_OF[key],src=W.co[key];if(t<o.y||L[key]||L[o.n]||o.K.head.some(h=>L[h]))continue;
    if(src){const f=concernShare(s,key,y0,t),q=wco(W,o.n,o.K.c);for(const k of ['hp','rev','sport','firsts']){const v=(src[k]||0)*f;q[k]+=v;src[k]-=v;}
      q.r12+=src.r12||0;src.r12=0;for(const c in src.cu){const v=(src.cu[c]||0)*f;q.cu[c]=(q.cu[c]||0)+v;src.cu[c]-=v;}
      if(f>=0.999)delete W.co[key];}
    // годовые снимки (окно десяти лет): та же доля — по выпуску к концу того года
    if(W.sn)for(const Y in W.sn){const S=W.sn[Y],a=S&&S.co&&S.co[key];if(!a||+Y+0.99<o.y)continue;const f=concernShare(s,key,y0,+Y+0.99),b=S.co[o.n]||(S.co[o.n]=a.map(()=>0));
      for(let i=0;i<a.length;i++){const v=(a[i]||0)*f;b[i]=(b[i]||0)+v;a[i]=(a[i]||0)-v;}if(f>=0.999)delete S.co[key];}}}

/* ---------- изобретения марок (16b-innov.js): сделанное до вступления в концерн — за самой маркой ---------- */
(function(){if(typeof HIST_INNOV==='undefined')return;
  const R=[['General Motors (Cadillac, Buick, Oldsmobile, Chevrolet)',[[/^Oldsmobile/,'Oldsmobile',1908.9,'us'],[/^Cadillac/,'Cadillac',1909.5,'us'],[/^Buick/,'Buick',1908.71,'us'],[/^Chevrolet/,'Chevrolet',1918.33,'us']]],
    // Daimler-Benz — слияние 1926 года: сделанное фирмой Benz раньше остаётся за Benz
    ['Daimler-Benz (Mercedes и Benz)',[[/^(Blitzen )?Benz/,'Benz & Cie.',1926,'de']]],
    // Chrysler купил Dodge Brothers в 1928 году (в игре марка Dodge Brothers идёт до 1928 года)
    ['Chrysler (Chrysler, Dodge, Maxwell)',[[/^Dodge/,'Dodge Brothers',1928,'us']]],
    // Curtiss-Wright — слияние 1929 года; Блерио взял фирму Депердюссена в 1914-м (оба года — оценка игры, не сверены)
    ['Curtiss-Wright (Curtiss и Wright)',[[/^(Wright|Flyer)/,'Wright',1929.5,'us'],[/./,'Curtiss',1929.5,'us']]],
    ['Blériot / SPAD',[[/^Deperdussin/,'Deperdussin',1914,'fr']]]];
  R.forEach(([g,rules])=>{const G0=HIST_INNOV[g];if(!G0)return;const keep=[];G0.l.forEach(x=>{const r=rules.find(q=>q[0].test(x[1])&&x[0]<q[2]);if(!r){keep.push(x);return;}
      const T=HIST_INNOV[r[1]]||(HIST_INNOV[r[1]]={c:r[3],l:[],solo:1});T.l.push(x);});G0.l=keep;if(!keep.length)delete HIST_INNOV[g];});})();
