// 0.60, этап 11: газета и кинохроника 1930–1960 — заметки «Также в номере» каждый год, мировые события с выбором, ролики к ним
require('./harness.js')(`
let bad=0,n=0;const CK=(c,t)=>{n++;if(!c){bad++;console.log('  FAIL',t);}else console.log('  ok ',t);};
const F=FLAVOR.filter(f=>f[0]>=1930&&f[0]<=1959);
const ys=[];for(let y=1930;y<=1959;y++)if(!F.some(f=>f[0]===y))ys.push(y);
CK(F.length>=70&&!ys.length,'заметок 1930–1959 годов — '+F.length+', год без заметки: '+(ys.join(', ')||'нет'));
const noTxt=F.filter(f=>!FLAVOR_TXT[f[2]]).map(f=>f[2]);CK(!noTxt.length,'у каждой — полный текст'+(noTxt.length?': нет у '+noTxt.join('; '):''));
const dup=F.map(f=>f[2]).filter((t,i,a)=>a.indexOf(t)!==i);CK(!dup.length,'заголовки не повторяются'+(dup.length?': '+dup.join('; '):''));
CK(F.every(f=>f[1]>=0&&f[1]<=11&&typeof f[3]==='string'),'месяц 0–11 и поле снимка у каждой');
const own=F.filter(f=>f[5]);CK(own.length>=15&&own.every(f=>f[5].split(',').every(k=>PIONEERS[k])),'заметки о марках героев помечены ('+own.length+'), герои существуют');
// герой своей марки не читает о её запуске как о чужой новости
newGame('citroen','fr','Ситроен','normal');G.y=1955;G.m=10;
let seen=new Set();for(let k=0;k<8;k++)flavorPick(G,1955,10+(k%2),3,k,true).forEach(t=>seen.add(t));
CK(!seen.has('Citroën показал DS — «богиню»')&&seen.size>0,'Ситроен в ноябре 1955 года: о DS как о чужой новости не пишут ('+[...seen].slice(0,3).join('; ')+')');
newGame('custom','fr','Тест','normal');G.y=1955;G.m=10;seen=new Set();for(let k=0;k<8;k++)flavorPick(G,1955,10,3,k,true).forEach(t=>seen.add(t));
CK(seen.has('Citroën показал DS — «богиню»'),'свой персонаж во Франции читает о DS');
// мировые события 1930–1960
const W=WORLD.filter(w=>w.y>=1930&&!w.legal&&w.ch&&w.res);
CK(W.length>=15,'мировых событий 1930–1960 годов с выбором — '+W.length);
CK(W.every(w=>w.ch.length>=2&&w.ch.every(c=>c[1]==='mil'||typeof w.res[c[1]]==='function')&&w.mean&&w.text&&w.deck),'у каждого два решения с последствиями, «что это значит», текст и подзаголовок');
const reels=W.filter(w=>w.reel);CK(reels.length>=6&&reels.every(w=>reelGet(w.reel,G)),'кинохроника к событиям: '+reels.map(w=>w.id).join(', '));
CK(Object.keys(REELS).filter(k=>REELS[k].y>=1930&&/^w:/.test(k)).every(k=>REELS[k].sh.length>=7&&REELS[k].sh[REELS[k].sh.length-1].plant),'ролики 1930–1960 — от семи кадров, последний — ваш завод');
CK(allTitles().includes('Frank Murphy')&&allTitles().includes('Walter Reuther'),'снимки роликов и событий 1930–1960 — в списке статей для фото');
// по странам: США — забастовки и дороги, Британия — фунт и Суэц, Япония — народный автомобиль, СССР — ни одного
const by=c=>{newGame('custom',c,'Т','normal');return W.filter(w=>worldApplies(w,G)).map(w=>w.id);};
const us=by('us'),uk=by('uk'),jp=by('jp'),ru=by('ru'),cz=by('cz');
CK(us.includes('flint37')&&us.includes('hwy56')&&!us.includes('suez56'),'США: '+us.join(', '));
CK(uk.includes('pound49')&&uk.includes('suez56')&&uk.includes('marshall48'),'Британия: '+uk.join(', '));
CK(jp.includes('miti55')&&!jp.includes('marshall48'),'Япония: '+jp.join(', '));
// 0.80: правило — по годам плана, а не «ни одного после 1930-го»: в СССР план до 1991 года, в Чехословакии — 1948–1989; потом рынок и его события
const yOf=id=>W.find(w=>w.id===id).y;
CK(!ru.some(id=>yOf(id)>=1930&&yOf(id)<=1991&&id!=='lm55')&&!cz.some(id=>yOf(id)>=1948&&yOf(id)<=1989&&id!=='lm55'),'СССР (1930–1991) и Чехословакия (1948–1989) — без событий рынка: '+(ru.concat(cz).join(', ')||'нет'));
CK(ru.includes('lm55')&&ru.includes('asia97')&&ru.includes('y2k')&&!ru.includes('oil73')&&!ru.includes('ussr91')&&cz.includes('eu93')&&!cz.includes('wall89')&&!cz.includes('oil79'),'после плана рынок и его события возвращаются; катастрофа в Ле-Мане — новость для всех');
// решения работают: деньги, жалованье, забастовка, бонусы
newGame('custom','us','Т','normal');G.y=1937;G.m=0;G.cash=1e7;G.last={rev:2e6,made:1000};G.wagePol='market';worldResolve(G,'w:flint37:wFlintYes');CK(G.wagePol==='good','признать профсоюз — жалованье выше рынка');
G.strikeNext=false;worldResolve(G,'w:detroit50:wDetYear');CK(G.strikeNext===true,'торговаться каждый год — забастовка');
const c0=G.cash;worldResolve(G,'w:fair39:wFairBuild');CK(G.cash<c0&&isFinite(G.cash),'павильон стоит денег: '+money(c0-G.cash));
worldResolve(G,'w:sputnik57:wSpuLab');CK(G.sagaB&&G.sagaB.devTime&&G.sagaB.devTime.v<1,'лаборатория — разработка быстрее');
newGame('custom','fr','Т','normal');G.y=1957;G.m=2;G.cash=1e7;G.last={rev:2e6};worldResolve(G,'w:rome57:wRomeExp');const wf=(G.wfx||[]).filter(f=>f.why==='общий рынок');
const t59=(()=>{const y=G.y,m=G.m;G.y=1959;G.m=0;const t=mi(G);G.y=y;G.m=m;return t;})();CK(wf.length===2&&wf.every(f=>f.from===t59),'общий рынок — продажи у соседей с января 1959 года');
const txt=(G.wnext||[]).map(x=>x.text).join(' ');CK(!/undefined|NaN/.test(txt),'тексты решений без «undefined» и «NaN»');
console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+n+')');if(bad)process.exitCode=1;`);
