/* ================= 0.83 · 83.3, 83.4, 83.17: КОЛЬЦО — ЭТО КОЛЬЦО =================
   Слово автора (22 декабря): Спа 1968 — «почти прямая линия вместо кольца», Северная петля — «круг целиком».
   Замкнутые карты настоящей длины собраны по дорогам OpenStreetMap (задание «Рельеф», ветка media, места m83r_*):
     Спа 1921–1938 (подъём к старой таможне, старый поворот Ставло), 1939 («Радийон»), 1947–1978 (14,1 км);
     Северная петля с петлёй у боксов (22,81 км) и полный круг 1927–1929 (28,3 км); Южная петля (7,7 км); Ардс; Пескара; Феникс-парк; Сарта 1921–1928 и 1929–1931.
   Боксов и поворотов у старта Нюрбургринга (Зюдкере, Нордкере) больше нет — построены по описаниям; место «Ансьен Дуан» — оценка. */
const RING83=[
  {re:/Spa-Francorchamps/i,y0:1921,y1:1938,id:'m83r_spa21',loop:1},{re:/Spa-Francorchamps/i,y0:1939,y1:1939,id:'m83r_spa39',loop:1},{re:/Spa-Francorchamps/i,y0:1946,y1:1978,id:'m83r_spa50',loop:1},
  {re:/N[üu]rburgring.*S[üu]dschleife/i,y0:1927,y1:1971,id:'m83r_sud',loop:1},{re:/N[üu]rburgring/i,y0:1960,y1:1960,lapMax:10,id:'m83r_sud',loop:1},
  {re:/N[üu]rburgring(?!.*S[üu]dschleife)/i,y0:1927,y1:1929,lapMin:25,id:'m83r_gesamt',loop:1},{re:/N[üu]rburgring(?!.*S[üu]dschleife)/i,y0:1927,y1:1983,lapMin:15,id:'m83r_nord',loop:1},
  {re:/^Ards/i,y0:1928,y1:1936,id:'m83r_ards',loop:1},{re:/Pescara/i,y0:1924,y1:1961,id:'m83r_pescara',loop:1},{re:/Phoenix Park/i,y0:1929,y1:1931,id:'m83r_phoenix',loop:1},
  {re:/Sarthe|^Le Mans$/i,y0:1921,y1:1928,id:'m83r_sarthe21',loop:1},{re:/Sarthe|^Le Mans$/i,y0:1929,y1:1931,id:'m83r_sarthe29',loop:1}];
REAL_PLACE81.unshift(...RING83);
function ringOf83(id){return typeof id==='string'&&id.slice(0,5)==='m83r_';}
/* Повороты по именам: место — по названиям гоночных дорог OSM (Нюрбургринг) и схемам кольца (Спа, Сарта). На схеме, на знаке и в табло. */
const NORD83=[[50.3381,6.9384,'Хатценбах'],[50.3412,6.9332,'Хохайхен'],[50.3444,6.9275,'Квиддельбахер Хёэ'],[50.3481,6.9267,'Флюгплац'],[50.3545,6.9248,'Шведенкройц'],[50.3581,6.9201,'Аремберг'],[50.3612,6.9271,'Фуксрёре'],[50.3662,6.9316,'Аденауэр Форст'],[50.3701,6.9364,'Мецгесфельд'],[50.3740,6.9339,'Калленхард'],[50.3762,6.9427,'Верзайфен'],[50.3768,6.9468,'Брайдшайд'],[50.3789,6.9526,'Эксмюле'],[50.3799,6.9614,'Бергверк'],[50.3742,6.9730,'Кессельхен'],[50.3741,6.9847,'Клостерталь'],[50.3717,6.9857,'Карусель'],[50.3742,6.9932,'Хоэ-Ахт'],[50.3751,7.0016,'Випперман'],[50.3724,7.0030,'Эшбах'],[50.3693,7.0056,'Брюннхен'],[50.3647,6.9996,'Пфланцгартен'],[50.3581,6.9860,'Швальбеншванц'],[50.3546,6.9863,'Гальгенкопф'],[50.3500,6.9763,'Дёттингер Хоэ'],[50.3439,6.9610,'Антониусбухе'],[50.3408,6.9562,'Тиргартен'],[50.3386,6.9536,'Хоэнрайн'],[50.3392,6.9490,'Нордкере']];
const SPA83=[[50.4460,5.9636,'Ла Сурс'],[50.4428,5.9700,'О Руж'],[50.4303,5.9775,'Ле Комб'],[50.4255,6.0011,'Бюрненвиль'],[50.4146,5.9856,'Мальмеди'],[50.4094,5.9700,'Маста'],[50.4062,5.9610,'Оловель'],[50.4350,5.9655,'Бланшимон']];
const SARTHE83=[[47.9356,0.2078,'Мезон-Бланш'],[47.9635,0.2212,'Тертр-Руж'],[47.9135,0.2440,'Мюльсанн'],[47.9221,0.2190,'Индианаполис'],[47.9210,0.2157,'Арнаж']];
const TURN83={m83r_nord:NORD83.concat([[50.3311,6.9403,'Зюдкере']]),m83r_gesamt:NORD83,m83r_sud:[[50.3204,6.9200,'Мюлленбах']],m83r_spa50:SPA83.concat([[50.4414,5.9719,'Радийон'],[50.4048,5.9508,'Ставло']]),m83r_spa39:SPA83.concat([[50.4414,5.9719,'Радийон'],[50.4030,5.9480,'Ставло']]),
  m83r_spa21:SPA83.concat([[50.4440,5.9735,'Ансьен Дуан'],[50.4030,5.9480,'Ставло']]),m83r_sarthe21:SARTHE83.concat([[47.9788,0.2122,'Понльё']]),m83r_sarthe29:SARTHE83,m81c_sarthe32:SARTHE83,m81c_sarthe72:SARTHE83.slice(1),m81c_sarthe90:SARTHE83.slice(1),
  m83r_phoenix:[[53.3667,-6.3413,'Маунтджой'],[53.3512,-6.3040,'поворот Гофа']]};
function turnPts83(T){if(T.turns83)return T.turns83;const o=T.turns83=[],D=T.real&&T.real.d,L=D&&TURN83[D.id];if(!L||!D.ll0)return o;const kx=111195*Math.cos(D.ll0[0]*Math.PI/180),dx=T.real.dx||0,dz=T.real.dz||0;
  for(const [la,lo,nm] of L){const x=(lo-D.ll0[1])*kx-dx,z=(la-D.ll0[0])*111195-dz;let b=1e9,j=-1;for(let i=0;i<T.n;i++){const p=T.pts[i],d=(p[0]-x)**2+(p[2]-z)**2;if(d<b){b=d;j=i;}}if(b<160*160)o.push({i:j,n:nm});}
  return o.sort((a,b)=>a.i-b.i);}
// имя поворота у точки i (метров до него — не больше m)
function turnName83(T,i,m){const L=turnPts83(T);let best=null,bd=m/T.step;for(const q of L){let d=Math.abs(q.i-i);if(T.closed)d=Math.min(d,T.n-d);if(d<=bd){bd=d;best=q;}}return best?best.n:'';}
/* Повороты машиной года: медленные (до 100 км/ч) и быстрые; время круга — по той же скорости. */
function bends83(T){const {V}=vRef82(T),n=T.n,vm=V.reduce((a,v)=>Math.max(a,v),0),s=[],f=[];let t=0;for(let i=0;i<n;i++)t+=T.step/Math.max(6,V[i]);
  // поворот — местный наименьший ход; между соседними скорость поднимается хотя бы на 8 %
  let i=0;const at=k=>V[k%n];while(i<n){if(at(i)<vm*0.9){let lo=i,j=i;while(j<i+n&&at(j)<vm*0.9){if(at(j)<at(lo))lo=j;j++;if(at(j)>at(lo)*1.08+1.5)break;}(at(lo)*3.6<=100?s:f).push(lo%n);
      while(j<n&&at(j)<vm*0.9&&at(j+1)>=at(j))j++;i=j+1;}else i++;}
  // один поворот — одна дуга в одну сторону; изгиб меньше 14° — не поворот
  const K=T.K,arc=c=>{const g=Math.sign(K[c]);let a=0,b=0,w=Math.abs(K[c]);while(b<200&&K[(c+b+1)%n]*g>1/1200)w+=Math.abs(K[(c+ ++b)%n]);while(a<200&&K[(c-a-1+n)%n]*g>1/1200)w+=Math.abs(K[(c- ++a+n)%n]);return {a:c-a,b:c+b,w:w*T.step};};
  const uni=L=>{const o=[];let e=-1e9;for(const c of L){const q=arc(c);if(q.w<0.245||q.a<=e&&o.length)continue;o.push(c);e=q.b;}return o;};
  return {s:uni(s),f:uni(f),sec:t};}
/* Сколько минут займёт заезд: по скорости машины года на этой трассе; дождь и поток — чуть дольше. */
function raceMin83(T){const B=bends83(T);return Math.max(1,Math.round(B.sec*(T.closed?(T.raceLen||T.len)/T.len:1)*1.08/60*2)/2);}
{const f0=smapSVG;smapSVG=function(T,rc){const r=f0.apply(this,arguments);try{if(!r||!r.html)return r;const B=bends83(T),L=turnPts83(T);
    const k=v=>String(v).replace('.',','),mn=raceMin83(T);
    r.html=r.html.replace(/крутых поворотов <b>\d+<\/b>( на круге)? <span class="muted">\(кружки на схеме\)<\/span>/,(m,a)=>`поворотов${a||''}: медленных, до 100 км/ч, — <b>${B.s.length}</b>, быстрых — <b>${B.f.length}</b> · заезд — около <b>${k(mn)} мин</b>`);
    // одно число длины во всей карточке: круг карты сходится с паспортом до 4 % — пишем паспортный
    {const pl=T.closed&&pass80(rc);if(pl&&pl.lap&&Math.abs(T.len/1000/pl.lap-1)<0.04)r.html=r.html.replace(/Круг [\d,]+ км/,'Круг '+k((Math.round(pl.lap*10)/10).toFixed(1))+' км');}
    // кружки — у медленных поворотов, имена — у тех, что известны
    const P=T.pts,n=T.n;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){const p=P[i];x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2]);}
    const W=320,pad=14,q=Math.min((W-2*pad)/(x1-x0||1),(W-2*pad)/(z1-z0||1)),H=Math.max(120,Math.round((z1-z0)*q+2*pad)),ox=(W-(x1-x0)*q)/2,oz=(H-(z1-z0)*q)/2,X=p=>ox+(p[0]-x0)*q,Y=p=>H-oz-(p[2]-z0)*q;
    r.html=r.html.replace(/<circle [^>]*r="4\.6"[^>]*\/>/g,'').replace(/(<\/svg>)/,(m)=>{let o=B.s.map(i=>`<circle cx="${X(P[i]).toFixed(1)}" cy="${Y(P[i]).toFixed(1)}" r="4.6" fill="none" stroke="#ffb14a" stroke-width="1.3"/>`).join('');
      const box=[];const cx=W/2,cy=H/2;const fr=(a,b,w)=>a>1&&a+w<W-1&&b>8&&b<H-2&&!box.some(u=>a<u[2]&&a+w>u[0]&&b-8<u[3]&&b>u[1]);
      // занятые места: подписи отметок пути и старта
      r.html.replace(/<text x="([\d.-]+)" y="([\d.-]+)" font-size="(\d+)"[^>]*text-anchor="(\w+)"[^>]*>([^<]*)</g,(z,a,b,fs,an,tx)=>{const w=tx.length*fs*0.58;box.push([an==='start'?+a:+a-w,+b-+fs,an==='start'?+a+w:+a,+b+2]);return z;});
      const line=[];for(let i=0;i<n;i+=Math.max(1,Math.floor(n/400)))line.push([X(P[i]),Y(P[i])]);
      for(const t of L){const px=X(P[t.i]),py=Y(P[t.i]),w=t.n.length*3.9;let best=null;for(const [dx,dy] of [[6,3],[-6-w,3],[-w/2,-7],[-w/2,13],[6,-6],[-6-w,-6],[6,12],[-6-w,12]]){const a=px+dx,b=py+dy;if(!fr(a,b,w))continue;const c=line.reduce((v,p)=>v+(p[0]>a-2&&p[0]<a+w+2&&p[1]>b-8&&p[1]<b+2?1:0),0)-(((a+w/2-cx)*(px-cx)+(b-cy)*(py-cy))>(px-cx)**2+(py-cy)**2?0.5:0);if(!best||c<best.c)best={a,b,c};}
        if(!best||best.c>3)continue;box.push([best.a-1,best.b-8,best.a+w+1,best.b+2]);o+=`<text x="${best.a.toFixed(1)}" y="${best.b.toFixed(1)}" font-size="7" fill="#ffd9a0" ${HALO}>${esc(t.n)}</text>`;}
      return o+m;});
    r.n=B.s.length;}catch(e){errQuiet(e);}return r;};}
/* Приметы на карточке: только то, что стоит у самой трассы; городские соборы и монастыри в стороне — не к гонке. */
{const f0=realNotes;realNotes=function(trk){let r=f0.apply(this,arguments);try{if(ringOf83(trk.real.d.id))r=r.filter(q=>!/собор|монастыр|аббатств|часовн|церковь|базилик/i.test(q.t));}catch(e){errQuiet(e);}return r;};}
/* Облик. Нюрбургринг — выделенная гоночная трасса в лесу: ни деревень на полотне, ни стенок, ни осевой полосы; после перестройки 1970–1971 годов — отбойники (41z4-dress82).
   Осевую на дорогах Европы рисовали с середины 1930-х, в США — с двадцатых (оценка): в кадре — 49-race3d.js, cfg.noln83. */
{const f0=trackCfg;trackCfg=function(rc){const c=f0.apply(this,arguments);try{const id=realIdOf(rc);if(/^m83r_(nord|gesamt|sud)$/.test(id)){c.town=false;c.crowd=Math.min(c.crowd,0.25);c.noln83=1;c.forest83=1;}else if(rc.y<(c.host==='us'?1925:1935))c.noln83=1;
    }catch(e){errQuiet(e);}return c;};}
{const f0=realPlan;realPlan=function(trk){const r=f0.apply(this,arguments);try{if(trk.cfg.forest83){const S=trk.segT;trk.seg=(trk.seg||[]).filter(o=>{if(o.type!==RSEG.town&&o.type!==RSEG.village&&o.type!==RSEG.avenue&&o.type!==RSEG.vine)return true;for(let i=o.i0;i<=o.i1;i++)S[i]=RSEG.forest;return false;});
      // у старта и финиша — открытое место с трибунами, дальше поля становятся лесом
      let a=-1;const n=trk.n,st=trk.step,cl=trk.closed,f=trk.finishIdx||0;for(let i=0;i<n;i++){const d=Math.min(Math.abs(i-f),n-Math.abs(i-f))*st;if(S[i]===RSEG.fields&&d>900)S[i]=RSEG.forest;}
      for(let i=0;i<=n;i++){const on=i<n&&S[i]===RSEG.forest;if(on&&a<0)a=i;if(!on&&a>=0){if(!trk.seg.some(o=>o.type===RSEG.forest&&o.i0<=a&&o.i1>=i-1))trk.seg.push({type:RSEG.forest,i0:a,i1:i-1,i:(a+i)>>1});a=-1;}}}}catch(e){errQuiet(e);}return r;};}
/* Длинный круг длится дольше: поломки, ремонт и часы гонки считались от 200–245 секунд вида гонки — на 22,8 км машина ломалась бы втрое чаще. */
{const f0=buildTrack;buildTrack=function(rc,vref){const T=f0.apply(this,arguments);try{if(T&&T.cfg&&T.real&&T.closed&&vref&&T.raceLen){const d=T.raceLen/(vref*0.62);if(d>(T.cfg.dur||0)*1.15)T.cfg.dur=d;}}catch(e){errQuiet(e);}return T;};}
/* Имя поворота — под знаком: «Карусель», «О Руж». */
{const f0=raceAssistHUD;raceAssistHUD=function(){const r=f0.apply(this,arguments);try{const el=document.getElementById('rNote');if(!el||!el.classList||!R||!R.me)return r;let q=el.querySelector('.nm83');let nm='';
      if(!el.hidden&&signOn83()&&TURN83[(R.trk.real&&R.trk.real.d||{}).id]){const pn=paceNote(R.me);if(pn)nm=turnName83(R.trk,(R.me.idx+Math.round(pn.dist/R.trk.step))%R.trk.n,170);}
      if(!q&&nm){q=document.createElement('i');q.className='nm83';el.appendChild(q);}if(q&&q.textContent!==nm){q.textContent=nm;q.hidden=!nm;}}catch(e){errQuiet(e);}return r;};}
