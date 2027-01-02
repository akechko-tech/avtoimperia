/* ================= 0.85 · РАЛЛИ МОНТЕ-КАРЛО: ЕЩЁ 1–2 ЖИВЫХ ЭТАПА ГОДА =================
   Решение автора 14.12.2026: «добавить ещё 1–2 живых этапа года — по маршруту года, по источникам».
   Данные — research/0.81/rally/stages/stages.tsv (маршруты ewrc-results.com, Motor Sport, automag.be), карты — те, что уже собраны:
   Куйоль (Сен-Совёр — Бёй), Мадон (Пейль), Коль-де-Брау, набережная Монако, трасса Гран-при (последнее испытание 1954, 1961–1964).
   Годы, где второй участок в источниках не найден или карты нет, остаются с одним.
   После первого участка — промежуточный итог и выбор: ехать следующий или досчитать без вас. Зачёт — по сумме времён. */
const MC85_ST={1938:['quai34'],1954:['m81_monaco_1929'],1956:['quai34'],1959:['braus30'],1961:['m81_monaco_1929'],1962:['m81_monaco_1929'],1963:['m81_monaco_1929'],1964:['m81_monaco_1929'],
  1967:['couillole'],1968:['couillole'],1971:['madone69','couillole'],1972:['couillole','madone69'],1973:['couillole','madone69'],1975:['couillole'],1976:['madone69'],1977:['madone69'],1978:['couillole','madone69'],1980:['couillole'],
  1982:['madone69'],1983:['madone69'],1984:['madone69'],1986:['madone69'],1987:['madone69','couillole'],1988:['madone69','couillole'],1989:['madone69','couillole'],1991:['madone69'],1992:['couillole'],1993:['couillole']};
const MC85_N={turini:'Коль-де-Тюрини',turini55:'Коль-де-Тюрини',turini64:'Коль-де-Тюрини',couillole:'Коль-де-ла-Куйоль',madone69:'Коль-де-ла-Мадон',braus30:'Коль-де-Брау',quai34:'Набережная Монако',m81_monaco_1929:'Круг Гран-при Монако',
  leques38:'Коль-де-Лек',guiers61:'Ущелье Гьер',ventoux62:'Мон-Ванту',chartreuse63:'Шартрёз'};
let MC85=null;   // {key, y, base, i, setup, acc, len, field}
function mc85List(rc){return rc&&rc.id==='mcrally'&&!rc.match&&!rc.dx&&!rc.rec&&MC85_ST[rc.y]||null;}
function mc85Km(st){return Math.round((MC81_LEN[st]||0)/100)/10;}
function mc85End(){if(!MC85)return;MC81_STAGE[MC85.y]=MC85.base;MC85=null;}
function mc85Key(r){return [r.you?1:0,r.num,r.name,r.drv||'',r.label||''].join('|');}
// время следующего участка прибавляется к прежним; сход на любом участке — сход
function mc85Add(res,add){const M=new Map(add.map(r=>[mc85Key(r),r]));res.forEach(r=>{const a=M.get(mc85Key(r));if(!a)return;if(a.dnf||a.fin==null){if(!r.dnf)r.dnf=a.dnf||'сошёл';r.fin=null;}else if(!r.dnf&&r.fin!=null){r.fin+=a.fin;if(r.gap82!==undefined)r.gap82+=a.gap82||0;}
    r.dmg=Math.max(r.dmg||0,a.dmg||0);r.punct=(r.punct||0)+(a.punct||0);if(a.inj)r.inj=a.inj;if(a.mInj)r.mInj=a.mInj;});return mc85Sort(res);}
function mc85Sort(res){res.sort((a,b)=>(a.dnf||a.fin==null?1:0)-(b.dnf||b.fin==null?1:0)||(a.fin||0)-(b.fin||0));const n={};res.forEach(r=>{const c=r.cls||'car';n[c]=(n[c]||0)+1;r.pos=n[c];});const L=res.filter(r=>!r.dnf&&r.fin!=null&&r.gap82!==undefined),g0=L.length?L[0].gap82:0;L.forEach(r=>{r.gap82-=g0;});return res;}
// участок без игрока: по темпу первого, разброс ±1,5 %, редкий сход
function mc85Calc(res,k,rr){return res.map(r=>r.dnf||r.fin==null?Object.assign({},r):Object.assign({},r,{fin:r.fin*k*(1+(rr()-.5)*.03),gap82:r.gap82!==undefined?r.gap82*k:undefined,dnf:rr()<.02?'авария':null,dmg:0,punct:0,inj:null,mInj:null}));}
{const f0=startRace;startRace=function(setup){try{const rc=setup&&setup.rc,L=mc85List(rc);if(MC85&&(!rc||MC85.key!==rc.key||!MC85.go))mc85End();
    if(L&&!MC85&&setup.mode!=='calc')MC85={key:rc.key,y:rc.y,base:MC81_STAGE[rc.y],i:0,setup:Object.assign({},setup),acc:null,len:0,field:null,first:1};if(MC85)MC85.go=0;}catch(e){errQuiet(e);}
  return f0.apply(this,arguments);};}
// соперники на всех участках — одни и те же
{const f0=raceField;raceField=function(rc){const Z=MC85;if(Z&&rc&&rc.key===Z.key&&Z.field)return Z.field.map(e=>Object.assign({},e));const out=f0.apply(this,arguments);if(Z&&rc&&rc.key===Z.key)Z.field=out.map(e=>Object.assign({},e));return out;};}
{const f0=raceResults;raceResults=function(rc,res,mode,info){const Z=MC85;if(!Z||!rc||Z.key!==rc.key)return f0.apply(this,arguments);
  try{const L=mc85List(rc)||[];Z.acc=Z.acc?mc85Add(Z.acc,res):res;Z.len+=info&&info.len||MC81_LEN[MC81_STAGE[rc.y]]||20000;Z.mode=mode;Z.info=info||{};
    const mine=Z.acc.filter(r=>r.you),alive=mine.some(r=>!r.dnf&&r.fin!=null),quit=info&&info.quit;
    if(Z.i<L.length&&alive&&!quit&&typeof document!=='undefined'&&mode!=='sim'){mc85Sort(Z.acc);mc85Ask(rc);return;}
    if(Z.i<L.length&&!quit)mc85Rest(rc);
    const acc=Z.acc,i2=Object.assign({},Z.info,{len:Z.len});mc85End();return f0.call(this,rc,acc,mode,i2);
  }catch(e){errNote(e,'этапы Монте-Карло');const a=Z.acc||res;mc85End();return f0.call(this,rc,a,mode,info);}};}
function mc85Rest(rc){const Z=MC85,L=mc85List(rc),rr=mulberry32(hashStr('mc85|'+rc.key+'|'+Z.i)),base=Z.acc.map(r=>Object.assign({},r)),l0=Z.len||20000;for(;Z.i<L.length;Z.i++){const l=MC81_LEN[L[Z.i]]||l0;mc85Add(Z.acc,mc85Calc(base,l/l0,rr));Z.len+=l;}}
function mc85Time(t){const m=Math.floor(t/60),c=t-m*60;return `${m}:${(c<10?'0':'')+c.toFixed(1).replace('.',',')}`;}
function mc85Ask(rc){const Z=MC85,L=mc85List(rc),nx=L[Z.i],F=Z.acc.filter(r=>!r.dnf&&r.fin!=null),me=F.find(r=>r.you),b=F[0].fin,rows=F.slice(0,5);if(me&&!rows.includes(me))rows.push(me);
  draft={lock:true};openSheet(`<div class="label">Ралли Монте-Карло ${rc.y}</div><h2>После ${Z.i===0?'первого':'второго'} участка — ${me?me.pos+'-е место':'сход'}</h2>
   <table class="pl"><tr><th></th><th>Экипаж</th><th>Время</th></tr>${rows.map(r=>`<tr${r.you?' class="you"':''}><td>${r.pos}</td><td>${d89Row(r)}${esc(r.drv||r.name)}<small class="muted" style="display:block">${esc(r.name)}</small></td><td>${r===F[0]?mc85Time(r.fin):'+'+mc85Time(r.gap82>0?r.gap82:r.fin-b)}</td></tr>`).join('')}</table>
   <p style="margin-top:10px">Дальше — <b>${MC85_N[nx]||nx}</b>, ${fmtN(mc85Km(nx))} км${Z.i<L.length-1?`, затем ${MC85_N[L[Z.i+1]]||''}`:''}. Места — по сумме времён.</p>
   <div class="btns" style="margin-top:10px"><button class="btn primary block" data-act="mc85Go">Ехать</button><button class="btn block" data-act="mc85Calc">Посчитать без меня</button></div>`);}
function mc85Do(live){const Z=MC85;if(!Z)return;const rc=Z.setup.rc;closeSheet();
  if(live){const L=mc85List(rc);MC81_STAGE[rc.y]=L[Z.i];Z.i++;Z.go=1;const go=()=>startRace(Object.assign({},Z.setup));try{realLoad(rc,go);}catch(e){errQuiet(e);go();}return;}
  mc85Rest(rc);const acc=Z.acc,md=Z.mode,i2=Object.assign({},Z.info,{len:Z.len}),i=Z;MC85=null;MC81_STAGE[i.y]=i.base;raceResults(rc,acc,md,i2);}
// строка в карточке гонки
function mc85Note(rc){const L=mc85List(rc);if(!L)return '';return `Живые участки года: ${[MC81_STAGE[rc.y]].concat(L).map(x=>`${MC85_N[x]||x} (${fmtN(mc85Km(x))} км)`).join(', ')}. После каждого — выбор: ехать дальше или досчитать.`;}
Object.assign(ACT,{mc85Go:()=>mc85Do(true),mc85Calc:()=>mc85Do(false)});
{const f0=mcSetHTML80;mcSetHTML80=function(s,rc){const h=f0.apply(this,arguments),n=mc85Note(rc);return h+(n?`<p class="small muted" style="margin-top:6px">${esc(n)}</p>`:'');};}
