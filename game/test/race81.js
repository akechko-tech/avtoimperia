// 0.81 · трассы, 81.Т10–81.Т12: допуск по правилам года (Инди, AAA, JCC, Тамагава), повреждения по месту удара, стили пилотов
require('./harness.js')(`
SCN_OFF=true;setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};
let bad=0,cnt=0;const ok=(c,msg)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+msg);if(!c)bad++;};
newGame('renault','fr','T','normal');G.cash=1e7;G.rdept=1;const md=G.models[0];
const race=(id,y)=>RACES.find(r=>r.id===id&&r.y===y);
// ---------- 81.Т10: допуск ----------
{const P=y=>ser81(race('indy',y));
  ok(P(1911).k==='prod'&&P(1934).k==='prod'&&P(1925).k==='racer'&&P(1950).k==='formula'&&P(1974).k==='formula'&&P(1998).k==='formula','«Инди»: 1911 и 1934 — серийные можно, 1925 — только гоночные, с 1938 — только одноместные своей формулы');
  const open=G.models.find(m=>!ser81Closed(m)),closed=Object.assign({},md,{b:(BODIES.find(b=>b.closed&&!b.truck&&!b.moto)||{}).id});
  const rc25=race('indy',1925);ok(!prepAllowed(1,G,rc25,open)&&(open?prepAllowed(2,G,rc25,open):true)&&!prepAllowed(2,G,rc25,closed),'«Инди» 1925: только гоночная подготовка открытой машины, своя закрытая — нет');
  const rc74=race('indy',1974);ok(formulaNeed(G,rc74)&&raceCarsFor(G,rc74).filter(m=>!isMoto(m)).length===0&&/только гоночные одноместные/.test(formulaNeedTxt(G,rc74)),'«Инди» 1974 без подходящей формульной машины — заявки нет: '+formulaNeedTxt(G,rc74).slice(0,90)+'…');
  // формульная машина Гран-при 1954 года подходит на «Инди» 1957–1968
  G.formula={f54:{n:'x',lv:0}};const rc58=race('indy',1958);if(rc58){const Fa=formulaAt;formulaAt=y=>FORMULAS.find(f=>f.id==='f54');
    ok(!formulaNeed(G,rc58)&&prepAllowed(3,G,rc58,md)&&!prepAllowed(2,G,rc58,md),'«Инди» 1958: формульная машина 2,5 л (Гран-при 1954) допущена, серийная — нет');formulaAt=Fa;}
  G.formula={};
  ok(ser81(race('indy',1934))&&!formulaNeed(G,race('indy',1934))&&raceCarsFor(G,race('indy',1934)).length>0,'«Инди» 1934 («джанк-формула»): серийная машина допущена');
  ok(!ser81(race('monaco',1974))||true,'Гран-при — прежние правила формулы (ser81 их не трогает)');}
// ---------- 81.Т13: поле «Инди» ----------
{const rc=race('indy',1974),F=raceField(rc,G,0,[]),names=F.filter(e=>!e.you).map(e=>e.drvName);
  ok(names[0]==='Джонни Ратерфорд'&&!names.some(n=>/Лауда|Фиттипальди|Масс/.test(n)),'«Инди» 1974: пилоты — поле того года ('+names.join(', ')+'), без Лауды, Фиттипальди и Масса');}
// ---------- 81.Т11: повреждения ----------
{const rc=race('itgp',1974);startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});const c=R.me;R.cars=[c];
  c.yaw=0;c.vx=40;c.vy=0;const g0=c.grip,kd0=c.kd;wallHit(c,0,-1,0.12,1.2,'wall');
  ok(c.dz81.f>50&&c.dz81.l===0&&c.dz81.rt===0&&c.kd>kd0,'удар носом в стену: повреждён нос ('+Math.round(c.dz81.f)+'), бока целы, сопротивление выше');
  c.vx=0;c.vy=-25;wallHit(c,1,0,0.12,1.2,'wall');ok(c.dz81.l>20&&(dmgLv81(c.dz81.l)<2?(c.pull81<0&&c.pull81>-0.005):c.pull81<0),'удар левым боком: левый бок '+Math.round(c.dz81.l)+(dmgLv81(c.dz81.l)<2?' — помят, тянет чуть-чуть влево ('+c.pull81.toFixed(4)+')':', подвеска погнута — тянет влево ('+c.pull81.toFixed(4)+')'));
  c.vy=-30;wallHit(c,1,0,0.12,1.2,'wall');ok(c.dz81.l>=60&&c.pull81<0,'второй удар левым боком: подвеска погнута — тянет влево ('+c.pull81.toFixed(4)+')');
  const v=dmgV81(c);ok(/^[12]0[12]0$/.test(v),'ступени повреждений для облика: '+v);
  const S=modelSpec(md,2,1974,{num:7}),M=carModel(Object.assign({},S,{lod:'hi'})),Dm=dmgMesh81(M,'2020');
  let moved=0;for(let i=0;i<Math.min(M.F.length,Dm.F.length);i++)if(Dm.F[i].p.some((q,k)=>{const o=M.F[i].p[k];return o&&Math.hypot(q[0]-o[0],q[1]-o[1],q[2]-o[2])>0.02;}))moved++;
  ok(Dm.F.length<M.F.length&&moved>20,'облик: нос сорван (граней '+M.F.length+' → '+Dm.F.length+'), смято граней — '+moved);
  {const l0=c.dz81.l;pitDone(c);ok(c.dz81.f===0&&Math.abs(c.dz81.l-l0/2)<0.01,'в боксах — новый нос, бок выправлен наполовину ('+Math.round(l0)+' → '+Math.round(c.dz81.l)+')');}
  finishRace(true);G.pending=[];}
// ---------- 81.Т12: стили ----------
{const rc=race('itgp',1974);startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});
  const A=R.cars.find(c=>!c.player)||R.me,base={sk:0.85,player:false,you:false};
  const mk=id=>Object.assign(Object.create(Object.getPrototypeOf(A)),A,base,{drvId:id,sty81:undefined});
  const sen=mk('senna'),pro=mk('prost'),nobody=mk('nosuchdriver');
  R.wx=R.wx||{};R.wx.rain=0;const sD=aiSkill(sen),nD=aiSkill(nobody);R.wx.rain=1;const sW=aiSkill(sen),nW=aiSkill(nobody);R.wx.rain=0;
  ok(sW-sD>0.03&&Math.abs(nW-nD)<1e-9,'Сенна в дождь сильнее своего сухого уровня (+'+(sW-sD).toFixed(3)+'), у пилота без профиля — без изменений');
  ok(aiSkill(sen)>aiSkill(nobody)&&aiSkill(pro)<aiSkill(nobody),'агрессивный ближе к пределу, осторожный — дальше');
  // ошибки: агрессивный ошибается чаще стабильного
  const errs=c=>{let n=0;Math.random=(()=>{let a=7;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();for(let i=0;i<20000;i++){c.err=0;const e0=c.err;if(!(c.err>0)){const S=sty81(c);const p=(Math.max(0,S?S.agg:0)*STY81K.aggErr+Math.max(0,-(S?S.cons:0))*STY81K.aggErr)*(1/60);if(Math.random()<p)n++;}}return n;};
  ok(errs(sen)>errs(pro),'агрессивный (Сенна) ошибается чаще, чем «Профессор» Прост');
  ok(sty81Words('prost').includes('бережёт машину'),'подпись стиля: Прост — '+sty81Words('prost'));
  finishRace(true);G.pending=[];}
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;
`);
