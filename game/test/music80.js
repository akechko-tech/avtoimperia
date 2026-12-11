// 0.80, блок 11 «Музыка»: права и паспорт записей (8.15), своя страна (8.35), фонотека и 👍/👎 (8.17), «Сейчас звучит» (М6),
// подпись Гречанинова прежняя (8.55), песни со словами ждут прослушивания (Р1). node game/test/music80.js
require('./harness.js')(`
global.location={protocol:'https:'};let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++;};
eval(require('fs').readFileSync(require('path').join(__dirname,'../../docs/music/index.js'),'utf8'));ORCH.idx=window.MUSIC_INDEX;
AU.on.music=true;AU.paused=false;AU.on.mode='era';
const A=mus80All(true),recs=A.filter(t=>!t.own);
// --- 8.15, п. 1: у каждой записи — год записи, лицензия, источник; свободна по правилу игры или закрыта до своего года ---
{const noMeta=recs.filter(t=>!mus80Meta(t.id));ok(!noMeta.length,'у каждой записи есть паспорт ('+recs.length+'; без паспорта: '+noMeta.map(t=>t.id).slice(0,5).join(', ')+')');
 const noYear=recs.filter(t=>{const m=mus80Meta(t.id)||{};return !m.ry&&m.rl==='year'&&!m.gate&&!t.banned;});ok(!noYear.length,'запись, свободная только по году, без года записи — закрыта (открыты без года: '+noYear.map(t=>t.id).slice(0,8).join(', ')+')');
 const noLic=recs.filter(t=>!t.lic);ok(!noLic.length,'у каждой записи — лицензия ('+noLic.length+')');
 const noSrc=recs.filter(t=>t.kind!=='own'&&!t.page);ok(!noSrc.length,'у каждой записи — страница-источник ('+noSrc.map(t=>t.id).slice(0,5).join(', ')+')');
 const late=recs.filter(t=>{const m=mus80Meta(t.id)||{};return m.rl==='year'&&m.ry>=1926&&!m.gate;});ok(!late.length,'записи 1926 года и позже без свободной лицензии закрыты до своего года ('+late.map(t=>t.id).join(', ')+')');}
// закрытая запись не звучит, пока не наступил её год; в свой год — звучит сама, без обновления игры
{const g=A.find(t=>t.gate);if(g){global.MUS80_NOW=g.gate-1;ok(!orchTracks().some(t=>t.id===g.id),'«'+g.title+'» закрыта до '+g.gate+' — в плейлисте её нет');
  global.MUS80_NOW=g.gate;ok(orchTracks().some(t=>t.id===g.id),'с 1 января '+g.gate+' года она звучит');delete global.MUS80_NOW;}else ok(true,'закрытых записей нет');}
// поиск на Commons во время игры выключен — звучит только проверенный указатель
{let called=0;const f0=global.fetch;global.fetch=()=>{called++;return Promise.reject();};AU.tracks={x:[{src:'x',title:'x'}]};musicLoad();global.fetch=f0;
  ok(!called&&!Object.keys(AU.tracks).length,'поиск записей на Commons во время игры выключен');}
// --- Р1: песни со словами (новые) — до прослушивания автором не звучат ---
{const held=A.filter(t=>t.held);ok(held.every(t=>!orchTracks().some(x=>x.id===t.id)),'песни со словами, ждущие автора, в плейлист не идут ('+held.length+')');}
// --- 8.55: подпись записи Гречанинова — прежняя ---
{const I=window.MUSIC_INDEX,k=Object.keys(I).find(k=>/Гречанинов/.test(I[k].cap||''));ok(k&&I[k].cap==='Гречанинов. «Гимн свободной России», 1917','подпись «'+(k&&I[k].cap)+'» не менялась');}
// --- 8.15: никакой музыки нацистской Германии и фашистской Италии ---
{const bad=/Horst.Wessel|Хорст|Badenweiler|Баденвайлер|\\bErika\\b|Эрика|Panzerlied|Giovinezza|Джовинецца|Хорста/i;const B=A.filter(t=>bad.test(t.title+' '+(t.by||'')));ok(!B.length,'в фонотеке нет запрещённых маршей ('+B.map(t=>t.title).join(', ')+')');}
// --- 8.35: своя музыка у каждой страны в каждом десятилетии; у главных стран с 1920-х — не меньше трёх пьес ---
{const open=A.filter(t=>!t.gate&&!t.held&&!t.banned),miss=[],few=[];
 for(const c of MUS80_COUNTRIES)for(let d=1890;d<=1990;d+=10){const n=open.filter(t=>t.c===c&&mus80Dec(t)===d).length;if(!n&&!(d<1900&&['kr','cn','in','se','cz','jp'].includes(c)))miss.push(c+' '+d);
   if(['us','uk','fr','de','it','ru','jp'].includes(c)&&d>=1920&&n<3)few.push(c+' '+d+': '+n);}
 ok(!miss.length,'у каждой из 12 стран в каждом десятилетии есть своя музыка (нет: '+miss.slice(0,12).join(', ')+(miss.length>12?' …':'')+')');
 ok(!few.length,'у главных стран с 1920-х — не меньше трёх пьес на десятилетие (мало: '+few.slice(0,10).join('; ')+')');}
// плейлист «Эпоха»: примерно половина — своя страна (Хонда 1955 — японское, Форд 1955 — американское)
function share(c,y,hero){newGame('custom',c,'T','normal');G.y=y;AU.sig='';AU.pl=[];AU.badSrc={};AU.remoteOff=0;musBuild(true);
  const ctx=musMoment(G),L=mus80Candidates(G),W=L.map(t=>musWeight(t,G,ctx)),tot=W.reduce((a,b)=>a+b,0),home=L.reduce((a,t,i)=>a+(t.c===c?W[i]:0),0);return {s:home/Math.max(1e-9,tot),n:L.filter(t=>t.c===c).length};}
for(const [c,y,lbl] of [['jp',1955,'Хонда 1955'],['us',1955,'Форд 1955'],['ru',1975,'СССР 1975'],['fr',1934,'Франция 1934'],['se',1912,'Швеция 1912']]){const r=share(c,y);
  ok(r.s>=(lbl.startsWith('Хонда')||lbl.startsWith('Форд')?0.5:0.4),lbl+': своя страна — '+Math.round(r.s*100)+' % звучащего ('+r.n+' пьес своей страны в эпохе)');}
// --- 8.17: 👎 — не звучит нигде и в следующей партии; 👍 — чаще; отметки в настройках телефона ---
{newGame('custom','us','T','normal');G.y=1925;AU.sig='';musBuild(true);const t=AU.pl.find(x=>!x.own)||AU.pl[0];
 mus80Mark(t.id,'down');AU.sig='';musBuild(true);ok(!AU.pl.some(x=>x.id===t.id),'👎 «'+t.title+'» — в плейлисте её больше нет');
 newGame('custom','us','T','normal');G.y=1925;AU.sig='';musBuild(true);ok(!AU.pl.some(x=>x.id===t.id)&&/down/.test(localStorage.getItem('avt-mus-mark')),'и в новой партии тоже (отметка хранится в настройках телефона)');
 mus80Mark(t.id,'down');ok(!mus80Disliked(t.id),'отметку можно снять');
 const u=AU.pl.find(x=>x.id!==t.id);const w0=musWeight(u,G,'calm');mus80Mark(u.id,'up');ok(musWeight(u,G,'calm')>w0*2,'👍 — запись звучит чаще');mus80Mark(u.id,'up');}
// --- фонотека: эпохи, страны, список; текст «Музыки» считает игра ---
{G.y=1925;MUS80_LIB.dec=1920;MUS80_LIB.c='all';const h=mus80LibHTML();ok(/1890-е/.test(h)&&/1990-е/.test(h)&&/Япония/.test(h)&&/data-m80="play"/.test(h),'фонотека: десятилетия 1890–1990-х, 12 стран, список с ▶, 👍 и 👎');
 const info=mus80InfoHTML();ok(!/восемь своих пьес/.test(info)&&/\\d+ записей/.test(info),'текст «Музыки» — числа считает игра: '+info.replace(/<[^>]+>/g,'').slice(0,90));}
// --- М6: «Сейчас звучит» — название, исполнитель, год записи, страна ---
{const t=A.find(x=>x.ry&&x.by&&!x.gate&&!x.held);const s=mus80Line(t);ok(s.includes(t.title)&&s.includes(String(t.ry)),'«Сейчас звучит»: '+s.slice(0,90));
 const h=mus80Info(t);ok(/Права:/.test(h)&&/запись \\d{4} года/.test(h),'справка по нажатию: вид, год записи, права, источник');}
// служебный список «что звучит» — только в пробной сборке (8.16)
{const h=auNowHTML();ok(/Фонотека/.test(h)&&/Сейчас звучит/.test(h),'в настройках — «Сейчас звучит» и фонотека (служебный список прячет общее правило 8.16)');}
console.log(fails?'ОШИБОК: '+fails:'всё в порядке');
`);
