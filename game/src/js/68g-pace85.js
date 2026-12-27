/* ================= 0.85 · ТЕМП ПО ГОДУ: ДОРОГИ ДО ВОЙНЫ, СПОРТИВНЫЕ МАШИНЫ ЛЕ-МАНА, «ФОРМУЛА» ПОСЛЕ 1970 ГОДА =================
   ТЗ 0.83, 83.13 и замечание 82.38. Замер 27.12.2026 (test/pace85.js): чистый круг лучшей машины поля против средней
   победителя по паспорту гонки (PASS80: дистанция и время; быстрый круг в истории — примерно на 5 % быстрее средней в Гран-при и на 13 % — в
   суточной гонке, где в средней сидят остановки). Было: Ле-Ман 1924 — 137 км/ч против 87, 1930 — 189 против 122; «Турист Трофи» 1930 — 173
   против 117; Нюрбургринг 1928 — 145 против 104; Гран-при 1971–1986 — на 5–15 % медленнее истории.
   Причины: до 1930 года сцепление шины 1,28 стояло на любой дороге — и на бетоне Монцы, и на щебне Ле-Мана; в Ле-Мане ехали машины Гран-при, а
   не туринги с кузовом на четверых; у «Формулы» после 1970 года слик был слабее настоящего.
   Поправка — одинаковая для всех машин заезда, и для машины игрока. */
const PACE85={
  // обычные дороги до войны: сцепление (автодромы — Монца, АВУС, «Инди», Бруклендс — без поправки)
  road:[[1919,.72],[1925,.72],[1928,.66],[1931,.72],[1935,.8],[1937,.92],[1939,.88],[1940,1]],
  // суточные и другие гонки спортивных машин: сцепление и мощность
  endG:[[1922,.56],[1928,.6],[1931,.62],[1935,.7],[1938,.8],[1949,.84],[1952,1]],
  endP:[[1922,.56],[1925,.6],[1928,.66],[1931,.56],[1933,.72],[1935,.68],[1938,.8],[1949,.76],[1952,1]],
  endM:[[1922,1.4],[1931,1.3],[1935,1.1],[1938,1]],   // кузов на четверых, крылья, фары, балласт
  form:[[1969,1],[1970,1.12],[1973,1.12],[1975,1.09],[1982,1.09],[1983,1.12],[1986,1.12],[1989,1.07],[1999,1.06],[2000,1.06]]};
const TRKDROME85=/monza|avus|brook|indianap|sitges|terramar|miramas|opelbahn/i;
function paceK85(rc,trk){const y=rc&&rc.y;if(!y||rc.match||rc.dx||rc.rec)return null;const t=rc.t||'';
  if(rc.id==='targa')return {g:tab82([[1919,.72],[1925,.72],[1930,.9],[1939,1],[1950,1.1],[1955,1.2],[1960,1.45],[1966,1.6],[1973,1.7]],y),p:1};   // 72 км горных поворотов: в игре — самый извилистый кусок, а средняя в паспорте — за весь круг
  if(y<1952&&t==='endurance')return {g:tab82(PACE85.endG,y),p:tab82(PACE85.endP,y),m:tab82(PACE85.endM,y)};
  if(y<1940&&(t==='circuit'||t==='road')&&y>=1919){let id='';try{id=realIdOf(rc)||'';}catch(e){errQuiet(e);}if(TRKDROME85.test(id+' '+rc.key+' '+(rc.track||'')))return null;if(trk&&trk.cfg&&/^(dirt|mud|snow|sand|gravel)$/.test(trk.cfg.terr))return null;return {g:tab82(PACE85.road,y),p:rc.id==='tt'?.7:1};}
  if(y>=1970&&aeroCls82(rc)==='form')return {g:tab82(PACE85.form,y),p:1};return null;}
{const f0=mkRaceCar;mkRaceCar=function(e,y,trk){const c=f0.apply(this,arguments);try{const rc=trk&&trk.rc;if(!rc||c.cls==='moto')return c;const K=paceK85(rc,trk);if(!K)return c;c.grip*=K.g;if(K.m>1){c.m*=K.m;c.Iz*=K.m;}
    if(K.p!==1||K.m>1){c.P*=K.p;const v0=c.vtop;let v=v0;for(let i=0;i<30;i++){const f=c.kd*v*v*v+c.crr*c.m*GRAV*v-c.P,df=3*c.kd*v*v+c.crr*c.m*GRAV;v=Math.max(3,v-f/df);}c.gr=c.gr.map(g=>g*v/v0);c.vtop=v;}}catch(err){errQuiet(err);}return c;};}
// живой заезд сценария: заводская программа (race.fld, race.k — в расчёте) действует и на трассе. GT40 в Ле-Мане 1966 года: 402 л. с. против 617 у
// Ferrari 330 P3 в поле (в истории — 485 против 420) — живьём 6 побед из 10 при 15 из 20 в расчёте
const LEG85_LIVEP={'lemans-1966':1.18,'lemans-1967':1.18};
{const f0=startRace;startRace=function(setup){const r=f0.apply(this,arguments);try{const rc=setup&&setup.rc,k=rc&&setup.mode!=='calc'&&R&&!R.done&&legRaceOf(G)&&LEG85_LIVEP[rc.key];if(k)R.cars.forEach(c=>{if(!c.you||!c.md||!c.md.legRace)return;c.P*=k;const v0=c.vtop;let v=v0;for(let i=0;i<30;i++){const f=c.kd*v*v*v+c.crr*c.m*GRAV*v-c.P,df=3*c.kd*v*v+c.crr*c.m*GRAV;v=Math.max(3,v-f/df);}
      v=v0+(v-v0)*.35;c.kd=(c.P-c.crr*c.m*GRAV*v)/(v*v*v);c.gr=c.gr.map(g=>g*v/v0);c.vtop=v;});}catch(e){errQuiet(e);}return r;};}
/* 83.36: виражи Монцы — бетон со стыками трясёт машину, а задние шины греются под удвоенным весом: в 1969 году у Ferrari 312P на них срывало протектор.
   Износ задних шин на вираже ×2,2; срыв — около одной машины из восьми за заезд, у Ferrari 1969 года — чаще (оценка). Едете сами — пояснение раз за заезд */
{const f0=carStep;carStep=function(c,T,h){const r=f0.apply(this,arguments);try{const b=T&&T.bank82;if(!b||!b.part||c.dnf||!(c.vx>38)||!(b.B[c.idx]>.2)||!c.tw)return r;const d=c.vx*h,me=R&&R.follow===c,y=R&&R.rc&&R.rc.y;
    if(c.tyreRate&&!c.noStop82)for(let k=2;k<4;k++)if(!c.tp[k])c.tw[k]+=d*c.tyreRate*1.2;
    if(me){R.shake=Math.max(R.shake||0,.05+.06*Math.random()*Math.min(1.5,c.vx/60));if(c.player&&!R.bank85){R.bank85=1;rMsgT('Бетонный вираж: трясёт, задние шины греются',2.2);}}
    if(y>=1960&&R.t>5&&Math.random()<d*(/Ferrari/.test(c.name)&&y===1969?1.8e-4:5e-5)){const k=c.yaw!==undefined&&Math.random()<.6?3:2;if(!c.tp[k]){twPunct(c,k,T,'wear');if(c.you)rMsgT(`${c.player?'':(c.drvName||c.label)+': '}на вираже сорвало протектор задней шины`,2.6);}}}catch(e){errQuiet(e);}return r;};}
