// 0.60, этап 12 — музыка и картинка 1930–1960 годов: свои пьесы эпохи, «в духе времени» в плейлисте и под роликом,
// мода горожан, гонщиков и лётчиков, свободнонесущие монопланы, реактивные и вертолёт. node game/test/kartina60.js
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c){ok++;console.log('  ok ',m);}else{bad++;console.log('FAIL',m);}};
// ---- музыка ----
const NEW={swing:1936,boogie:1938,musette:1934,ballad:1947,rock:1955,march_su:1932,vals_war:1942};
CK(Object.keys(NEW).every(k=>{const T=TUNES[k];if(!T||T.y!==NEW[k])return false;const n=T.div*T.beats,bars=T.mel.split('|').map(b=>b.trim().split(/\\s+/)),ch=T.ch.trim().split(/\\s+/);
  if(bars.length!==ch.length||!bars.every(b=>b.length===n))return false;if(T.trio){const tb=T.trio.split('|').map(b=>b.trim().split(/\\s+/));if(tb.length!==T.tch.trim().split(/\\s+/).length||!tb.every(b=>b.length===n))return false;}
  return bars.flat().every(t=>t==='-'||t==='.'||!isNaN(noteMidi(t)));}),'семь пьес 1930–1950-х: такты, аккорды и ноты читаются');
CK(Object.keys(NEW).every(k=>OWN_MUSIC['own_'+k]&&OWN_MUSIC['own_'+k].y===NEW[k]&&ORCH_ST[OWN_MUSIC['own_'+k].st]),'у каждой — запись оркестра с годом и названием танца');
CK(['swing','boogie','musette','ballad','rock'].every(st=>ARR[st]&&ST_NAME[st]&&ORCH_ST[st]),'новые танцы — в оркестровках и названиях');
CK(OWN_MUSIC.own_musette.c==='fr'&&MUS_C.own_musette==='fr'&&OWN_MUSIC.own_march_su.c==='ru'&&MUS_C.own_march_su==='ru','мюзет — французский, марш автозавода — советский');
CK(OWN_MUSIC.own_vals_war.mood==='sad','военный вальс — грустный: в войну звучит чаще');
{const T=(id)=>orchTracks().find(t=>t.id===id);const us57={country:'us',y:1957,dealers:{}},us10={country:'us',y:1910,dealers:{}},us38={country:'us',y:1938,dealers:{}};
  const wr=musWeight(T('own_rock'),us57,'calm'),wc=musWeight(T('own_charl'),us57,'calm'),wa57=musWeight(T('own_avto'),us57,'calm'),wa10=musWeight(T('own_avto'),us10,'calm');
  console.log('   вес в США 1957: рок-н-ролл',wr.toFixed(2),'чарльстон',wc.toFixed(2),'марш 1895 года',wa57.toFixed(2),'(в 1910-м — '+wa10.toFixed(2)+')');
  CK(wr>wc*2,'в 1957 году рок-н-ролл звучит чаще чарльстона');
  CK(wa57<wa10*0.5,'записи старше 40 лет в пятидесятые — реже, чем в своё время');
  CK(musWeight(T('own_swing'),us38,'calm')>musWeight(T('own_charl'),us38,'calm'),'в 1938 году свинг — чаще чарльстона');
  const su={country:'ru',y:1956,soviet:{},dealers:{}};const ws=musWeight(T('own_march_su'),su,'calm'),wk=musWeight(T('own_rock'),su,'calm');
  console.log('   вес в СССР 1956: марш автозавода',ws.toFixed(2),'рок-н-ролл',wk.toFixed(2));
  CK(ws>wk*20,'в Советском Союзе свой марш — дома, рок-н-ролл — едва-едва');}
{const p=orchPick('lively',1950,'w:test');CK(p&&p.y>=1925,'под ролик 1950 года — запись не старше 25 лет: '+(p&&p.title));
  const q=orchPick('lively',1905,'w:test');CK(q&&q.y<=1908,'под ролик 1905 года — запись своего времени: '+(q&&q.title));}
CK([1931,1940,1950,1958].every(y=>eraStyles(y).every(st=>STY[st])),'синтезатор на крайний случай знает стили 1930–1960 годов');
// ---- мода ----
const crowd=(y,c,n)=>{const r=mulberry32(y*7+(c||'us').length);const L=[];for(let i=0;i<(n||2500);i++)L.push(personLook51(r,y,'crowd',c||'us'));return L;};
{const L=crowd(1935),M=L.filter(o=>o.type==='man'),W=L.filter(o=>o.type==='woman'&&o.hem!==undefined&&o.hem>=0.15);
  CK(M.length>200&&!M.some(o=>o.hat==='top'||o.top==='frock'),'1935: ни цилиндров, ни сюртуков на улице');
  CK(W.length>100&&W.filter(o=>o.hem>=0.18&&o.hem<=0.26).length>=W.length*0.6,'1935: юбки — до середины икры (не меньше 60 %; остальные — в моде 1920-х: 0.81, пункт 4.11)');
  CK(L.filter(o=>o.type==='woman'&&o.hat==='cloche').length<=L.filter(o=>o.type==='woman').length*0.3,'1935: шляпка-колокол ушла (остались не больше трети — в моде прошлого десятилетия)');
  const fed=M.filter(o=>o.hat==='fedora').length/M.length;console.log('   1935, федоры у мужчин:',(fed*100).toFixed(0)+'%');CK(fed>0.25,'1935: федора — у многих мужчин');}
{const W=crowd(1943).filter(o=>o.type==='woman'&&o.hem!==undefined&&o.hem>=0.15);CK(W.filter(o=>o.hem>=0.27).length>=W.length*0.6,'1943: юбки короче — ткани по карточкам (не меньше 60 %)');
  CK(W.some(o=>o.hat==='kerchief'),'1943: платки-тюрбаны');}
{const hl=(y)=>{const M=crowd(y).filter(o=>o.type==='man');return M.filter(o=>!o.hat).length/M.length;};const a=hl(1925),b=hl(1957);
  console.log('   мужчины без шляпы: 1925',(a*100).toFixed(0)+'%','· 1957',(b*100).toFixed(0)+'%');CK(b>a+0.1,'в пятидесятые всё больше мужчин без шляп');}
CK(!crowd(1950).some(o=>o.type==='child'&&o.top==='sailor'),'1950: матросок у мальчиков нет');
{const uk=crowd(1952,'uk').filter(o=>o.type==='man'&&o.hat==='bowler').length,us=crowd(1952,'us').filter(o=>o.type==='man'&&o.hat==='bowler').length;CK(uk>us,'котелок дольше держится в Британии ('+uk+' против '+us+')');}
{const k=crewKit51({y:1955,country:'it',pioneer:'custom',company:'X'},false);CK(k&&(k.cap==='helmet'||k.cap==='hPud'),'гонщик 1955 года — в жёстком шлеме («пудинг», 0.81 пункт 4.11)');
  const a=airKit51({y:1952,country:'us',pioneer:'custom',company:'X'},false);CK(a&&a.cap==='helmet'&&a.hat==='#e8e6de','лётчик 1952 года — белый жёсткий шлем');}
{let e='';try{for(const y of [1935,1943,1951,1958]){const L=crowd(y,'fr',120);L.forEach((o,i)=>{const M=new Mesh();mPerson3(M,o,0);});}}catch(x){e=x.message;}CK(!e,'фигуры тридцатых–пятидесятых строятся в 3D '+e);}
// ---- самолёты ----
{const L=[];for(const role in AIR_RIVAL)AIR_RIVAL[role].forEach(r=>{if(AIR_MONO60[r[2].f])L.push([r[1],r[0],Object.assign({role},r[2])]);});
  let e='',n=0,svg=0,low=0,jet=0;
  for(const [name,y,md] of L){try{const G=air3dGeo(md,y);n++;if(G.nW===1)low++;const P=airParts(md);if(P.e.jet&&(G.props||[]).length===0)jet++;const s=airArtSVG(md,{y});if(/<svg/.test(s)&&!/NaN|undefined/.test(s))svg++;}catch(x){e=name+': '+x.message;}}
  console.log('   монопланы и реактивные эталоны:',L.map(x=>x[0]).join(', '));
  CK(!e&&n===L.length&&n>=12,'у '+n+' эталонов 1933–1958 годов строится модель '+e);
  CK(svg===n,'и рисунок для карточки — без NaN');
  CK(low===n,'у всех — одно крыло (свободнонесущий моноплан)');
  CK(jet>=5,'у реактивных — без винтов ('+jet+')');
  let e2='';try{const md={f:'fhe',m:'m5',c:'c4',k:'k1',w:'mid',a:'w0',e:'b46',g:'g6',p:'p5',role:'mail'};const G=air3dGeo(md,1950);const s=airArtSVG(md,{y:1950});if(!G||(G.props||[]).length||/NaN/.test(s))e2='винт или NaN';}catch(x){e2=x.message;}
  CK(!e2,'вертолёт: модель и рисунок строятся, тянущего винта нет '+e2);}
console.log(bad?'kartina60: '+ok+' ок, '+bad+' ошибок':'kartina60: всё в порядке ('+ok+')');
`);
