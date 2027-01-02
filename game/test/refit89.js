// 89.8: лист «Переоснастить» — несколько узлов сразу, общий итог по машине, один простой по самому долгому узлу, рама в паре с мотором,
// добавка к идущей переналадке, газета о своём узле, модель в КБ, «Заменить» открывает тот же лист, совет ставит свои узлы разом.
require('./_sv83.js');require('./harness.js')(`{${PRE83}
let html='';openSheet=h=>{html=h;};const txt=()=>html.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');
const own=(s,md,k,id,name,goal)=>{const x=ownBuild(s,{k,moto:isMoto(md),base:md[k],tech:[],goal:goal||'econ',gl:2});x.id=id;x.name=name;x.made={y:s.y,m:s.m};s.custom=s.custom||[];s.custom.push(x);ownSync(s);return x;};
const top=(s,md,ch,k)=>{RF89={id:md.id,ch,open:null};return rfList89(s,md,ch,k);};
// --- несколько узлов: деньги, простой, запись ---
{const s=LOAD('toyoda-1961-06'),md=s.models.find(m=>m.status==='prod');s.cash=1e9;
 const ch={};for(const k of ['e','g','w','k']){const o=top(s,md,ch,k).find(o=>!o.fr);if(o)ch[k]=o.x.id;}const K=refitKeys89(md,ch);CK(K.length===4,'выбрано четыре узла: '+K.join());
 const m2=refitMd89(md,ch),sum=K.reduce((a,k)=>a+swapCost(s,md,k,ch[k]),0),c=refitCost89(s,md,ch);CK(c===sum&&c>0,'цена — сумма долей оснастки: '+money(c));
 const H=refitHalt89(s,md,ch);CK(H.w===4&&H.add===4&&H.n>0,'простой один — по мотору, 4 недели, а не 4+2: '+H.w);
 CK(refitHalt89(s,md,{g:ch.g}).w===2&&refitHalt89(s,md,{w:ch.w,k:ch.k}).w===0,'коробка — 2 недели; шины и тормоза — без простоя');
 const G2=refitGain89(s,md,ch),S0=classCompare(md,s,s.country).S,S1=classCompare(m2,s,s.country).S;CK(Math.abs(G2.dS-S1/S0)<1e-9,'оценка — по машине целиком: ×'+G2.dS.toFixed(3));
 const e0=md.e,P=refitProfit89(s,md,ch);CK(P&&isFinite(P.a)&&isFinite(P.b)&&md.e===e0,'прибыль в месяц до и после: '+Math.round(P.a)+' → '+Math.round(P.b)+'; модель на время расчёта не меняется');
 RF89={id:md.id,ch,open:null};html=refitHTML89(s,md);CK(/Простой один на всех/.test(txt())&&/4 недели/.test(txt())&&/Прибыль модели в месяц/.test(txt())&&txt().includes(('Переоснастить · '+money(c)).replace(/\\s+/g,' '))&&/Мощность/.test(txt())&&/Масса/.test(txt())&&/Скорость/.test(txt())&&/0–[36]0 км/.test(txt())&&/Себестоимость/.test(txt())&&/Оценка/.test(txt())&&!/undefined|NaN/.test(html),'итог листа: '+txt().slice(-420));
 CK(html.indexOf('rf89-f')>html.lastIndexOf('rf89-r'),'итог — ниже узлов');
 s.log=s.log.slice(-9);const l0=s.log.length,S9=classCompare(m2,s,s.country).S,U9=unitCost(m2,s),P9=P.b;const c0=s.cash,n0=(md.swaps||[]).length;CK(refitDo89(s,md,ch)&&K.every(k=>md[k]===ch[k])&&Math.round(c0-s.cash)===c&&Math.abs(md.halt-4/4.33)<1e-9&&md.swaps.length===n0+4,'переоснащение: все узлы стоят, деньги списаны один раз, простой 4 недели');
 CK(Math.abs(md.swaps.slice(-4).reduce((a,w)=>a+w.c,0)-c)<1,'в памяти модели — каждый узел со своей ценой');
 CK(s.log.length===l0+1,'в журнале — одна запись: '+s.log[s.log.length-1].text);CK(Math.abs(classCompare(md,s,s.country).S-S9)<1e-9&&Math.abs(unitCost(md,s)-U9)<1e-6&&Math.abs(modelNet(md,s,priceFc(md,s,md.price)).net/P9-1)<.02,'итог листа совпал с карточкой: оценка, себестоимость, прибыль '+Math.round(P9)+' и '+Math.round(modelNet(md,s,priceFc(md,s,md.price)).net));
 s.pending=[];step();CK(!(md.halt>0),'через месяц линия работает');}
// --- к идущей переналадке: тот же простой ---
{const s=LOAD('toyoda-1961-06'),md=s.models.find(m=>m.status==='prod');s.cash=1e9;
 const g=top(s,md,{},'g')[0].x.id;CK(refitDo89(s,md,{g})&&Math.abs(md.halt-2/4.33)<1e-9,'коробка: 2 недели');
 const e=top(s,md,{},'e').find(o=>!o.fr).x.id,H=refitHalt89(s,md,{e});CK(H.on===2&&H.w===4&&H.add===2,'мотор к стоящей линии: прибавится 2 недели, всего 4');
 CK(!swapWhy(s,md,'e',e),'«переналадка уже идёт» больше не отказ');const h0=md.halt;CK(refitDo89(s,md,{e})&&Math.abs(md.halt-4/4.33)<1e-9&&md.halt>h0,'простой — по самому долгому, не сумма');
 const c=top(s,md,{},'c').find(o=>!o.op);if(c){const H2=refitHalt89(s,md,{c:c.x.id});RF89={id:md.id,ch:{c:c.x.id},open:null};html=refitHTML89(s,md);CK(H2.add===0&&/В ту же остановку/.test(txt()),'рама — в ту же остановку, простой не растёт');const h=md.halt;refitDo89(s,md,{c:c.x.id});CK(md.halt===h,'простой прежний');}else CK(false,'нет рамы для проверки');
 CK(/swap83/.test(mc83Node(md,s,'e',classCompare(md,s,s.country)))&&!/disabled/.test(mc83Node(md,s,'e',classCompare(md,s,s.country))),'«Заменить» в карточке не гаснет, пока линия стоит');}
// --- мотор и рама — пара ---
{const s=LOAD('toyoda-1961-06'),md=s.models.find(m=>m.status==='prod');s.cash=1e9;const L=top(s,md,{},'e'),o=L.find(o=>o.fr);CK(!!o,'моторы, которым мала рама, помечены: '+L.filter(o=>o.fr).length+' из '+L.length);
 refitOpen89(s,md,{open:'e'});CK(/нужна рама прочнее/.test(txt()),'в списке сказано, что нужна рама прочнее');const c0=s.cash;refitPick89(s,md,'e',o.x.id);html=refitHTML89(s,md);
 CK(!RF89.ch.c&&/Эта рама держит до/.test(txt())&&/Добавить раму/.test(txt())&&/рама не держит мотор/.test(txt())&&!/data-act="rf89do" disabled/.test(html),'строка рамы: сколько держит, «Добавить раму»; без рамы можно, но кнопка предупреждает');CK(s.cash===c0&&md.e!==o.x.id,'выбор ничего не тратит');
 const F=rfList89(s,md,RF89.ch,'c');CK(F.length>0&&F.every(x=>!x.op),'список рам — только те, что держат: '+F.length);
 const fx=refitFrame89(s,md,RF89.ch);ACT.rf89pick({k:'c',x:fx.id});CK(RF89.ch.c===fx.id&&!overpower(refitMd89(md,RF89.ch))&&!/рама не держит/.test(txt()),'«Добавить раму» — предупреждения нет: '+fx.name);
 s.log=s.log.slice(-9);const sep=swapCost(s,md,'e',o.x.id)+swapCost(s,md,'c',fx.id),l0=s.log.length,c1=s.cash;ACT.rf89do();CK(md.e===o.x.id&&md.c===fx.id&&Math.round(c1-s.cash)===sep&&Math.abs(md.halt-4/4.33)<1e-9&&s.log.length===l0+1,'мотор и рама за один раз: один простой, одна запись, деньги — сумма двух отдельных замен '+money(sep));
 const J=JSON.stringify(s);G=migrate(JSON.parse(J));const m3=G.models.find(m=>m.id===md.id);delete m3.swaps;refitOpen89(G,m3,{open:'g'});CK(m3.halt>0&&/В ту же остановку|Линия уже стоит/.test(txt())&&!/undefined|NaN/.test(html),'сохранение с идущей переналадкой открывается, узел добавить можно');
 refitOpen89(G,m3,{});CK(/Выберите, что заменить/.test(txt()),'пустой выбор — кнопка не нажимается');
 CK(/data-act="refit89"/.test(mc83Cfg(m3,G,classCompare(m3,G,G.country))),'кнопка «Переоснастить» — в карточке модели');}
// --- «Заменить» и свой узел — тот же лист; нет денег; кузов ---
{const s=LOAD('toyoda-1961-06'),md=s.models.find(m=>m.status==='prod');s.cash=1e9;ACT.swap83({id:md.id,k:'g'});CK(/^ ?Переоснастить/.test(txt())&&RF89.open==='g'&&/id="rf89-g"/.test(html),'«Заменить» открывает общий лист на своём узле');
 CK(/меняется только новой моделью/.test(txt())&&!/data-act="rf89row" data-k="b"/.test(html),'кузов у модели в выпуске — только новой моделью');
 const x=own(s,md,'e','xe_r1','Свой-1');ACT.mdSwap({id:String(md.id),k:'e',x:'xe_r1'});CK(RF89.ch.e==='xe_r1'&&/Свой-1/.test(txt()),'«Поставить» у готового своего узла — тот же лист, узел выбран');
 const ch={...RF89.ch};s.cash=-1e12;CK(!refitDo89(s,md,ch)&&md.e!=='xe_r1'&&/не хватает денег/.test(refitWhy89(s,md,ch)),'нет денег — не ставится');}
// --- газета: два своих узла в один месяц ---
{const s=LOAD('honda-1971-04'),md=s.models.filter(m=>m.status==='prod'&&isMoto(m))[0];s.cash=1e9;s.pending=[];const a=own(s,md,'e','xe_r2','Мотор-А'),b=own(s,md,'g','xe_r3','Передача-Б');
 swapOffer(s,md,a);swapOffer(s,md,b);const E=s.pending.slice();CK(E.length===2&&E.every(e=>e.choices.length===3&&/^refit89:/.test(e.choices[1][1])&&e.choices[2][1]==='ok'),'газета: поставить, заменить и другие узлы, оставить');
 CK(/простой один на всех/.test(E[1].text)&&/простой 2 нед/.test(E[1].deck),'до первой замены у второго узла свой простой: '+E[1].deck);
 resolve(E[0].choices[0][1]);CK(md.e==='xe_r2'&&s.pending.length===1&&/в ту же остановку/.test(s.pending[0].text)&&!/простой 2/.test(s.pending[0].deck),'поставили мотор — вторая газета знает, что линия уже стоит: '+s.pending[0].deck);
 const h=md.halt;resolve(s.pending[0].choices[0][1]);CK(md.g==='xe_r3'&&md.halt===h&&!s.pending.length,'второй свой узел встал в ту же остановку');}
{const s=LOAD('honda-1971-04'),md=s.models.filter(m=>m.status==='prod'&&isMoto(m))[0];s.cash=1e9;s.pending=[];const a=own(s,md,'e','xe_r4','Мотор-В'),b=own(s,md,'g','xe_r5','Передача-Г');swapOffer(s,md,a);swapOffer(s,md,b);
 resolve(s.pending[0].choices[1][1]);CK(s.pending.length===2&&RF89.ch.e==='xe_r4'&&/Мотор-В/.test(txt()),'«Поставить вместе с другими узлами» — лист, узел выбран, газета ждёт');
 refitPick89(s,md,'g','xe_r5');ACT.rf89do();CK(md.e==='xe_r4'&&md.g==='xe_r5'&&!s.pending.length,'поставили оба — обе газеты разобраны');evHold=0;}
// --- модель в КБ ---
{const s=LOAD('honda-1971-04'),p=s.models.find(m=>m.status==='prod'&&isMoto(m)),d={...p,id:990,status:'dev',devLeft:4,name:'Проект'};s.models.push(d);const ch={};for(const k of ['g','w']){const o=top(s,d,ch,k)[0];if(o)ch[k]=o.x.id;}
 const c0=s.cash;RF89={id:990,ch,open:null};html=refitHTML89(s,d);CK(/Без денег и простоя/.test(txt())&&/Поставить в проект/.test(txt()),'модель в КБ: тот же лист, без денег и простоя');
 CK(refitKeys89(d,ch).length===2&&refitDo89(s,d,ch)&&s.cash===c0&&!(d.halt>0)&&d.g===ch.g&&d.w===ch.w,'узлы в проекте заменены бесплатно');}
// --- совет в «Делах»: свои узлы разом ---
{const s=LOAD('honda-1971-04');s.cash=1e12;s.custom=(s.custom||[]).filter(x=>s.models.some(m=>m[x.k]===x.id));const md=s.models.filter(m=>m.status==='prod'&&isMoto(m))[0];const e=own(s,md,'e','xe_r6','Мотор-Д','power'),k=own(s,md,'k','xe_r7','Тормоз-Е','light');
 Object.assign(e,{hp:byId(ENGINES,md.e).hp*1.05,rel:Math.min(.999,(byId(ENGINES,md.e).rel||.9)*1.02),econ:(byId(ENGINES,md.e).econ||1)*1.2});const T0=[];swapAdvice(s,(...a)=>T0.push(a));
 CK(T0.length===1,'совет есть: '+(T0[0]?T0[0][2].slice(0,120):'—'));if(T0[0]){const m0=s.models.map(m=>[m.id,m.halt||0]);T0[0][4]();const M=s.models.find(m=>m.e==='xe_r6');CK(M&&M.halt>0,'совет ставит узел'+(M&&M.k==='xe_r7'?' — оба сразу':''));if(/Готовы свои узлы/.test(T0[0][2]))CK(M.k==='xe_r7','оба узла — одной переналадкой');}}
// --- старые сохранения: ни один лист не падает ---
for(const n in SV83){const s=LOAD(n);if(s.mode==='racer')continue;let er='';for(const md of (s.models||[]).filter(m=>m.status==='prod'||m.status==='dev').slice(0,4))for(const k of PART_KEYS){try{refitOpen89(s,md,{open:k});if(/undefined|NaN/.test(html))er=md.name+' '+k;}catch(e){er=md.name+' '+k+' '+e.message;}}CK(!er,n+': лист открывается у всех моделей '+er);}
END('refit89');}`);
