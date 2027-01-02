/* ================= 0.88 (праздник): «НОВОГОДНИЙ ЗАЕЗД» — разовая гонка за рулём из меню =================
   Зимний Гран-при Швеции: снег, ясный день, снежинки, все в колпаках. Круг у озера Рэмен — 46 км, поэтому для праздника взята
   короткая снежная дорога (3,6 км, полторы-две минуты); соперники — с Гран-при Монако того же года, машины равной скорости.
   Заезд идёт во временной партии: своя партия игрока убрана в сторону и возвращается на место; запись, незаконченные гонки
   и итоги на это время отключены — ничего не сохраняется. */
const NGR88={on:0,G0:null,tab:'',snow:null,key:'sewinter-1932',field:'monaco-1932',len:3600};
const ngRc88=()=>typeof RACES!=='undefined'&&(RACES.find(r=>r.key===NGR88.key)||RACES.find(r=>r.id==='sewinter'))||null;
function ngRaceOk88(){return ngOn88()&&!!ngRc88();}
// пока идёт заезд, память устройства не трогаем
{const f0=save;save=function(){if(NGR88.on)return;return f0.apply(this,arguments);};}
{const f0=saveTo;saveTo=function(){if(NGR88.on)return false;return f0.apply(this,arguments);};}
{const f0=sess82Put;sess82Put=function(k){if(NGR88.on&&k!==SESS82.k)return;return f0.apply(this,arguments);};}
{const f0=sess82Where;sess82Where=function(){const c=f0.apply(this,arguments);if(NGR88.on){c.on=0;c.scene='';}return c;};}
{const f0=resPut83;resPut83=function(o){if(NGR88.on)return o;return f0.apply(this,arguments);};}
{const f0=r3dWeather;r3dWeather=function(T){const w=f0.apply(this,arguments);if(NGR88.on){w.mood='clear';w.rain=false;w.mist=0;}return w;};}
{const f0=buildTrack;buildTrack=function(rc,vref,o){return NGR88.on&&!(R&&R.demo)?f0.call(this,rc,vref,Object.assign({},o||{},{maxLen:NGR88.len})):f0.apply(this,arguments);};}
{const f0=trackCfg;trackCfg=function(){const c=f0.apply(this,arguments);if(NGR88.on)c.town=false;return c;};}   // без улиц с домами у самой дороги: на снегу заносит
{const f0=raceField;raceField=function(rc,s,n,taken){if(!NGR88.on||rc.key!==NGR88.key)return f0.apply(this,arguments);const m=RACES.find(r=>r.key===NGR88.field);if(!m)return f0.apply(this,arguments);
  const L=f0.call(this,m,s,n,taken).filter(e=>!isMoto(e.md)).map(e=>[carStats(e.md,e.prep,rc.y).vmax,e]).sort((a,b)=>b[0]-a[0]);return L.filter(q=>q[0]>=L[0][0]*.82).slice(0,7).map(q=>Object.assign(q[1],{pw:(q[1].pw||1)*.86}));};}
// земля праздничной дороги — вся в снегу: обочины, поля и опушки (на обычных снежных трассах по краям сухая трава и песок)
{const f0=r3dLayers;r3dLayers=function(){const q=f0.apply(this,arguments),k=texLi('snow');if(NGR88.on&&k>=0){q.tl=[k,k,k,q.tl[3]];q.tl2=[k,k,k,q.tl2[3]];}return q;};}
{const f0=r3dEnvNow;r3dEnvNow=function(){const E=f0.apply(this,arguments);if(!NGR88.on||!E)return E;return Object.assign({},E,{exp:E.exp*1.18,sunC:E.sunC.map((v,i)=>v*[.9,.97,1.14][i]),skyC:E.skyC.map((v,i)=>v*[1.1,1.16,1.28][i])});};}
function ngRaceEnd88(){if(!NGR88.on)return;NGR88.on=0;if(NGR88.snow){NGR88.snow.stop&&NGR88.snow.stop();NGR88.snow=null;}G=NGR88.G0;NGR88.G0=null;tab=NGR88.tab;RS=null;}
function ngRace88(){if(NGR88.on||R&&!R.demo||!ngRaceOk88())return false;ngCardClose88();closeSheet();const rc0=ngRc88();NGR88.G0=G;NGR88.tab=tab;NGR88.on=1;
  try{hideMainMenu();if(R)demoStop();newGame('custom','fr','','normal','');G.pending=[];G.y=rc0.y;G.m=rc0.m;const rc=Object.assign({},rc0,{host:'se',scn:{st:'grid',gt:'все стартуют вместе',h0:12.4,span:.1,lat:46,wx:[[0,'clear']],dust:0,ev:[{p:.03,k:'atmo',t:'С НОВЫМ ГОДОМ! ДОРОГА — В СНЕГУ'}],b:'Короткая снежная дорога. На снегу тормозите раньше и не крутите руль резко.'}}),L=raceField(rc,G,1,[]);if(!L.length)throw new Error('нет соперников');
    const e=L.filter(x=>!isMoto(x.md)).map(x=>[carStats(x.md,x.prep,rc.y).vmax,x]).sort((a,b)=>b[0]-a[0])[0][1],md=Object.assign({},e.md,{id:1,name:e.label||e.name||e.md.name,status:'prod',paint:'#b3202a',plan:'auto',stock:0,made:0,totalSold:0,devLeft:0});
    G.models=[md];const setup={rc,mode:'drive',entries:[{drv:'me',md,prep:e.prep,tyre:'hard',gear:0}]};
    realLoad(rc,()=>{if(!NGR88.on)return;try{startRace(setup);const v=document.getElementById('rView');if(v&&R){NGR88.snow=ngSnow88(v,{n:46,last:1,vis:()=>!!R});NGR88.snow.cv.classList.add('ng88-rs');}}catch(x){ngRaceFail88(x);}});return true;}
  catch(x){ngRaceFail88(x);return false;}}
function ngRaceFail88(x){errNote(x,'новогодний заезд');try{if(R){R.done=true;if(R.gl)r3dDispose();R=null;}document.getElementById('raceScreen').hidden=true;}catch(e){errQuiet(e);}ngRaceEnd88();showMainMenu();toast('Новогодний заезд не запустился. Попробуйте ещё раз.');}
{const f0=raceResults;raceResults=function(rc,res,mode,info){if(!NGR88.on)return f0.apply(this,arguments);NGR88.res={res,info};};}
{const f0=finishRace;finishRace=function(){const on=NGR88.on;const r=f0.apply(this,arguments);if(on&&!R){const q=NGR88.res;NGR88.res=null;ngRaceEnd88();try{showMainMenu();if(q)ngRaceSheet88(q);}catch(e){errNote(e,'итог новогоднего заезда');}}return r;};}
function ngRaceSheet88(q){const me=q.res.find(r=>r.player)||q.res.find(r=>r.you);if(!me||q.info&&q.info.quit)return;const L=q.res.filter(r=>r.cls===me.cls),won=me.pos===1&&!me.dnf,rows=L.slice(0,Math.max(3,Math.min(L.length,6)));if(!rows.includes(me))rows.push(me);
  openSheet(`<div class="row"><h2>${won?'Победа!':'Новогодний заезд'}</h2><button class="iconbtn" data-act="close" aria-label="Закрыть">×</button></div>
    <p style="margin-top:8px">${me.dnf?'Машина до финиша не доехала. Это только праздник — попробуйте ещё раз.':won?'Вы приехали первым. Год начинается с победы!':`Ваше место — ${me.pos} из ${L.length}.`}</p>
    <table class="pl ctab" style="margin-top:10px">${rows.map(r=>`<tr class="${r===me?'you':''}"><td class="n">${r.dnf?'—':r.pos}</td><td style="padding-left:6px">${d89Row(r)}${r===me?'Вы':esc(r.drv||r.name)}</td><td>${esc(r.label||r.name)}</td></tr>`).join('')}</table>
    <p class="small muted" style="margin-top:8px">На партию этот заезд не влияет.</p>
    <div class="btns" style="margin-top:12px"><button class="btn primary" data-act="ngRace88">Ещё раз</button><button class="btn" data-act="close">В меню</button></div>`);
  if(won&&!NG88_SAL.el)ngSalute88(6);}
ACT.ngRace88=()=>{if(!ngRace88()&&!NGR88.on)toast('Новогодний заезд сейчас недоступен.');};
